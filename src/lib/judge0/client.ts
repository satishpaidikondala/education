import type {
  ExecuteCodeResponse,
  ExecutionTestResult,
  ProblemRecord,
  SupportedLanguage,
  TestCase,
} from '@/shared/types';
import { executeProblemCode } from '@/modules/dsa/judge0Runner';
import { JUDGE0_LANGUAGE_IDS, wrapSolutionWithHarness } from './harness';

const rateWindowMap = new Map<string, number[]>();

/**
 * Sliding-window rate limiter (15 runs / 60s per user).
 * Uses Upstash Redis REST when configured, with an in-memory sliding window fallback.
 */
export async function checkDsaRateLimit(
  userId: string,
  maxRuns = 15,
  windowSec = 60
): Promise<{ allowed: boolean; remaining: number }> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (redisUrl && redisToken) {
    try {
      const key = `dsa_exec:${userId}`;
      const incrResp = await fetch(`${redisUrl.replace(/\/$/, '')}/incr/${encodeURIComponent(key)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${redisToken}` },
        signal: AbortSignal.timeout(2000),
      });
      if (incrResp.ok) {
        const { result: count } = (await incrResp.json()) as { result: number };
        if (count === 1) {
          await fetch(
            `${redisUrl.replace(/\/$/, '')}/expire/${encodeURIComponent(key)}/${windowSec}`,
            {
              method: 'POST',
              headers: { Authorization: `Bearer ${redisToken}` },
              signal: AbortSignal.timeout(2000),
            }
          );
        }
        return {
          allowed: count <= maxRuns,
          remaining: Math.max(0, maxRuns - count),
        };
      }
    } catch {
      // Fallback to in-memory window if Redis is unreachable
    }
  }

  const now = Date.now();
  const cutoff = now - windowSec * 1000;
  const recent = (rateWindowMap.get(userId) ?? []).filter((ts) => ts > cutoff);
  if (recent.length >= maxRuns) {
    rateWindowMap.set(userId, recent);
    return { allowed: false, remaining: 0 };
  }
  recent.push(now);
  rateWindowMap.set(userId, recent);
  return { allowed: true, remaining: maxRuns - recent.length };
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a === 'number' && typeof b === 'number') {
    return Math.abs(a - b) < 1e-5;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((v, idx) => deepEqual(v, b[idx]));
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const keysA = Object.keys(a as Record<string, unknown>);
    const keysB = Object.keys(b as Record<string, unknown>);
    return (
      keysA.length === keysB.length &&
      keysA.every((k) =>
        deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k])
      )
    );
  }
  return false;
}

function formatVal(v: unknown): string {
  if (v === undefined) return 'undefined';
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
}

export async function runJudge0OrLocal(params: {
  problem: ProblemRecord;
  language: SupportedLanguage;
  code: string;
  includeHidden: boolean;
}): Promise<ExecuteCodeResponse> {
  const judge0Url = process.env.JUDGE0_API_URL?.trim();
  const testCases: TestCase[] = params.includeHidden
    ? params.problem.test_cases
    : params.problem.test_cases.filter((t) => !t.isHidden);

  if (!judge0Url) {
    return executeProblemCode(params);
  }

  const baseUrl = judge0Url.replace(/\/$/, '');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (process.env.JUDGE0_API_KEY?.trim()) {
    headers['X-RapidAPI-Key'] = process.env.JUDGE0_API_KEY.trim();
  }

  const submissions = testCases.map((tc) => ({
    source_code: Buffer.from(
      wrapSolutionWithHarness(params.problem, params.language, params.code, tc),
      'utf8'
    ).toString('base64'),
    language_id: JUDGE0_LANGUAGE_IDS[params.language],
    cpu_time_limit: 2,
    memory_limit: 256000,
  }));

  const batchResp = await fetch(`${baseUrl}/submissions/batch?base64_encoded=true`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ submissions }),
    signal: AbortSignal.timeout(8000),
  });

  if (!batchResp.ok) {
    throw new Error(`Judge0 CE returned HTTP ${batchResp.status}`);
  }

  const tokens = (await batchResp.json()) as Array<{ token: string }>;
  const tokenParam = tokens.map((t) => t.token).join(',');

  // Poll up to 8 times cleanly until all batched submissions finish
  type Judge0BatchRow = {
    status?: { id: number; description: string };
    stdout?: string | null;
    stderr?: string | null;
    compile_output?: string | null;
    time?: string | null;
    memory?: number | null;
  };
  let rows: Judge0BatchRow[] = [];

  for (let attempt = 0; attempt < 8; attempt++) {
    const pollResp = await fetch(
      `${baseUrl}/submissions/batch?tokens=${encodeURIComponent(tokenParam)}&base64_encoded=true`,
      { headers, signal: AbortSignal.timeout(6000) }
    );
    if (!pollResp.ok) {
      throw new Error(`Judge0 CE poll failed with HTTP ${pollResp.status}`);
    }
    const pollJson = (await pollResp.json()) as { submissions?: Judge0BatchRow[] };
    rows = pollJson.submissions ?? [];
    const pending = rows.some((r) => (r.status?.id ?? 0) <= 2);
    if (!pending) break;
    await new Promise((r) => setTimeout(r, 350));
  }

  const decodeB64 = (s?: string | null) =>
    s ? Buffer.from(s, 'base64').toString('utf8') : '';

  let maxTimeMs = 0;
  let maxMemKb = 0;
  const results: ExecutionTestResult[] = testCases.map((tc, i) => {
    const row = rows[i] ?? {};
    const timeMs = Math.round(Number(row.time ?? 0) * 1000);
    maxTimeMs = Math.max(maxTimeMs, timeMs);
    maxMemKb = Math.max(maxMemKb, row.memory ?? 0);

    const stdout = decodeB64(row.stdout);
    const stderr = decodeB64(row.stderr);
    const compileOut = decodeB64(row.compile_output);

    if (row.status?.id === 6) {
      return {
        test_id: tc.id,
        label: tc.label,
        is_hidden: Boolean(tc.isHidden),
        passed: false,
        input_display: tc.inputDisplay,
        expected_display: formatVal(tc.expected),
        actual_display: 'Compilation Error',
        stderr: compileOut || stderr,
        runtime_ms: timeMs,
      };
    }

    if (row.status?.id === 5) {
      return {
        test_id: tc.id,
        label: tc.label,
        is_hidden: Boolean(tc.isHidden),
        passed: false,
        input_display: tc.inputDisplay,
        expected_display: formatVal(tc.expected),
        actual_display: 'Time Limit Exceeded',
        stderr,
        runtime_ms: timeMs,
      };
    }

    const lines = stdout.split(/\r?\n/);
    const resLine = lines.find((l) => l.startsWith('__RES__:'));
    let actual: unknown = undefined;
    let passed = false;
    if (resLine) {
      try {
        actual = JSON.parse(resLine.slice('__RES__:'.length));
        passed = deepEqual(actual, tc.expected);
      } catch {
        actual = stdout;
      }
    }

    return {
      test_id: tc.id,
      label: tc.label,
      is_hidden: Boolean(tc.isHidden),
      passed,
      input_display: tc.inputDisplay,
      expected_display: formatVal(tc.expected),
      actual_display: resLine
        ? formatVal(actual)
        : stderr || row.status?.description || 'No output',
      stdout: lines.filter((l) => !l.startsWith('__RES__:')).join('\n') || undefined,
      stderr: stderr || undefined,
      runtime_ms: timeMs,
    };
  });

  const compileErr = rows.find((r) => r.status?.id === 6);
  if (compileErr) {
    return {
      engine: 'judge0-ce',
      status: 'Compilation Error',
      passed_count: 0,
      total_count: testCases.length,
      runtime_ms: maxTimeMs,
      memory_kb: maxMemKb,
      results: [],
      compile_output: decodeB64(compileErr.compile_output) || decodeB64(compileErr.stderr),
    };
  }

  const passedCount = results.filter((r) => r.passed).length;
  const hasTle = results.some((r) => r.actual_display === 'Time Limit Exceeded');
  return {
    engine: 'judge0-ce',
    status: hasTle
      ? 'Time Limit Exceeded'
      : passedCount === testCases.length
        ? 'Accepted'
        : 'Wrong Answer',
    passed_count: passedCount,
    total_count: testCases.length,
    runtime_ms: maxTimeMs,
    memory_kb: maxMemKb,
    results,
  };
}

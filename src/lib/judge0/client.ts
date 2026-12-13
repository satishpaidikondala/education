import {
  buildExecutionResponseFromBatchOutput,
  executeProblemCode,
} from '@/modules/dsa/judge0Runner';
import type {
  ExecuteCodeResponse,
  ProblemRecord,
  SupportedLanguage,
  TestCase,
} from '@/shared/types';
import {
  getJudge0Headers,
  JUDGE0_LANGUAGE_IDS,
  wrapBatchHarness,
} from './harness';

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

/**
 * Executes all target test cases in a single batched Judge0 CE submission
 * (compiling C++/Java/Python/JS once) or falls back to the local sandbox when
 * JUDGE0_API_URL is unset.
 */
export async function runJudge0OrLocal(params: {
  problem: ProblemRecord;
  language: SupportedLanguage;
  code: string;
  includeHidden: boolean;
}): Promise<ExecuteCodeResponse> {
  const judge0Url = process.env.JUDGE0_API_URL?.trim();
  if (!judge0Url) {
    return executeProblemCode(params);
  }

  const testCases: TestCase[] = params.includeHidden
    ? params.problem.test_cases
    : params.problem.test_cases.filter((t) => !t.isHidden);

  const baseUrl = judge0Url.replace(/\/$/, '');
  const headers = getJudge0Headers();

  const bundledSource = wrapBatchHarness(
    params.problem,
    params.language,
    params.code,
    testCases
  );

  const createResp = await fetch(`${baseUrl}/submissions?base64_encoded=true&wait=false`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      source_code: Buffer.from(bundledSource, 'utf8').toString('base64'),
      language_id: JUDGE0_LANGUAGE_IDS[params.language],
      cpu_time_limit: 2,
      memory_limit: 256000,
    }),
    signal: AbortSignal.timeout(8000),
  });

  if (!createResp.ok) {
    throw new Error(`Judge0 CE returned HTTP ${createResp.status}`);
  }

  const { token } = (await createResp.json()) as { token: string };

  interface Judge0SubmissionRow {
    status?: { id: number; description: string };
    stdout?: string | null;
    stderr?: string | null;
    compile_output?: string | null;
    time?: string | null;
    memory?: number | null;
  }

  let row: Judge0SubmissionRow = {};
  for (let attempt = 0; attempt < 12; attempt++) {
    const pollResp = await fetch(
      `${baseUrl}/submissions/${encodeURIComponent(token)}?base64_encoded=true`,
      { headers, signal: AbortSignal.timeout(6000) }
    );
    if (!pollResp.ok) {
      throw new Error(`Judge0 CE poll failed with HTTP ${pollResp.status}`);
    }
    row = (await pollResp.json()) as Judge0SubmissionRow;
    if ((row.status?.id ?? 0) > 2) break;
    await new Promise((r) => setTimeout(r, 350));
  }

  const decodeB64 = (s?: string | null) =>
    s ? Buffer.from(s, 'base64').toString('utf8') : '';
  const stdout = decodeB64(row.stdout);
  const stderr = decodeB64(row.stderr);
  const compileOut = decodeB64(row.compile_output);

  if (row.status?.id === 6) {
    return {
      engine: 'judge0-ce',
      status: 'Compilation Error',
      passed_count: 0,
      total_count: testCases.length,
      runtime_ms: 0,
      memory_kb: row.memory ?? 0,
      results: [],
      compile_output: compileOut || stderr || 'Compilation Error',
    };
  }

  if (row.status?.id === 5) {
    return {
      engine: 'judge0-ce',
      status: 'Time Limit Exceeded',
      passed_count: 0,
      total_count: testCases.length,
      runtime_ms: Math.round(Number(row.time ?? 2) * 1000),
      memory_kb: row.memory ?? 0,
      results: [],
      compile_output: 'Time Limit Exceeded across test suite.',
    };
  }

  return buildExecutionResponseFromBatchOutput({
    engine: 'judge0-ce',
    problem: params.problem,
    testCases,
    stdout,
    stderr: stderr || row.status?.description,
    memoryKb: row.memory ?? 16000,
  });
}

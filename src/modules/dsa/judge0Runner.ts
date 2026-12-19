import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import {
  compareExecutionOutputs,
  formatExecutionValue,
  wrapBatchHarness,
} from '../../lib/judge0/harness';
import type {
  ExecuteCodeResponse,
  ExecutionTestResult,
  ProblemRecord,
  SupportedLanguage,
  TestCase,
} from '../../shared/types';

const execFileAsync = promisify(execFile);

interface ParsedBatchItem {
  id: string;
  ok: boolean;
  val?: unknown;
  err?: string;
  logs?: string;
  ms: number;
}

export function buildExecutionResponseFromBatchOutput(params: {
  engine: 'judge0-ce' | 'local-sandbox';
  problem: ProblemRecord;
  testCases: TestCase[];
  stdout: string;
  stderr?: string;
  memoryKb?: number;
}): ExecuteCodeResponse {
  const { engine, problem, testCases, stdout, stderr, memoryKb = 16000 } = params;
  const markerIdx = stdout.indexOf('__DSA_OUT__');
  if (markerIdx === -1) {
    return {
      engine,
      status: 'Runtime Error',
      passed_count: 0,
      total_count: testCases.length,
      runtime_ms: 0,
      memory_kb: memoryKb,
      results: [],
      compile_output: stderr || 'Execution produced no structured output.',
    };
  }

  let parsed: ParsedBatchItem[];
  try {
    parsed = JSON.parse(stdout.slice(markerIdx + '__DSA_OUT__'.length)) as ParsedBatchItem[];
  } catch {
    return {
      engine,
      status: 'Runtime Error',
      passed_count: 0,
      total_count: testCases.length,
      runtime_ms: 0,
      memory_kb: memoryKb,
      results: [],
      compile_output: stderr || 'Unable to parse structured execution output.',
    };
  }

  const results: ExecutionTestResult[] = testCases.map((tc, i) => {
    const out = parsed[i];
    if (!out || !out.ok) {
      return {
        test_id: tc.id,
        label: tc.label,
        is_hidden: Boolean(tc.isHidden),
        passed: false,
        input_display: tc.inputDisplay,
        expected_display: formatExecutionValue(tc.expected),
        actual_display: 'Runtime Error',
        stderr: out?.err ?? 'Unknown error',
        stdout: out?.logs || undefined,
        runtime_ms: out?.ms ?? 1,
      };
    }

    const passed = compareExecutionOutputs(out.val, tc.expected, problem.comparator_mode ?? 'exact');
    return {
      test_id: tc.id,
      label: tc.label,
      is_hidden: Boolean(tc.isHidden),
      passed,
      input_display: tc.inputDisplay,
      expected_display: formatExecutionValue(tc.expected),
      actual_display: formatExecutionValue(out.val),
      stdout: out.logs || undefined,
      runtime_ms: out.ms,
    };
  });

  const passedCount = results.filter((r) => r.passed).length;
  const hasRuntimeErr = parsed.some((o) => !o.ok);

  return {
    engine,
    status: hasRuntimeErr
      ? 'Runtime Error'
      : passedCount === testCases.length
        ? 'Accepted'
        : 'Wrong Answer',
    passed_count: passedCount,
    total_count: testCases.length,
    runtime_ms: Math.max(1, ...results.map((r) => r.runtime_ms)),
    memory_kb: memoryKb,
    results,
  };
}

async function runLocallyBatch(
  problem: ProblemRecord,
  language: 'javascript' | 'python',
  code: string,
  testCases: TestCase[]
): Promise<ExecuteCodeResponse> {
  const isJs = language === 'javascript';
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), isJs ? 'dsa-js-' : 'dsa-py-'));
  const scriptPath = path.join(tmpDir, isJs ? 'solution.mjs' : 'solution.py');
  const harness = wrapBatchHarness(problem, language, code, testCases);

  try {
    fs.writeFileSync(scriptPath, harness, 'utf8');
    const cmd = isJs ? process.execPath : 'python';
    const { stdout, stderr } = await execFileAsync(cmd, [scriptPath], {
      timeout: 3000,
      maxBuffer: 4 * 1024 * 1024,
    });

    return buildExecutionResponseFromBatchOutput({
      engine: 'local-sandbox',
      problem,
      testCases,
      stdout,
      stderr,
      memoryKb: isJs ? 14800 : 18500,
    });
  } catch (err: unknown) {
    const e = err as { killed?: boolean; stderr?: string; message?: string };
    if (e.killed) {
      return {
        engine: 'local-sandbox',
        status: 'Time Limit Exceeded',
        passed_count: 0,
        total_count: testCases.length,
        runtime_ms: 3000,
        memory_kb: isJs ? 16000 : 19200,
        results: [],
        compile_output: 'Execution exceeded the 3000ms sandbox CPU time limit.',
      };
    }
    return {
      engine: 'local-sandbox',
      status: 'Compilation Error',
      passed_count: 0,
      total_count: testCases.length,
      runtime_ms: 0,
      memory_kb: 0,
      results: [],
      compile_output: e.stderr || e.message || String(err),
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

export async function executeProblemCode(input: {
  problem: ProblemRecord;
  language: SupportedLanguage;
  code: string;
  includeHidden: boolean;
}): Promise<ExecuteCodeResponse> {
  const testCases = input.includeHidden
    ? input.problem.test_cases
    : input.problem.test_cases.filter((t) => !t.isHidden);

  if (process.env.NODE_ENV === 'production' && !process.env.JUDGE0_API_URL?.trim()) {
    return {
      engine: 'local-sandbox',
      status: 'Compilation Error',
      passed_count: 0,
      total_count: testCases.length,
      runtime_ms: 0,
      memory_kb: 0,
      results: [],
      compile_output:
        'Host execution is disabled in production without an isolated Judge0 CE sandbox. Configure JUDGE0_API_URL and JUDGE0_AUTH_TOKEN.',
    };
  }

  if (input.language === 'javascript' || input.language === 'python') {
    return runLocallyBatch(input.problem, input.language, input.code, testCases);
  }

  return {
    engine: 'local-sandbox',
    status: 'Compilation Error',
    passed_count: 0,
    total_count: testCases.length,
    runtime_ms: 0,
    memory_kb: 0,
    results: [],
    compile_output:
      `Local sandbox executes Python and JavaScript directly using your machine's runtimes.\n` +
      `To compile & run ${input.language.toUpperCase()} code, configure JUDGE0_API_URL (e.g., https://judge0-ce.p.rapidapi.com) and JUDGE0_API_KEY, or switch the editor language to Python / JavaScript.`,
  };
}

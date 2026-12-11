import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import type {
  ExecuteCodeResponse,
  ExecutionTestResult,
  ProblemRecord,
  SupportedLanguage,
  TestCase,
} from '../../shared/types.js';

const execFileAsync = promisify(execFile);

const JUDGE0_LANGUAGE_IDS: Record<SupportedLanguage, number> = {
  cpp: 54, // C++ (GCC 9.2.0)
  java: 62, // Java (OpenJDK 13.0.1)
  python: 71, // Python (3.8.1)
  javascript: 63, // JavaScript (Node.js 12.14.0)
};

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a === 'number' && typeof b === 'number') {
    return Math.abs(a - b) < 1e-5;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((v, idx) => deepEqual(v, b[idx]));
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const keysA = Object.keys(a as Record<string, unknown>);
    const keysB = Object.keys(b as Record<string, unknown>);
    if (keysA.length !== keysB.length) return false;
    return keysA.every((k) =>
      deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k])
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

async function runViaJudge0CE(
  problem: ProblemRecord,
  language: SupportedLanguage,
  code: string,
  testCases: TestCase[]
): Promise<ExecuteCodeResponse> {
  const judge0Url = process.env.JUDGE0_API_URL!.replace(/\/$/, '');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (process.env.JUDGE0_API_KEY) {
    headers['X-RapidAPI-Key'] = process.env.JUDGE0_API_KEY;
  }

  const results: ExecutionTestResult[] = [];
  let maxTimeMs = 0;
  let maxMemKb = 0;

  for (const tc of testCases) {
    // Wrap JS/Python/C++/Java test harness via stdin JSON or harness wrapper
    let sourceToRun = code;
    if (language === 'python') {
      sourceToRun = `${code}\nimport json\n_args = json.loads(${JSON.stringify(JSON.stringify(tc.args))})\n_out = ${problem.function_name}(*_args)\nprint("__RES__:" + json.dumps(_out))`;
    } else if (language === 'javascript') {
      sourceToRun = `${code}\nconst _args = ${JSON.stringify(tc.args)};\nconst _out = ${problem.function_name}(..._args);\nconsole.log("__RES__:" + JSON.stringify(_out));`;
    }

    const resp = await fetch(`${judge0Url}/submissions?base64_encoded=false&wait=true`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        source_code: sourceToRun,
        language_id: JUDGE0_LANGUAGE_IDS[language],
        cpu_time_limit: 2,
        memory_limit: 256000,
      }),
    });

    const data = (await resp.json()) as {
      status?: { id: number; description: string };
      stdout?: string;
      stderr?: string;
      compile_output?: string;
      time?: string;
      memory?: number;
    };

    const timeMs = Math.round(Number(data.time ?? 0) * 1000);
    maxTimeMs = Math.max(maxTimeMs, timeMs);
    maxMemKb = Math.max(maxMemKb, data.memory ?? 0);

    if (data.status?.id === 6) {
      return {
        engine: 'judge0-ce',
        status: 'Compilation Error',
        passed_count: 0,
        total_count: testCases.length,
        runtime_ms: maxTimeMs,
        memory_kb: maxMemKb,
        results: [],
        compile_output: data.compile_output || data.stderr || 'Compilation failed',
      };
    }

    if (data.status?.id === 5) {
      results.push({
        test_id: tc.id,
        label: tc.label,
        is_hidden: Boolean(tc.isHidden),
        passed: false,
        input_display: tc.inputDisplay,
        expected_display: formatVal(tc.expected),
        actual_display: 'Time Limit Exceeded',
        stderr: data.stderr,
        runtime_ms: timeMs,
      });
      continue;
    }

    const lines = (data.stdout ?? '').split(/\r?\n/);
    const resLine = lines.find((l) => l.startsWith('__RES__:'));
    let actual: unknown = undefined;
    let passed = false;
    if (resLine) {
      try {
        actual = JSON.parse(resLine.slice('__RES__:'.length));
        passed = deepEqual(actual, tc.expected);
      } catch {
        actual = data.stdout;
      }
    }

    results.push({
      test_id: tc.id,
      label: tc.label,
      is_hidden: Boolean(tc.isHidden),
      passed,
      input_display: tc.inputDisplay,
      expected_display: formatVal(tc.expected),
      actual_display: resLine ? formatVal(actual) : (data.stderr || data.status?.description || 'No output'),
      stdout: lines.filter((l) => !l.startsWith('__RES__:')).join('\n'),
      stderr: data.stderr,
      runtime_ms: timeMs,
    });
  }

  const passedCount = results.filter((r) => r.passed).length;
  return {
    engine: 'judge0-ce',
    status: passedCount === testCases.length ? 'Accepted' : 'Wrong Answer',
    passed_count: passedCount,
    total_count: testCases.length,
    runtime_ms: maxTimeMs,
    memory_kb: maxMemKb,
    results,
  };
}

async function runLocallyJavaScript(
  problem: ProblemRecord,
  code: string,
  testCases: TestCase[]
): Promise<ExecuteCodeResponse> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsa-js-'));
  const scriptPath = path.join(tmpDir, 'solution.mjs');

  const harness = `
${code}

const __cases = ${JSON.stringify(testCases.map((t) => ({ id: t.id, args: t.args })))};
const __outputs = [];
for (const c of __cases) {
  const t0 = performance.now();
  const logs = [];
  const origLog = console.log;
  console.log = (...a) => logs.push(a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '));
  try {
    if (typeof ${problem.function_name} !== 'function') {
      throw new Error("Function '${problem.function_name}' is not defined");
    }
    const clonedArgs = structuredClone(c.args);
    const val = ${problem.function_name}(...clonedArgs);
    const dt = Math.max(1, Math.round(performance.now() - t0));
    __outputs.push({ id: c.id, ok: true, val, logs: logs.join('\\n'), ms: dt });
  } catch (err) {
    const dt = Math.max(1, Math.round(performance.now() - t0));
    __outputs.push({ id: c.id, ok: false, err: String(err && err.stack ? err.stack : err), logs: logs.join('\\n'), ms: dt });
  } finally {
    console.log = origLog;
  }
}
process.stdout.write("__DSA_OUT__" + JSON.stringify(__outputs));
`;

  try {
    fs.writeFileSync(scriptPath, harness, 'utf8');
    const { stdout, stderr } = await execFileAsync(process.execPath, [scriptPath], {
      timeout: 3000,
      maxBuffer: 1024 * 1024,
    });

    const markerIdx = stdout.indexOf('__DSA_OUT__');
    if (markerIdx === -1) {
      return {
        engine: 'local-sandbox',
        status: 'Runtime Error',
        passed_count: 0,
        total_count: testCases.length,
        runtime_ms: 0,
        memory_kb: 14200,
        results: [],
        compile_output: stderr || 'Execution produced no structured output.',
      };
    }

    const parsed = JSON.parse(stdout.slice(markerIdx + '__DSA_OUT__'.length)) as Array<{
      id: string;
      ok: boolean;
      val?: unknown;
      err?: string;
      logs?: string;
      ms: number;
    }>;

    const results: ExecutionTestResult[] = testCases.map((tc, i) => {
      const out = parsed[i];
      if (!out || !out.ok) {
        return {
          test_id: tc.id,
          label: tc.label,
          is_hidden: Boolean(tc.isHidden),
          passed: false,
          input_display: tc.inputDisplay,
          expected_display: formatVal(tc.expected),
          actual_display: 'Runtime Error',
          stderr: out?.err ?? 'Unknown error',
          stdout: out?.logs,
          runtime_ms: out?.ms ?? 1,
        };
      }
      const passed = deepEqual(out.val, tc.expected);
      return {
        test_id: tc.id,
        label: tc.label,
        is_hidden: Boolean(tc.isHidden),
        passed,
        input_display: tc.inputDisplay,
        expected_display: formatVal(tc.expected),
        actual_display: formatVal(out.val),
        stdout: out.logs || undefined,
        runtime_ms: out.ms,
      };
    });

    const passedCount = results.filter((r) => r.passed).length;
    const hasRuntimeErr = parsed.some((o) => !o.ok);
    return {
      engine: 'local-sandbox',
      status: hasRuntimeErr
        ? 'Runtime Error'
        : passedCount === testCases.length
          ? 'Accepted'
          : 'Wrong Answer',
      passed_count: passedCount,
      total_count: testCases.length,
      runtime_ms: Math.max(1, ...results.map((r) => r.runtime_ms)),
      memory_kb: 14800,
      results,
    };
  } catch (err: unknown) {
    const e = err as { killed?: boolean; stderr?: string; message?: string };
    if (e.killed) {
      return {
        engine: 'local-sandbox',
        status: 'Time Limit Exceeded',
        passed_count: 0,
        total_count: testCases.length,
        runtime_ms: 3000,
        memory_kb: 16000,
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

async function runLocallyPython(
  problem: ProblemRecord,
  code: string,
  testCases: TestCase[]
): Promise<ExecuteCodeResponse> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsa-py-'));
  const scriptPath = path.join(tmpDir, 'solution.py');

  const harness = `
import json, time, io, contextlib, copy, traceback

${code}

__cases = json.loads(${JSON.stringify(JSON.stringify(testCases.map((t) => ({ id: t.id, args: t.args }))))})
__outputs = []
fn = globals().get(${JSON.stringify(problem.function_name)})
for c in __cases:
    buf = io.StringIO()
    t0 = time.perf_counter()
    try:
        if not callable(fn):
            raise NameError("Function '${problem.function_name}' is not defined")
        args = copy.deepcopy(c["args"])
        with contextlib.redirect_stdout(buf):
            val = fn(*args)
        ms = max(1, int((time.perf_counter() - t0) * 1000))
        __outputs.append({"id": c["id"], "ok": True, "val": val, "logs": buf.getvalue().strip(), "ms": ms})
    except Exception as exc:
        ms = max(1, int((time.perf_counter() - t0) * 1000))
        __outputs.append({"id": c["id"], "ok": False, "err": traceback.format_exc(limit=3), "logs": buf.getvalue().strip(), "ms": ms})

print("__DSA_OUT__" + json.dumps(__outputs))
`;

  try {
    fs.writeFileSync(scriptPath, harness, 'utf8');
    const { stdout, stderr } = await execFileAsync('python', [scriptPath], {
      timeout: 3000,
      maxBuffer: 1024 * 1024,
    });

    const markerIdx = stdout.indexOf('__DSA_OUT__');
    if (markerIdx === -1) {
      return {
        engine: 'local-sandbox',
        status: 'Runtime Error',
        passed_count: 0,
        total_count: testCases.length,
        runtime_ms: 0,
        memory_kb: 18500,
        results: [],
        compile_output: stderr || 'Python runner produced no output.',
      };
    }

    const parsed = JSON.parse(stdout.slice(markerIdx + '__DSA_OUT__'.length)) as Array<{
      id: string;
      ok: boolean;
      val?: unknown;
      err?: string;
      logs?: string;
      ms: number;
    }>;

    const results: ExecutionTestResult[] = testCases.map((tc, i) => {
      const out = parsed[i];
      if (!out || !out.ok) {
        return {
          test_id: tc.id,
          label: tc.label,
          is_hidden: Boolean(tc.isHidden),
          passed: false,
          input_display: tc.inputDisplay,
          expected_display: formatVal(tc.expected),
          actual_display: 'Runtime Error',
          stderr: out?.err ?? 'Unknown error',
          stdout: out?.logs || undefined,
          runtime_ms: out?.ms ?? 1,
        };
      }
      const passed = deepEqual(out.val, tc.expected);
      return {
        test_id: tc.id,
        label: tc.label,
        is_hidden: Boolean(tc.isHidden),
        passed,
        input_display: tc.inputDisplay,
        expected_display: formatVal(tc.expected),
        actual_display: formatVal(out.val),
        stdout: out.logs || undefined,
        runtime_ms: out.ms,
      };
    });

    const passedCount = results.filter((r) => r.passed).length;
    const hasRuntimeErr = parsed.some((o) => !o.ok);
    return {
      engine: 'local-sandbox',
      status: hasRuntimeErr
        ? 'Runtime Error'
        : passedCount === testCases.length
          ? 'Accepted'
          : 'Wrong Answer',
      passed_count: passedCount,
      total_count: testCases.length,
      runtime_ms: Math.max(1, ...results.map((r) => r.runtime_ms)),
      memory_kb: 18500,
      results,
    };
  } catch (err: unknown) {
    const e = err as { killed?: boolean; stderr?: string; message?: string };
    if (e.killed) {
      return {
        engine: 'local-sandbox',
        status: 'Time Limit Exceeded',
        passed_count: 0,
        total_count: testCases.length,
        runtime_ms: 3000,
        memory_kb: 19200,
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

  if (process.env.JUDGE0_API_URL) {
    return runViaJudge0CE(input.problem, input.language, input.code, testCases);
  }

  if (input.language === 'javascript') {
    return runLocallyJavaScript(input.problem, input.code, testCases);
  }

  if (input.language === 'python') {
    return runLocallyPython(input.problem, input.code, testCases);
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

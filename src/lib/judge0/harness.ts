import type {
  DsaComparatorMode,
  DsaSignatureMeta,
  ProblemRecord,
  SupportedLanguage,
  TestCase,
} from '../../shared/types';

export const JUDGE0_LANGUAGE_IDS: Record<SupportedLanguage, number> = {
  cpp: 54, // C++ (GCC 9.2.0)
  java: 62, // Java (OpenJDK 13.0.1)
  python: 71, // Python (3.8.1)
  javascript: 63, // JavaScript (Node.js 12.14.0)
};

export function getJudge0Headers(
  env: Record<string, string | undefined> = process.env
): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const authToken = env.JUDGE0_AUTH_TOKEN?.trim();
  const rapidApiKey = env.JUDGE0_API_KEY?.trim();
  if (authToken) {
    headers['X-Auth-Token'] = authToken;
  }
  if (rapidApiKey) {
    headers['X-RapidAPI-Key'] = rapidApiKey;
  }
  return headers;
}

export function formatExecutionValue(v: unknown): string {
  if (v === undefined) return 'undefined';
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
}

function canonicalSortKey(val: unknown): string {
  if (Array.isArray(val)) {
    const mapped = val.map(canonicalSortKey).sort();
    return `[${mapped.join(',')}]`;
  }
  if (val && typeof val === 'object') {
    const obj = val as Record<string, unknown>;
    const entries = Object.keys(obj)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canonicalSortKey(obj[k])}`);
    return `{${entries.join(',')}}`;
  }
  return JSON.stringify(val);
}

export function compareExecutionOutputs(
  actual: unknown,
  expected: unknown,
  mode: DsaComparatorMode = 'exact'
): boolean {
  if (mode === 'unordered_array' && Array.isArray(actual) && Array.isArray(expected)) {
    if (actual.length !== expected.length) return false;
    const normA = actual.map(canonicalSortKey).sort();
    const normB = expected.map(canonicalSortKey).sort();
    return normA.every((item, idx) => item === normB[idx]);
  }

  if (Object.is(actual, expected)) return true;
  if (typeof actual === 'number' && typeof expected === 'number') {
    return Math.abs(actual - expected) < 1e-5;
  }
  if (Array.isArray(actual) && Array.isArray(expected)) {
    if (actual.length !== expected.length) return false;
    return actual.every((v, idx) => compareExecutionOutputs(v, expected[idx], 'exact'));
  }
  if (actual && expected && typeof actual === 'object' && typeof expected === 'object') {
    const keysA = Object.keys(actual as Record<string, unknown>);
    const keysB = Object.keys(expected as Record<string, unknown>);
    if (keysA.length !== keysB.length) return false;
    return keysA.every((k) =>
      compareExecutionOutputs(
        (actual as Record<string, unknown>)[k],
        (expected as Record<string, unknown>)[k],
        'exact'
      )
    );
  }
  return false;
}

function cppQuote(str: string): string {
  return JSON.stringify(str);
}

function cppLiteral(val: unknown, rawType: string): string {
  const t = rawType.replace(/[&\s]+/g, ' ').replace(/\s*&\s*$/, '').trim();
  if (t === 'int' || t === 'long' || t === 'long long' || t === 'uint32_t') {
    return String(Number(val ?? 0));
  }
  if (t === 'double' || t === 'float') {
    const num = Number(val ?? 0);
    return Number.isInteger(num) ? `${num}.0` : String(num);
  }
  if (t === 'bool') {
    return val ? 'true' : 'false';
  }
  if (t === 'char') {
    const ch = String(val ?? '\0')[0] ?? '\0';
    return `'${ch.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  }
  if (t === 'string' || t === 'std::string') {
    return `std::string(${cppQuote(String(val ?? ''))})`;
  }
  if (t === 'optional<int>' || t === 'std::optional<int>') {
    return val == null ? 'std::nullopt' : `std::optional<int>(${Number(val)})`;
  }
  const vecMatch = t.match(/^(?:std::)?vector<(.+)>$/);
  if (vecMatch) {
    const inner = vecMatch[1].trim();
    const arr = Array.isArray(val) ? val : [];
    const baseType = t.startsWith('std::') ? t : `std::${t}`;
    return `${baseType}{${arr.map((item) => cppLiteral(item, inner)).join(', ')}}`;
  }
  return String(val ?? 0);
}

function javaQuote(str: string): string {
  return JSON.stringify(str);
}

function javaLiteral(val: unknown, rawType: string): string {
  const t = rawType.trim();
  if (t === 'int') return String(Number(val ?? 0));
  if (t === 'long') return `${Number(val ?? 0)}L`;
  if (t === 'double') {
    const num = Number(val ?? 0);
    return Number.isInteger(num) ? `${num}.0` : String(num);
  }
  if (t === 'boolean') return val ? 'true' : 'false';
  if (t === 'char') {
    const ch = String(val ?? '\0')[0] ?? '\0';
    return `'${ch.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  }
  if (t === 'String') return javaQuote(String(val ?? ''));
  if (t === 'Integer') return val == null ? 'null' : `Integer.valueOf(${Number(val)})`;
  if (t === 'int[]') {
    const arr = Array.isArray(val) ? val : [];
    return `new int[]{${arr.map((v) => Number(v ?? 0)).join(', ')}}`;
  }
  if (t === 'double[]') {
    const arr = Array.isArray(val) ? val : [];
    return `new double[]{${arr.map((v) => javaLiteral(v, 'double')).join(', ')}}`;
  }
  if (t === 'boolean[]') {
    const arr = Array.isArray(val) ? val : [];
    return `new boolean[]{${arr.map((v) => (v ? 'true' : 'false')).join(', ')}}`;
  }
  if (t === 'char[]') {
    const arr = Array.isArray(val) ? val : [];
    return `new char[]{${arr.map((v) => javaLiteral(v, 'char')).join(', ')}}`;
  }
  if (t === 'Integer[]') {
    const arr = Array.isArray(val) ? val : [];
    return `new Integer[]{${arr.map((v) => javaLiteral(v, 'Integer')).join(', ')}}`;
  }
  if (t === 'String[]') {
    const arr = Array.isArray(val) ? val : [];
    return `new String[]{${arr.map((v) => javaQuote(String(v ?? ''))).join(', ')}}`;
  }
  if (t === 'int[][]') {
    const arr = Array.isArray(val) ? val : [];
    return `new int[][]{${arr.map((row) => javaLiteral(row, 'int[]')).join(', ')}}`;
  }
  if (t === 'String[][]') {
    const arr = Array.isArray(val) ? val : [];
    return `new String[][]{${arr.map((row) => javaLiteral(row, 'String[]')).join(', ')}}`;
  }
  if (t === 'char[][]') {
    const arr = Array.isArray(val) ? val : [];
    return `new char[][]{${arr.map((row) => javaLiteral(row, 'char[]')).join(', ')}}`;
  }
  const listMatch = t.match(/^List<(.+)>$/);
  if (listMatch) {
    const inner = listMatch[1].trim();
    const arr = Array.isArray(val) ? val : [];
    return `new ArrayList<>(Arrays.asList(${arr.map((item) => javaLiteral(item, inner)).join(', ')}))`;
  }
  return String(val ?? 0);
}

function resolveSignatureMeta(problem: ProblemRecord, lang: 'cpp' | 'java'): DsaSignatureMeta {
  if (problem.signature_meta && problem.signature_meta.params.length > 0) {
    return problem.signature_meta;
  }

  const starter = problem.starter_code[lang] ?? '';
  const regex =
    lang === 'cpp'
      ? /public:\s*([\w<>:]+)\s+(\w+)\s*\(([^)]*)\)/
      : /public\s+([\w<>\[\]]+)\s+(\w+)\s*\(([^)]*)\)/;
  const match = starter.match(regex);
  if (!match) {
    return { params: [], returnType: { cpp: 'int', java: 'int' } };
  }

  const returnTypeStr = match[1].trim();
  const paramsStr = match[3].trim();
  const params = paramsStr
    ? paramsStr.split(',').map((raw, idx) => {
        const parts = raw.trim().split(/\s+/);
        const name = parts.pop() || `arg${idx}`;
        const typeStr = parts.join(' ');
        return {
          name,
          cppType: lang === 'cpp' ? typeStr : 'int',
          javaType: lang === 'java' ? typeStr : 'int',
        };
      })
    : [];

  return {
    params,
    returnType: {
      cpp: lang === 'cpp' ? returnTypeStr : 'int',
      java: lang === 'java' ? returnTypeStr : 'int',
    },
  };
}

function buildCppBatchHarness(
  problem: ProblemRecord,
  code: string,
  testCases: TestCase[]
): string {
  const sig = resolveSignatureMeta(problem, 'cpp');
  const hasBits = code.includes('<bits/stdc++.h>');
  const headerPrefix = [
    hasBits ? '' : '#include <bits/stdc++.h>',
    '#include <optional>',
    '#include <chrono>',
    'using namespace std;',
  ]
    .filter(Boolean)
    .join('\n');

  const jsonHelpers = `
static string __dsaJson(int v) { return to_string(v); }
static string __dsaJson(long long v) { return to_string(v); }
static string __dsaJson(uint32_t v) { return to_string(v); }
static string __dsaJson(double v) {
  ostringstream oss; oss << setprecision(10) << v; return oss.str();
}
static string __dsaJson(bool v) { return v ? "true" : "false"; }
static string __dsaJson(const string& s) {
  string out = "\\"";
  for (char c : s) {
    if (c == '\\\\') out += "\\\\\\\\";
    else if (c == '"') out += "\\\\\\"";
    else if (c == '\\n') out += "\\\\n";
    else out += c;
  }
  out += "\\"";
  return out;
}
static string __dsaJson(const optional<int>& v) {
  return v.has_value() ? to_string(*v) : "null";
}
template <typename T>
static string __dsaJson(const vector<T>& arr) {
  string out = "[";
  for (size_t i = 0; i < arr.size(); i++) {
    if (i > 0) out += ",";
    out += __dsaJson(arr[i]);
  }
  out += "]";
  return out;
}
`;

  const caseBlocks = testCases
    .map((tc, idx) => {
      const decls = sig.params
        .map((p, pIdx) => {
          const baseType = p.cppType.replace(/&\s*$/, '').trim();
          const argVal = tc.args[pIdx];
          return `    ${baseType} _a${pIdx} = ${cppLiteral(argVal, baseType)};`;
        })
        .join('\n');
      const argRefs = sig.params.map((_, pIdx) => `_a${pIdx}`).join(', ');
      return `  {
    if (${idx} > 0) cout << ",";
    try {
${decls}
      auto _t0 = chrono::steady_clock::now();
      auto _res = _sol.${problem.function_name}(${argRefs});
      auto _ms = max<long long>(1, chrono::duration_cast<chrono::milliseconds>(chrono::steady_clock::now() - _t0).count());
      cout << "{\\"id\\":" << ${cppQuote(tc.id)} << ",\\"ok\\":true,\\"val\\":" << __dsaJson(_res) << ",\\"ms\\":" << _ms << "}";
    } catch (const exception& e) {
      cout << "{\\"id\\":" << ${cppQuote(tc.id)} << ",\\"ok\\":false,\\"err\\":" << __dsaJson(string(e.what())) << ",\\"ms\\":1}";
    }
  }`;
    })
    .join('\n');

  return `${headerPrefix}\n${code}\n${jsonHelpers}\nint main() {\n  Solution _sol;\n  cout << "__DSA_OUT__[";\n${caseBlocks}\n  cout << "]\\n";\n  return 0;\n}\n`;
}

function buildJavaBatchHarness(
  problem: ProblemRecord,
  code: string,
  testCases: TestCase[]
): string {
  const sig = resolveSignatureMeta(problem, 'java');
  const sanitizedUserCode = code.replace(/\bpublic\s+class\s+Solution\b/g, 'class Solution');
  const needsUtilImport = !sanitizedUserCode.includes('import java.util.');

  const javaHelpers = `
  static String __dsaJson(Object v) {
    if (v == null) return "null";
    if (v instanceof Boolean || v instanceof Number) return String.valueOf(v);
    if (v instanceof Character) return "\\"" + String.valueOf(v).replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"") + "\\"";
    if (v instanceof String) {
      String s = (String) v;
      return "\\"" + s.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"").replace("\\n", "\\\\n") + "\\"";
    }
    if (v instanceof int[]) {
      int[] a = (int[]) v;
      StringBuilder sb = new StringBuilder("[");
      for (int i = 0; i < a.length; i++) { if (i > 0) sb.append(","); sb.append(a[i]); }
      return sb.append("]").toString();
    }
    if (v instanceof double[]) {
      double[] a = (double[]) v;
      StringBuilder sb = new StringBuilder("[");
      for (int i = 0; i < a.length; i++) { if (i > 0) sb.append(","); sb.append(a[i]); }
      return sb.append("]").toString();
    }
    if (v instanceof boolean[]) {
      boolean[] a = (boolean[]) v;
      StringBuilder sb = new StringBuilder("[");
      for (int i = 0; i < a.length; i++) { if (i > 0) sb.append(","); sb.append(a[i]); }
      return sb.append("]").toString();
    }
    if (v instanceof Object[]) {
      Object[] a = (Object[]) v;
      StringBuilder sb = new StringBuilder("[");
      for (int i = 0; i < a.length; i++) { if (i > 0) sb.append(","); sb.append(__dsaJson(a[i])); }
      return sb.append("]").toString();
    }
    if (v instanceof Collection<?>) {
      StringBuilder sb = new StringBuilder("[");
      boolean first = true;
      for (Object item : (Collection<?>) v) {
        if (!first) sb.append(",");
        first = false;
        sb.append(__dsaJson(item));
      }
      return sb.append("]").toString();
    }
    return __dsaJson(String.valueOf(v));
  }
`;

  const caseBlocks = testCases
    .map((tc, idx) => {
      const decls = sig.params
        .map((p, pIdx) => `      ${p.javaType} _a${pIdx} = ${javaLiteral(tc.args[pIdx], p.javaType)};`)
        .join('\n');
      const argRefs = sig.params.map((_, pIdx) => `_a${pIdx}`).join(', ');
      return `    try {
      if (${idx} > 0) System.out.print(",");
${decls}
      long _t0 = System.nanoTime();
      Object _res = _sol.${problem.function_name}(${argRefs});
      long _ms = Math.max(1L, (System.nanoTime() - _t0) / 1000000L);
      System.out.print("{\\"id\\":" + __dsaJson(${javaQuote(tc.id)}) + ",\\"ok\\":true,\\"val\\":" + __dsaJson(_res) + ",\\"ms\\":" + _ms + "}");
    } catch (Throwable e) {
      System.out.print("{\\"id\\":" + __dsaJson(${javaQuote(tc.id)}) + ",\\"ok\\":false,\\"err\\":" + __dsaJson(String.valueOf(e)) + ",\\"ms\\":1}");
    }`;
    })
    .join('\n');

  return [
    needsUtilImport ? 'import java.util.*;' : '',
    sanitizedUserCode,
    'public class Main {',
    javaHelpers,
    '  public static void main(String[] args) {',
    '    Solution _sol = new Solution();',
    '    System.out.print("__DSA_OUT__[");',
    caseBlocks,
    '    System.out.println("]");',
    '  }',
    '}',
  ]
    .filter(Boolean)
    .join('\n');
}

export function wrapBatchHarness(
  problem: ProblemRecord,
  language: SupportedLanguage,
  code: string,
  testCases: TestCase[]
): string {
  if (language === 'javascript') {
    return `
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
  }

  if (language === 'python') {
    return `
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
    except Exception:
        ms = max(1, int((time.perf_counter() - t0) * 1000))
        __outputs.append({"id": c["id"], "ok": False, "err": traceback.format_exc(limit=3), "logs": buf.getvalue().strip(), "ms": ms})

print("__DSA_OUT__" + json.dumps(__outputs))
`;
  }

  if (language === 'cpp') {
    return buildCppBatchHarness(problem, code, testCases);
  }

  return buildJavaBatchHarness(problem, code, testCases);
}

export function wrapSolutionWithHarness(
  problem: ProblemRecord,
  language: SupportedLanguage,
  code: string,
  tc: TestCase
): string {
  return wrapBatchHarness(problem, language, code, [tc]);
}

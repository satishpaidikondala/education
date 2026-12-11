import type { ProblemRecord, SupportedLanguage, TestCase } from '@/shared/types';

export const JUDGE0_LANGUAGE_IDS: Record<SupportedLanguage, number> = {
  cpp: 54, // C++ (GCC 9.2.0)
  java: 62, // Java (OpenJDK 13.0.1)
  python: 71, // Python (3.8.1)
  javascript: 63, // JavaScript (Node.js 12.14.0)
};

export function wrapSolutionWithHarness(
  problem: ProblemRecord,
  language: SupportedLanguage,
  code: string,
  tc: TestCase
): string {
  if (language === 'python') {
    return [
      code,
      'import json',
      `_args = json.loads(${JSON.stringify(JSON.stringify(tc.args))})`,
      `_out = ${problem.function_name}(*_args)`,
      'print("__RES__:" + json.dumps(_out))',
    ].join('\n');
  }

  if (language === 'javascript') {
    return [
      code,
      `const _args = ${JSON.stringify(tc.args)};`,
      `const _out = ${problem.function_name}(..._args);`,
      'console.log("__RES__:" + JSON.stringify(_out));',
    ].join('\n');
  }

  // For C++ / Java, custom full-program driver is expected or problem-level harness
  return code;
}

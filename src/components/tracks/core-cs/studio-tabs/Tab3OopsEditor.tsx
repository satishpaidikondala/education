'use client';

import { useEffect, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { python } from '@codemirror/lang-python';
import { oneDark } from '@codemirror/theme-one-dark';
import { CheckCircle2, RotateCcw, Send, Terminal, XCircle } from 'lucide-react';
import { useTheme } from '@/components/theme/ThemeProvider';
import type { CoreCsProblem, UserCoreCsProgress } from '@/modules/core-cs/types';
import { renderInlineMarkdown } from './CoreCsMarkdown';

type OopsLang = 'python' | 'java' | 'cpp';

export function Tab3OopsEditor({
  problem,
  progress,
  hintsUsed,
  onProgressUpdated,
}: {
  problem: CoreCsProblem;
  progress?: UserCoreCsProgress;
  hintsUsed: number;
  onProgressUpdated: (updated: UserCoreCsProgress) => void;
}) {
  const { theme } = useTheme();
  const availableLangs = (['python', 'java', 'cpp'] as OopsLang[]).filter((l) =>
    Boolean(problem.starter_payload.code?.[l])
  );
  const defaultLang =
    (progress?.dialect_or_lang_used as OopsLang | undefined) &&
    availableLangs.includes(progress?.dialect_or_lang_used as OopsLang)
      ? (progress!.dialect_or_lang_used as OopsLang)
      : availableLangs[0] ?? 'python';

  const [lang, setLang] = useState<OopsLang>(defaultLang);
  const [code, setCode] = useState(
    progress?.submitted_code_or_query ||
      problem.starter_payload.code?.[defaultLang] ||
      ''
  );
  const [running, setRunning] = useState(false);
  const [resState, setResState] = useState<{
    passed: boolean;
    stdout: string;
    expectedOutput: string;
    stderr: string;
  } | null>(null);

  useEffect(() => {
    const langs = (['python', 'java', 'cpp'] as OopsLang[]).filter((l) =>
      Boolean(problem.starter_payload.code?.[l])
    );
    const saved = progress?.dialect_or_lang_used as OopsLang | undefined;
    const nextLang = saved && langs.includes(saved) ? saved : langs[0] ?? 'python';
    setLang(nextLang);
    setCode(
      progress?.submitted_code_or_query ||
        problem.starter_payload.code?.[nextLang] ||
        ''
    );
    setResState(null);
  }, [
    problem.problem_id,
    problem.starter_payload.code,
    progress?.dialect_or_lang_used,
    progress?.submitted_code_or_query,
  ]);

  const langExtension =
    lang === 'python' ? python() : lang === 'java' ? java() : cpp();

  const handleSubmit = async () => {
    setRunning(true);
    try {
      const resp = await fetch('/api/v1/core-cs/oops/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemId: problem.problem_id,
          language: lang,
          code,
          hintsUsed,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setResState({
          passed: false,
          stdout: '',
          expectedOutput: '',
          stderr: data.error ?? 'Execution failed',
        });
        return;
      }
      setResState({
        passed: Boolean(data.passed),
        stdout: data.stdout ?? '',
        expectedOutput: data.expectedOutput ?? '',
        stderr: data.stderr ?? '',
      });
      if (data.progress) {
        onProgressUpdated(data.progress as UserCoreCsProgress);
      }
    } catch (err) {
      setResState({
        passed: false,
        stdout: '',
        expectedOutput: '',
        stderr: err instanceof Error ? err.message : 'Network error running code.',
      });
    } finally {
      setRunning(false);
    }
  };

  const isSystemDesign = problem.domain === 'System Design';

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
          <Terminal className="h-4 w-4 text-blue-600" />
          {isSystemDesign
            ? 'LLD Component Coding Arena'
            : 'SOLID & OOP Refactoring Runner'}
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-0.5">
          {availableLangs.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => {
                setLang(l);
                setCode(problem.starter_payload.code?.[l] ?? '');
                setResState(null);
              }}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold uppercase ${
                lang === l ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-white'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm leading-relaxed font-medium text-slate-800">
            {renderInlineMarkdown(problem.prompt_text)}
          </p>
        </div>
        <div className="overflow-hidden rounded-xl border border-slate-300 bg-white dark:bg-[#282c34]">
          <CodeMirror
            value={code}
            height="320px"
            theme={theme === 'dark' ? oneDark : 'light'}
            extensions={[langExtension]}
            onChange={(val) => setCode(val)}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-500">
            {lang === 'python'
              ? 'Python 3 runs directly in local or Judge0 runtime.'
              : 'Java / C++ execute via Judge0 CE when configured (switch to Python 3 for instant local demo runner).'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={running}
              onClick={() => {
                setCode(problem.starter_payload.code?.[lang] ?? '');
                setResState(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Starter
            </button>
            <button
              type="button"
              disabled={running}
              onClick={() => void handleSubmit()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {running
                ? 'Running Assertions...'
                : isSystemDesign
                  ? 'Run & Verify LLD Contract'
                  : 'Run & Assert SOLID Contract'}
            </button>
          </div>
        </div>
      </div>

      {resState && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2">
            {resState.passed ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            ) : (
              <XCircle className="h-5 w-5 text-rose-600" />
            )}
            <span className="text-xs font-bold text-slate-900">
              {resState.passed
                ? 'All Unit Assertions Passed!'
                : 'Assertion Mismatch or Error'}
            </span>
          </div>

          <div className="mt-3 grid gap-3 font-mono text-xs sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="font-bold text-slate-600">Actual Output</p>
              <p className="mt-1 text-slate-900">{resState.stdout || '(empty)'}</p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
              <p className="font-bold text-emerald-700">Expected Output</p>
              <p className="mt-1 text-slate-900">{resState.expectedOutput || '-'}</p>
            </div>
          </div>

          {resState.stderr && (
            <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-rose-200 bg-rose-50 p-3 font-mono text-xs text-rose-800">
              {resState.stderr}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}

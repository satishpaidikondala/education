'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import CodeMirror from '@uiw/react-codemirror';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { oneDark } from '@codemirror/theme-one-dark';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Code2,
  Send,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import type { MockAssessmentSpec } from '@/modules/career/catalog';
import type { StoredMockAttempt } from '@/modules/career/localStore';
import type { ProblemRecord, SupportedLanguage } from '@/shared/types';
import { useTheme } from '@/components/theme/ThemeProvider';

interface LockedMockRunnerProps {
  mock: MockAssessmentSpec;
  codingProblems: ProblemRecord[];
}

export function LockedMockRunner({ mock, codingProblems }: LockedMockRunnerProps) {
  const { theme } = useTheme();
  const totalSec = mock.duration_minutes * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalSec);
  const [activeSection, setActiveSection] = useState<'mcqs' | string>('mcqs');
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});

  const [langByProb, setLangByProb] = useState<Record<string, SupportedLanguage>>(() => {
    const m: Record<string, SupportedLanguage> = {};
    for (const p of codingProblems) m[p.problem_id] = 'python';
    return m;
  });

  const [codeByProbLang, setCodeByProbLang] = useState<
    Record<string, Record<SupportedLanguage, string>>
  >(() => {
    const m: Record<string, Record<SupportedLanguage, string>> = {};
    for (const p of codingProblems) {
      m[p.problem_id] = { ...p.starter_code };
    }
    return m;
  });

  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<StoredMockAttempt | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const autoSubmittedRef = useRef(false);

  const handleSubmit = useCallback(async () => {
    if (autoSubmittedRef.current || submitting || result) return;
    autoSubmittedRef.current = true;
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const codingSubmissions = codingProblems.map((p) => {
        const lang = langByProb[p.problem_id] ?? 'python';
        return {
          problem_id: p.problem_id,
          language: lang,
          code: codeByProbLang[p.problem_id]?.[lang] ?? '',
        };
      });

      const res = await fetch(`/api/career/mocks/${encodeURIComponent(mock.id)}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mcq_answers: mcqAnswers,
          coding_submissions: codingSubmissions,
          time_taken_sec: totalSec - secondsLeft,
        }),
      });
      const data = (await res.json()) as StoredMockAttempt & { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? 'Failed to grade mock exam.');
      }
      setResult(data);
    } catch (err) {
      autoSubmittedRef.current = false;
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit exam.');
    } finally {
      setSubmitting(false);
    }
  }, [
    codingProblems,
    codeByProbLang,
    langByProb,
    mcqAnswers,
    mock.id,
    result,
    secondsLeft,
    submitting,
    totalSec,
  ]);

  useEffect(() => {
    if (result) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          void handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [handleSubmit, result]);

  const activeProblem = useMemo(
    () => codingProblems.find((p) => p.problem_id === activeSection) ?? null,
    [codingProblems, activeSection]
  );

  const activeLang: SupportedLanguage = activeProblem
    ? langByProb[activeProblem.problem_id] ?? 'python'
    : 'python';

  const cmExt = useMemo(() => {
    switch (activeLang) {
      case 'cpp':
        return [cpp()];
      case 'java':
        return [java()];
      case 'javascript':
        return [javascript()];
      case 'python':
      default:
        return [python()];
    }
  }, [activeLang]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (result) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-[#F8FAFC] p-6">
        <div className="mx-auto max-w-4xl space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  Mock Scorecard Ready
                </span>
                <h1 className="mt-1.5 text-xl font-bold text-slate-900">{result.title}</h1>
              </div>

              <div className="text-right tabular-nums">
                <div className="text-3xl font-bold text-blue-600">{result.total_percentage}%</div>
                <div className="text-xs text-slate-500">
                  MCQs {result.mcq_score}/{result.mcq_total} • Coding {result.coding_score}/
                  {result.coding_total}
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {result.detailed_report.coding_results.map((c) => (
                <div
                  key={c.problem_id}
                  className={`rounded-xl border p-4 text-xs ${
                    c.passed
                      ? 'border-emerald-200 bg-emerald-50/50'
                      : 'border-rose-200 bg-rose-50/50'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>{c.title}</span>
                    {c.passed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-600" />
                    )}
                  </div>
                  <p className="mt-1 text-slate-600 tabular-nums">
                    {c.status} ({c.passed_count}/{c.total_count} cases passed)
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <Link
                href="/career"
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Return to Career Toolkit
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex h-screen w-screen flex-col bg-white">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-2.5">
        <div className="flex items-center gap-3">
          <Link
            href="/career"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Exit Mock
          </Link>
          <div>
            <h1 className="text-sm font-bold text-slate-900">{mock.title}</h1>
            <p className="flex items-center gap-1 text-[11px] text-amber-700">
              <ShieldAlert className="h-3 w-3" />
              Hints &amp; editorials disabled during locked assessment
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-bold text-slate-900 tabular-nums">
            <Clock className="h-3.5 w-3.5 text-blue-600" />
            {formatTimer(secondsLeft)}
          </span>

          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleSubmit()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5" />
            {submitting ? 'Grading Exam...' : 'Submit Assessment'}
          </button>
        </div>
      </header>

      {errorMsg && (
        <div className="border-b border-rose-200 bg-rose-50 px-5 py-2 text-xs text-rose-700">
          {errorMsg}
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
        {/* Question Rail */}
        <aside className="flex shrink-0 gap-1 border-b border-slate-200 bg-slate-50 p-3 sm:w-60 sm:flex-col sm:border-b-0 sm:border-r">
          <button
            type="button"
            onClick={() => setActiveSection('mcqs')}
            className={`rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
              activeSection === 'mcqs'
                ? 'bg-blue-600 text-white'
                : 'text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            Section A: {mock.mcq_questions.length} Core MCQs (
            {Object.keys(mcqAnswers).length}/{mock.mcq_questions.length})
          </button>

          {codingProblems.map((p, idx) => (
            <button
              key={p.problem_id}
              type="button"
              onClick={() => setActiveSection(p.problem_id)}
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                activeSection === p.problem_id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              <Code2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                Coding {idx + 1}: {p.title}
              </span>
            </button>
          ))}
        </aside>

        {/* Main Exam Viewport */}
        <div className="min-w-0 flex-1 overflow-y-auto p-5">
          {activeSection === 'mcqs' ? (
            <div className="mx-auto max-w-4xl space-y-4">
              {mock.mcq_questions.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5"
                >
                  <p className="text-xs font-bold text-slate-900">
                    Q{idx + 1}. {q.prompt}
                  </p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => {
                      const selected = mcqAnswers[q.id] === optIdx;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setMcqAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={`rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                            selected
                              ? 'border-blue-600 bg-blue-50 font-semibold text-blue-800'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            activeProblem && (
              <div className="grid h-full gap-5 lg:grid-cols-12">
                <div className="space-y-4 overflow-y-auto lg:col-span-5">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-slate-900">
                        {activeProblem.title}
                      </h2>
                      <span className="rounded bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        {activeProblem.difficulty}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-700">
                      {activeProblem.description}
                    </p>
                    <div className="mt-4 space-y-2">
                      {activeProblem.examples.map((ex, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-slate-200 bg-white p-3 font-mono text-[11px]"
                        >
                          <div>Input: {ex.input}</div>
                          <div className="font-semibold text-blue-700">Output: {ex.output}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex min-h-[480px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-7">
                  <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2">
                    <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
                      {(
                        [
                          { id: 'python', label: 'Python' },
                          { id: 'cpp', label: 'C++' },
                          { id: 'java', label: 'Java' },
                          { id: 'javascript', label: 'JS' },
                        ] as const
                      ).map((lang) => (
                        <button
                          key={lang.id}
                          type="button"
                          onClick={() =>
                            setLangByProb((prev) => ({
                              ...prev,
                              [activeProblem.problem_id]: lang.id,
                            }))
                          }
                          className={`rounded-md px-2.5 py-1 font-semibold transition ${
                            activeLang === lang.id
                              ? 'bg-blue-600 text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {lang.label}
                        </button>
                      ))}
                    </div>
                    <span className="text-[11px] font-medium text-slate-500">
                      Hidden suite graded upon Submit Assessment
                    </span>
                  </div>

                  <div className="min-h-[380px] flex-1 overflow-auto bg-white dark:bg-[#282c34]">
                    <CodeMirror
                      value={codeByProbLang[activeProblem.problem_id]?.[activeLang] ?? ''}
                      height="100%"
                      minHeight="380px"
                      theme={theme === 'dark' ? oneDark : 'light'}
                      extensions={cmExt}
                      onChange={(val) =>
                        setCodeByProbLang((prev) => ({
                          ...prev,
                          [activeProblem.problem_id]: {
                            ...prev[activeProblem.problem_id],
                            [activeLang]: val,
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, Send, XCircle } from 'lucide-react';
import type { CoreCsProblem, UserCoreCsProgress } from '@/modules/core-cs/types';

export function Tab3ScenarioDrill({
  problem,
  hintsUsed,
  onProgressUpdated,
}: {
  problem: CoreCsProblem;
  hintsUsed: number;
  onProgressUpdated: (updated: UserCoreCsProgress) => void;
}) {
  const options = problem.starter_payload.options ?? [];
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    passed: boolean;
    correctIndex: number;
    explanations: string[];
  } | null>(null);

  useEffect(() => {
    setSelectedIdx(null);
    setResult(null);
  }, [problem.problem_id]);

  const handleSubmit = async () => {
    if (selectedIdx === null) return;
    setSubmitting(true);
    try {
      const resp = await fetch('/api/v1/core-cs/drills/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemId: problem.problem_id,
          selectedIndex: selectedIdx,
          hintsUsed,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error ?? 'Failed to grade drill');
      setResult({
        passed: Boolean(data.passed),
        correctIndex: Number(data.correctIndex),
        explanations: Array.isArray(data.explanations) ? data.explanations : [],
      });
      if (data.progress) {
        onProgressUpdated(data.progress as UserCoreCsProgress);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
            {problem.domain}
          </span>
          <span className="text-xs font-semibold text-slate-500">{problem.topic}</span>
        </div>

        <p className="mt-3 text-[15px] leading-relaxed font-medium text-slate-900">
          {problem.prompt_text}
        </p>

        <div className="mt-5 space-y-2.5">
          {options.map((opt, idx) => {
            const isSelected = selectedIdx === idx;
            const isCorrect = result && idx === result.correctIndex;
            const isWrong = result && isSelected && !result.passed;
            return (
              <button
                key={idx}
                type="button"
                disabled={Boolean(result)}
                onClick={() => setSelectedIdx(idx)}
                className={`w-full rounded-xl border px-4 py-3 text-left text-xs transition ${
                  isCorrect
                    ? 'border-emerald-400 bg-emerald-50 font-semibold text-emerald-900'
                    : isWrong
                      ? 'border-rose-400 bg-rose-50 text-rose-900'
                      : isSelected
                        ? 'border-blue-600 bg-blue-50 font-semibold text-blue-900'
                        : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span className="font-bold">{String.fromCharCode(65 + idx)}.</span>
                  <div className="flex-1">
                    <p>{opt}</p>
                    {result && result.explanations[idx] && (
                      <p className="mt-1 text-[11px] opacity-80">
                        {result.explanations[idx]}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex items-center gap-3">
          {!result ? (
            <button
              type="button"
              disabled={selectedIdx === null || submitting}
              onClick={() => void handleSubmit()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? 'Submitting...' : 'Submit Answer'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setSelectedIdx(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Try Again
            </button>
          )}
        </div>

        {result && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-bold text-slate-800">
            {result.passed ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <span>Passed! Mastery progress updated.</span>
              </>
            ) : (
              <>
                <XCircle className="h-5 w-5 text-rose-600" />
                <span>Scheduled for 3-day spaced-repetition review.</span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

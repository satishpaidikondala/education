'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import { DIAGNOSTIC_QUESTIONS } from '@/lib/diagnostic/questions';

interface Step2DiagnosticQuizProps {
  answers: Record<string, number | null>;
  remainingSeconds: number;
  submitting: boolean;
  error: string | null;
  onAnswer: (questionId: string, selectedIndex: number | null) => void;
  onTickSecond: () => void;
  onBack: () => void;
  onSubmit: () => void;
}

export function Step2DiagnosticQuiz({
  answers,
  remainingSeconds,
  submitting,
  error,
  onAnswer,
  onTickSecond,
  onBack,
  onSubmit,
}: Step2DiagnosticQuizProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const autoSubmittedRef = useRef(false);

  useEffect(() => {
    if (submitting) return;
    const timer = setInterval(() => {
      onTickSecond();
    }, 1000);
    return () => clearInterval(timer);
  }, [submitting, onTickSecond]);

  useEffect(() => {
    if (remainingSeconds <= 0 && !submitting && !autoSubmittedRef.current) {
      autoSubmittedRef.current = true;
      onSubmit();
    }
  }, [remainingSeconds, submitting, onSubmit]);

  const question = DIAGNOSTIC_QUESTIONS[currentIndex];
  const selected = answers[question.id];
  const answeredCount = DIAGNOSTIC_QUESTIONS.filter((q) => answers[q.id] !== undefined).length;

  const mins = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
  const secs = String(remainingSeconds % 60).padStart(2, '0');

  return (
    <div className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
            {question.categoryLabel}
          </span>
          <h2 className="mt-1.5 text-base font-bold text-slate-900">
            Question {currentIndex + 1} of {DIAGNOSTIC_QUESTIONS.length}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {answeredCount}/{DIAGNOSTIC_QUESTIONS.length} answered
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-xs font-bold tabular-nums ${
              remainingSeconds <= 120
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-slate-200 bg-slate-50 text-slate-700'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            {mins}:{secs}
          </span>
        </div>
      </div>

      {/* 1-12 Question Navigator Strip */}
      <div className="flex flex-wrap gap-1.5">
        {DIAGNOSTIC_QUESTIONS.map((q, idx) => {
          const isCurrent = idx === currentIndex;
          const isAnswered = answers[q.id] !== undefined;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-bold tabular-nums transition ${
                isCurrent
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : isAnswered
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Question Prompt & Optional Code Snippet */}
      <div className="space-y-3">
        <p className="text-sm font-semibold leading-relaxed text-slate-900">{question.prompt}</p>
        {question.codeSnippet && (
          <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
            <code>{question.codeSnippet}</code>
          </pre>
        )}
      </div>

      {/* Answer Choices */}
      <div className="space-y-2">
        {question.options.map((opt, idx) => {
          const isPicked = selected === idx;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onAnswer(question.id, idx)}
              className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-medium transition ${
                isPicked
                  ? 'border-blue-600 bg-blue-50/70 text-blue-900 ring-1 ring-blue-600'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>
                <span className="mr-2 font-mono font-bold text-slate-400">
                  {String.fromCharCode(65 + idx)}.
                </span>
                {opt}
              </span>
              {isPicked && <CheckCircle2 className="h-4 w-4 text-blue-600" />}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onAnswer(question.id, -1)}
          className={`flex w-full items-center justify-between rounded-xl border border-dashed px-4 py-2.5 text-left text-xs font-medium transition ${
            selected === -1
              ? 'border-amber-500 bg-amber-50 text-amber-900'
              : 'border-slate-300 bg-slate-50/60 text-slate-500 hover:bg-slate-100'
          }`}
        >
          <span>I don&apos;t know this yet (skip for foundational reinforcement)</span>
          {selected === -1 && <CheckCircle2 className="h-4 w-4 text-amber-600" />}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={onBack}
          disabled={submitting}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Profile
        </button>

        <div className="flex items-center gap-2">
          {currentIndex < DIAGNOSTIC_QUESTIONS.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentIndex((i) => Math.min(DIAGNOSTIC_QUESTIONS.length - 1, i + 1))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Next Question
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : null}

          <button
            type="button"
            disabled={submitting}
            onClick={onSubmit}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {submitting ? 'Calculating Plan...' : 'Finish & Generate Study Plan'}
          </button>
        </div>
      </div>
    </div>
  );
}

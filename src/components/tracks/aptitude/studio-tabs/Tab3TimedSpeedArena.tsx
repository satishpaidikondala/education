'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Calculator,
  CheckCircle2,
  Clock,
  Lock,
  PenTool,
  RotateCcw,
  Send,
  Unlock,
  XCircle,
  Zap,
} from 'lucide-react';
import { evaluateInfosysEssay } from '@/lib/aptitude/company-blueprints';
import type { PerformanceQuadrant } from '@/lib/aptitude/quadrant-classifier';
import type { AptitudeQuestion, UserAptitudeProgress } from '@/modules/aptitude/types';
import { BasicCalculatorWidget } from '../tools/BasicCalculatorWidget';
import { DiChartBlock } from '../tools/DiChartBlock';
import { DigitalScribblePad } from '../tools/DigitalScribblePad';

interface AttemptFeedback {
  isCorrect: boolean;
  quadrant: PerformanceQuadrant;
  nextRevisionDue: string | null;
  dashboardAction: string;
  correctAnswer: string;
  shortcutMethodMd: string;
  essayFeedback?: string;
}

interface Tab3TimedSpeedArenaProps {
  question: AptitudeQuestion;
  progress?: UserAptitudeProgress;
  onAttemptSubmitted: (updated: UserAptitudeProgress) => void;
  onTogglePass2: (nextFlag: boolean) => Promise<void>;
}

const QUADRANT_META: Record<
  PerformanceQuadrant,
  { label: string; badgeClass: string; desc: string }
> = {
  fast_accurate: {
    label: 'Fast & Accurate',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    desc: 'Graduated to Mastered — cleared inside target pace.',
  },
  slow_accurate: {
    label: 'Slow & Accurate',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    desc: 'Correct, but exceeded target seconds. Scheduled for 3d/7d/14d shortcut review.',
  },
  silly_mistake: {
    label: 'Silly Mistake (<25s)',
    badgeClass: 'bg-orange-100 text-orange-800 border-orange-200',
    desc: 'Submitted under 25s without verifying units/signs. Queued for tomorrow (+1d).',
  },
  concept_gap: {
    label: 'Concept Gap',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
    desc: 'Needs pattern review. Added to 3d/7d/14d spaced-repetition queue.',
  },
};

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function Tab3TimedSpeedArena({
  question,
  progress,
  onAttemptSubmitted,
  onTogglePass2,
}: Tab3TimedSpeedArenaProps) {
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(true);
  const [userResponse, setUserResponse] = useState('');
  const [lockMode, setLockMode] = useState(false);
  const [answerLocked, setAnswerLocked] = useState(false);
  const [showCalc, setShowCalc] = useState(false);
  const [showPad, setShowPad] = useState(false);
  const [usedCalc, setUsedCalc] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<AttemptFeedback | null>(null);

  useEffect(() => {
    setElapsedSec(0);
    setTimerRunning(true);
    setUserResponse('');
    setAnswerLocked(false);
    setUsedCalc(false);
    setError(null);
    setFeedback(null);
  }, [question.id]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const amberThreshold = Math.round(question.target_time_sec * 0.75);
  const timerTone =
    elapsedSec > question.target_time_sec
      ? 'border-rose-300 bg-rose-50 text-rose-700'
      : elapsedSec >= amberThreshold
        ? 'border-amber-300 bg-amber-50 text-amber-800'
        : 'border-slate-200 bg-slate-50 text-slate-800';

  const essayStats = useMemo(
    () => (question.question_format === 'essay' ? evaluateInfosysEssay(userResponse) : null),
    [question.question_format, userResponse]
  );

  const handleSelectOption = (idxStr: string) => {
    if (lockMode && answerLocked) return;
    setUserResponse(idxStr);
    if (lockMode) setAnswerLocked(true);
  };

  const handleSubmit = async () => {
    if (!userResponse.trim()) {
      setError('Select an option or enter a response first.');
      return;
    }
    setSubmitting(true);
    setTimerRunning(false);
    setError(null);

    try {
      const res = await fetch('/api/aptitude/attempt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: question.id,
          userResponse: userResponse.trim(),
          timeTakenSec: elapsedSec,
          passNumber: progress?.marked_for_pass2 ? 2 : 1,
          usedCalculator: usedCalc,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? 'Failed to grade attempt');
      }
      setFeedback({
        isCorrect: data.isCorrect,
        quadrant: data.quadrant,
        nextRevisionDue: data.nextRevisionDue,
        dashboardAction: data.dashboardAction,
        correctAnswer: data.correctAnswer,
        shortcutMethodMd: data.shortcutMethodMd,
        essayFeedback: data.essayFeedback,
      });
      if (data.progress) {
        onAttemptSubmitted(data.progress as UserAptitudeProgress);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission error');
      setTimerRunning(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetDrill = () => {
    setElapsedSec(0);
    setTimerRunning(true);
    setUserResponse('');
    setAnswerLocked(false);
    setFeedback(null);
    setError(null);
  };

  const isPass2 = Boolean(progress?.marked_for_pass2);

  return (
    <div className="relative mx-auto max-w-5xl space-y-5 p-6">
      {/* Stopwatch + Utility Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-bold tabular-nums ${timerTone}`}
          >
            <Clock className="h-4 w-4" />
            <span>{formatClock(elapsedSec)}</span>
            <span className="text-[11px] font-semibold opacity-75">
              / {question.target_time_sec}s target
            </span>
          </div>

          <button
            type="button"
            onClick={() => void onTogglePass2(!isPass2)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              isPass2
                ? 'border-amber-300 bg-amber-50 text-amber-800'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            {isPass2 ? 'Marked for Pass-2' : 'Mark for Pass-2'}
          </button>

          {question.options && (
            <button
              type="button"
              onClick={() => setLockMode((v) => !v)}
              title="Non-revisitable option lock simulating TCS NQT strict lock"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                lockMode
                  ? 'border-blue-300 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {lockMode ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
              Lock Mode: {lockMode ? 'ON' : 'OFF'}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCalc((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              showCalc
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Calculator className="h-3.5 w-3.5" />
            Calculator
          </button>

          <button
            type="button"
            onClick={() => setShowPad((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              showPad
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" />
            Scribble Pad
          </button>
        </div>
      </div>

      {/* Main Question + Input Arena */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className={showCalc ? 'space-y-4 lg:col-span-8' : 'space-y-4 lg:col-span-12'}>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                {question.topic}
              </span>
              <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold uppercase text-blue-700">
                {question.question_format === 'fub'
                  ? 'FUB Numeric'
                  : question.question_format === 'di_set'
                    ? 'DI Set'
                    : question.question_format === 'essay'
                      ? 'Essay Lab'
                      : 'MCQ'}
              </span>
            </div>

            <pre className="mt-3 whitespace-pre-wrap font-sans text-[15px] leading-relaxed text-slate-900">
              {question.question_text}
            </pre>

            {question.di_passage_or_chart && (
              <div className="mt-4">
                <DiChartBlock config={question.di_passage_or_chart} />
              </div>
            )}

            {/* Answer Controls */}
            <div className="mt-5">
              {question.options ? (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {question.options.map((opt, idx) => {
                    const idxStr = String(idx);
                    const selected = userResponse === idxStr;
                    const isCorrectOption = feedback && question.correct_answer === idxStr;
                    const isWrongSelected = feedback && selected && !feedback.isCorrect;

                    return (
                      <button
                        key={idxStr}
                        type="button"
                        disabled={Boolean(feedback) || (lockMode && answerLocked && !selected)}
                        onClick={() => handleSelectOption(idxStr)}
                        className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${
                          isCorrectOption
                            ? 'border-emerald-400 bg-emerald-50 font-semibold text-emerald-900'
                            : isWrongSelected
                              ? 'border-rose-400 bg-rose-50 text-rose-900'
                              : selected
                                ? 'border-blue-600 bg-blue-50 font-semibold text-blue-900'
                                : 'border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                            selected
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="flex-1">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              ) : question.question_format === 'essay' ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>Write 250-350 words across at least 3 paragraphs</span>
                    <span
                      className={`tabular-nums ${
                        essayStats?.passed
                          ? 'text-emerald-700'
                          : (essayStats?.wordCount ?? 0) > 350
                            ? 'text-rose-600'
                            : 'text-amber-700'
                      }`}
                    >
                      {essayStats?.wordCount ?? 0} words • {essayStats?.paragraphCount ?? 0} paragraphs
                    </span>
                  </div>
                  <textarea
                    rows={10}
                    value={userResponse}
                    disabled={Boolean(feedback)}
                    onChange={(e) => setUserResponse(e.target.value)}
                    placeholder="Start Paragraph 1 (Thesis)..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>
              ) : (
                <div className="max-w-sm space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
                    Fill-Up-the-Box Numeric Value
                  </label>
                  <input
                    type="text"
                    value={userResponse}
                    disabled={Boolean(feedback)}
                    onChange={(e) => setUserResponse(e.target.value)}
                    placeholder="e.g. 25.6 or 3/5"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 font-mono text-base font-bold text-slate-900 outline-none focus:border-blue-600 focus:bg-white"
                  />
                  <p className="text-[11px] text-slate-500">
                    Decimals, simple fractions (like 3/5), or whole numbers accepted (+-{question.numeric_tolerance} tolerance).
                  </p>
                </div>
              )}
            </div>

            {error && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {!feedback ? (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleSubmit()}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submitting ? 'Grading...' : 'Submit Answer'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleResetDrill}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Re-Attempt Drill
                </button>
              )}
            </div>
          </div>

          {/* 4-Quadrant Telemetry Feedback Banner */}
          {feedback && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {feedback.isCorrect ? (
                    <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                  ) : (
                    <XCircle className="h-6 w-6 text-rose-600" />
                  )}
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      {feedback.isCorrect ? 'Correct Answer!' : 'Incorrect Response'}
                      {!feedback.isCorrect && question.options && (
                        <span className="ml-2 text-xs font-semibold text-emerald-700">
                          (Correct: Option {String.fromCharCode(65 + Number(feedback.correctAnswer))})
                        </span>
                      )}
                      {!feedback.isCorrect && !question.options && question.question_format !== 'essay' && (
                        <span className="ml-2 font-mono text-xs font-semibold text-emerald-700">
                          (Correct Value: {feedback.correctAnswer})
                        </span>
                      )}
                    </h4>
                    <p className="text-xs text-slate-600">
                      {feedback.essayFeedback || QUADRANT_META[feedback.quadrant].desc}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${QUADRANT_META[feedback.quadrant].badgeClass}`}
                  >
                    {QUADRANT_META[feedback.quadrant].label}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    {feedback.dashboardAction}
                  </span>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-700">
                  <Zap className="h-3.5 w-3.5" />
                  30-Second Placement Shortcut
                </div>
                <pre className="mt-1.5 whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-800">
                  {feedback.shortcutMethodMd}
                </pre>
              </div>
            </div>
          )}

          {showPad && <DigitalScribblePad onClose={() => setShowPad(false)} />}
        </div>

        {showCalc && (
          <div className="lg:col-span-4">
            <BasicCalculatorWidget
              onClose={() => setShowCalc(false)}
              onUse={() => setUsedCalc(true)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

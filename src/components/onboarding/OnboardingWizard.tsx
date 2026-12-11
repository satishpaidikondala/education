'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Step1AcademicProfile,
  type Step1Data,
} from './Step1AcademicProfile';
import { Step2DiagnosticQuiz } from './Step2DiagnosticQuiz';
import {
  Step3PlanSummary,
  type OnboardingCompletionResult,
} from './Step3PlanSummary';

const DRAFT_STORAGE_KEY = 'onboarding_wizard_draft_v1';
const INITIAL_TIMER_SECONDS = 15 * 60;

const DEFAULT_STEP1: Step1Data = {
  college_name: '',
  graduation_year: 2027,
  skill_level: 'beginner',
  target_role: 'SDE-1 (Product / Core)',
  weekly_study_hours: 15,
};

interface DraftState {
  step: 1 | 2;
  step1: Step1Data;
  answers: Record<string, number | null>;
  remainingSeconds: number;
}

export function OnboardingWizard() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [step1, setStep1] = useState<Step1Data>(DEFAULT_STEP1);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [remainingSeconds, setRemainingSeconds] = useState(INITIAL_TIMER_SECONDS);
  const [hydrated, setHydrated] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<OnboardingCompletionResult | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DraftState>;
        if (parsed.step1) setStep1(parsed.step1);
        if (parsed.answers) setAnswers(parsed.answers);
        if (typeof parsed.remainingSeconds === 'number' && parsed.remainingSeconds > 0) {
          setRemainingSeconds(parsed.remainingSeconds);
        }
        if (parsed.step === 2) setStep(2);
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated || step === 3) return;
    try {
      const draft: DraftState = {
        step: step === 2 ? 2 : 1,
        step1,
        answers,
        remainingSeconds,
      };
      sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore storage errors
    }
  }, [hydrated, step, step1, answers, remainingSeconds]);

  const handleTickSecond = useCallback(() => {
    setRemainingSeconds((prev) => Math.max(0, prev - 1));
  }, []);

  const handleContinueFromStep1 = () => {
    const trimmed = step1.college_name.trim();
    if (trimmed.length < 3) {
      setError('Please enter your college or university name (at least 3 characters).');
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleSubmitOnboarding = useCallback(async () => {
    if (submitting) return;
    setError(null);
    setSubmitting(true);

    try {
      const formattedAnswers = Object.entries(answers).map(([question_id, selected_index]) => ({
        question_id,
        selected_index,
      }));

      const res = await fetch('/api/onboarding/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...step1,
          college_name: step1.college_name.trim(),
          answers: formattedAnswers,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to complete onboarding.');
        setSubmitting(false);
        return;
      }

      try {
        sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }

      setResult(data as OnboardingCompletionResult);
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error submitting onboarding.');
    } finally {
      setSubmitting(false);
    }
  }, [answers, step1, submitting]);

  const stepsMeta = [
    { id: 1, label: '1. Profile' },
    { id: 2, label: '2. Baseline Check' },
    { id: 3, label: '3. Study Plan' },
  ] as const;

  return (
    <div className="space-y-6">
      {/* 3-Step Progress Bar */}
      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200/90 bg-white p-2 shadow-2xs">
        {stepsMeta.map((item) => {
          const active = step === item.id;
          const completed = step > item.id;
          return (
            <div
              key={item.id}
              className={`rounded-xl px-3 py-2 text-center text-xs font-semibold transition ${
                active
                  ? 'bg-blue-600 text-white'
                  : completed
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-slate-400'
              }`}
            >
              {item.label}
            </div>
          );
        })}
      </div>

      {step === 1 && (
        <Step1AcademicProfile
          value={step1}
          onChange={setStep1}
          onNext={handleContinueFromStep1}
          error={error}
        />
      )}

      {step === 2 && (
        <Step2DiagnosticQuiz
          answers={answers}
          remainingSeconds={remainingSeconds}
          submitting={submitting}
          error={error}
          onAnswer={(qId, idx) => setAnswers((prev) => ({ ...prev, [qId]: idx }))}
          onTickSecond={handleTickSecond}
          onBack={() => {
            setError(null);
            setStep(1);
          }}
          onSubmit={handleSubmitOnboarding}
        />
      )}

      {step === 3 && result && <Step3PlanSummary result={result} />}
    </div>
  );
}

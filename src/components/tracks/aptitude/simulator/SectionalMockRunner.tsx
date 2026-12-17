'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Calculator,
  ChevronRight,
  Clock,
  Lock,
  PenTool,
  Play,
  ShieldAlert,
  Trophy,
} from 'lucide-react';
import {
  COMPANY_MOCK_BLUEPRINTS,
  evaluateInfosysEssay,
  type CompanyMockSlug,
  type MockSectionBlueprint,
} from '@/lib/aptitude/company-blueprints';
import type { DiChartConfig } from '@/modules/aptitude/types';
import { BasicCalculatorWidget } from '../tools/BasicCalculatorWidget';
import { DiChartBlock } from '../tools/DiChartBlock';
import { DigitalScribblePad } from '../tools/DigitalScribblePad';
import { MockScorecardReport, type MockScorecardData } from './MockScorecardReport';

interface MockQuestionPayload {
  id: string;
  question_code: string;
  week_number: number;
  category: string;
  topic: string;
  difficulty: string;
  question_format: 'mcq' | 'fub' | 'di_set' | 'essay';
  target_time_sec: number;
  di_passage_or_chart: DiChartConfig | null;
  question_text: string;
  options: string[] | null;
  company_tags: string[];
}

interface StartedSectionPayload {
  section: MockSectionBlueprint;
  questions: MockQuestionPayload[];
}

interface MockResponseState {
  userResponse: string;
  timeTakenSec: number;
  passNumber: 1 | 2;
  usedCalculator: boolean;
  markedPass2: boolean;
  locked: boolean;
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function SectionalMockRunner({
  companySlug,
}: {
  companySlug: CompanyMockSlug;
}) {
  const blueprint = COMPANY_MOCK_BLUEPRINTS[companySlug];
  const [phase, setPhase] = useState<'briefing' | 'running' | 'scorecard'>('briefing');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sections, setSections] = useState<StartedSectionPayload[]>([]);
  const [activeSecIdx, setActiveSecIdx] = useState(0);
  const [activeQIdx, setActiveQIdx] = useState(0);
  const [secRemaining, setSecRemaining] = useState(0);
  const [responses, setResponses] = useState<Record<string, MockResponseState>>({});
  const [showCalc, setShowCalc] = useState(false);
  const [showPad, setShowPad] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<MockScorecardData | null>(null);

  const submittingRef = useRef(false);

  const currentSection = sections[activeSecIdx] ?? null;
  const currentQuestion = currentSection?.questions[activeQIdx] ?? null;

  const startMock = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/aptitude/simulator/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companySlug }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to start mock session');

      const loadedSections = data.sections as StartedSectionPayload[];
      const initMap: Record<string, MockResponseState> = {};
      for (const s of loadedSections) {
        for (const q of s.questions) {
          initMap[q.id] = {
            userResponse: '',
            timeTakenSec: 0,
            passNumber: 1,
            usedCalculator: false,
            markedPass2: false,
            locked: false,
          };
        }
      }

      setSessionId(data.sessionId);
      setSections(loadedSections);
      setResponses(initMap);
      setActiveSecIdx(0);
      setActiveQIdx(0);
      setSecRemaining(loadedSections[0]?.section.durationSec ?? 1500);
      setShowCalc(false);
      setShowPad(false);
      setPhase('running');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start simulator');
    } finally {
      setLoading(false);
    }
  };

  const submitFullMock = useCallback(async () => {
    if (!sessionId || submittingRef.current) return;
    submittingRef.current = true;
    setLoading(true);
    setError(null);
    try {
      const payloadResponses = sections.flatMap((sec) =>
        sec.questions.map((q) => {
          const r = responses[q.id];
          return {
            sectionId: sec.section.sectionId,
            questionId: q.id,
            userResponse: r?.userResponse ?? '',
            timeTakenSec: r?.timeTakenSec ?? 0,
            passNumber: r?.passNumber ?? 1,
            usedCalculator: r?.usedCalculator ?? false,
          };
        })
      );

      const res = await fetch('/api/aptitude/simulator/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          companySlug,
          responses: payloadResponses,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to submit mock');
      setReport(data as MockScorecardData);
      setPhase('scorecard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submit error');
    } finally {
      setLoading(false);
      submittingRef.current = false;
    }
  }, [companySlug, responses, sections, sessionId]);

  const advanceSectionOrFinish = useCallback(() => {
    setShowCalc(false);
    if (activeSecIdx + 1 < sections.length) {
      const nextIdx = activeSecIdx + 1;
      setActiveSecIdx(nextIdx);
      setActiveQIdx(0);
      setSecRemaining(sections[nextIdx]?.section.durationSec ?? 1500);
    } else {
      void submitFullMock();
    }
  }, [activeSecIdx, sections, submitFullMock]);

  // Strict countdown + per-question elapsed time tracker
  useEffect(() => {
    if (phase !== 'running' || !currentQuestion) return;
    const id = window.setInterval(() => {
      setSecRemaining((prev) => {
        if (prev <= 1) {
          advanceSectionOrFinish();
          return 0;
        }
        return prev - 1;
      });
      setResponses((prev) => {
        const cur = prev[currentQuestion.id];
        if (!cur) return prev;
        return {
          ...prev,
          [currentQuestion.id]: { ...cur, timeTakenSec: cur.timeTakenSec + 1 },
        };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [advanceSectionOrFinish, currentQuestion, phase]);

  const updateCurrentResponse = (patch: Partial<MockResponseState>) => {
    if (!currentQuestion) return;
    setResponses((prev) => {
      const cur = prev[currentQuestion.id];
      if (!cur || cur.locked) return prev;
      return {
        ...prev,
        [currentQuestion.id]: { ...cur, ...patch },
      };
    });
  };

  const handleNextQuestion = () => {
    if (!currentSection || !currentQuestion) return;
    if (currentSection.section.nonRevisitable) {
      setResponses((prev) => ({
        ...prev,
        [currentQuestion.id]: {
          ...prev[currentQuestion.id]!,
          locked: true,
        },
      }));
    }
    if (activeQIdx + 1 < currentSection.questions.length) {
      setActiveQIdx((idx) => idx + 1);
    } else {
      advanceSectionOrFinish();
    }
  };

  const essayStats = useMemo(() => {
    if (!currentQuestion || currentQuestion.question_format !== 'essay') return null;
    return evaluateInfosysEssay(responses[currentQuestion.id]?.userResponse ?? '');
  }, [currentQuestion, responses]);

  if (phase === 'scorecard' && report) {
    return (
      <MockScorecardReport
        report={report}
        onRetake={() => {
          setReport(null);
          setPhase('briefing');
        }}
      />
    );
  }

  if (phase === 'briefing') {
    return (
      <div className="mx-auto max-w-5xl space-y-5 px-5 py-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/tracks/aptitude"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Aptitude Lab
          </Link>

          <div className="flex flex-wrap gap-1.5">
            {(['tcs-nqt', 'infosys-se-dse', 'accenture', 'cognizant-genc', 'wipro-nlth'] as CompanyMockSlug[]).map((slug) => (
              <Link
                key={slug}
                href={`/tracks/aptitude/simulator/${slug}`}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  slug === companySlug
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {COMPANY_MOCK_BLUEPRINTS[slug].companyName}
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                Sectional-Locked Company Mock Simulator
              </span>
              <h1 className="mt-2 text-2xl font-bold text-slate-900">
                {blueprint.examTitle}
              </h1>
              <p className="mt-1 text-xs text-slate-500">{blueprint.subtitle}</p>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => void startMock()}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 disabled:opacity-50"
            >
              <Play className="h-4 w-4" />
              {loading ? 'Starting Mock...' : `Start ${blueprint.companyName} Mock`}
            </button>
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
              <AlertTriangle className="h-4 w-4" />
              {error}
            </div>
          )}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {blueprint.sections.map((sec) => (
              <div
                key={sec.sectionId}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-blue-700">
                    {sec.partLabel}
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-slate-700 tabular-nums">
                    {Math.round(sec.durationSec / 60)}m • {sec.questionCount} Qs
                  </span>
                </div>
                <h3 className="mt-1 text-sm font-bold text-slate-900">{sec.label}</h3>
                <p className="mt-1 text-xs text-slate-600">{sec.instructions}</p>
                <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-semibold text-slate-500">
                  <span>{sec.nonRevisitable ? 'Non-revisitable lock' : 'Free navigation'}</span>
                  <span>•</span>
                  <span>{sec.calculatorEnabled ? 'Calculator enabled' : 'No calculator'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Running phase
  if (!currentSection || !currentQuestion) return null;
  const curState = responses[currentQuestion.id];

  return (
    <div className="fixed inset-0 z-50 flex h-screen w-screen flex-col bg-[#F8FAFC] text-slate-900">
      {/* Exam Top Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5">
        <div className="flex items-center gap-3 overflow-hidden">
          <Trophy className="h-4.5 w-4.5 shrink-0 text-blue-600" />
          <div className="truncate">
            <span className="text-xs font-bold text-slate-900">
              {blueprint.companyName} — {currentSection.section.label}
            </span>
            <span className="ml-2 text-[11px] font-semibold text-slate-500">
              Section {activeSecIdx + 1}/{sections.length} • Q{activeQIdx + 1}/
              {currentSection.questions.length}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 sm:inline-flex">
            <Lock className="h-3 w-3" />
            Formula Sheet Locked
          </span>

          <div
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm font-bold tabular-nums ${
              secRemaining <= 120
                ? 'border-rose-300 bg-rose-50 text-rose-700'
                : 'border-slate-200 bg-slate-50 text-slate-900'
            }`}
          >
            <Clock className="h-4 w-4" />
            {formatTimer(secRemaining)}
          </div>

          {currentSection.section.calculatorEnabled && (
            <button
              type="button"
              onClick={() => setShowCalc((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                showCalc
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <Calculator className="h-3.5 w-3.5" />
              Calc
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowPad((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
              showPad
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" />
            Scratchpad
          </button>

          <button
            type="button"
            onClick={() => advanceSectionOrFinish()}
            disabled={loading}
            className="rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {activeSecIdx + 1 === sections.length ? 'Finish & Grade Mock' : 'Submit Section'}
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Question Palette */}
        <aside className="shrink-0 border-b border-slate-200 bg-white p-4 lg:w-64 lg:border-r lg:border-b-0">
          <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            {currentSection.section.partLabel}
          </div>
          <p className="mt-1 text-xs text-slate-600">{currentSection.section.instructions}</p>

          <div className="mt-4 grid grid-cols-5 gap-2">
            {currentSection.questions.map((q, idx) => {
              const st = responses[q.id];
              const isCurrent = idx === activeQIdx;
              const isLocked = Boolean(st?.locked);
              const answered = Boolean(st?.userResponse.trim());
              const canJump =
                !currentSection.section.nonRevisitable || (!isLocked && idx >= activeQIdx);

              return (
                <button
                  key={q.id}
                  type="button"
                  disabled={!canJump}
                  onClick={() => setActiveQIdx(idx)}
                  className={`flex h-9 items-center justify-center rounded-lg border text-xs font-bold tabular-nums transition ${
                    isCurrent
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : isLocked
                        ? 'border-slate-200 bg-slate-100 text-slate-400'
                        : st?.markedPass2
                          ? 'border-amber-300 bg-amber-50 text-amber-800'
                          : answered
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {isLocked ? <Lock className="h-3 w-3" /> : idx + 1}
                </button>
              );
            })}
          </div>

          {!currentSection.section.calculatorEnabled && (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
              Calculator is disabled on this section per company exam policy.
            </div>
          )}
        </aside>

        {/* Active Question Panel */}
        <main className="min-h-0 flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-4xl space-y-5">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            <div className="grid gap-5 lg:grid-cols-12">
              <div className={showCalc ? 'space-y-4 lg:col-span-8' : 'space-y-4 lg:col-span-12'}>
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                      {currentQuestion.topic}
                    </span>

                    {!currentSection.section.nonRevisitable && (
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrentResponse({
                            markedPass2: !curState?.markedPass2,
                            passNumber: !curState?.markedPass2 ? 2 : 1,
                          })
                        }
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                          curState?.markedPass2
                            ? 'border-amber-300 bg-amber-50 text-amber-800'
                            : 'border-slate-200 bg-white text-slate-600'
                        }`}
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                        {curState?.markedPass2 ? 'Pass-2 Marked' : 'Mark Pass-2'}
                      </button>
                    )}
                  </div>

                  <pre className="mt-4 whitespace-pre-wrap font-sans text-[15px] leading-relaxed text-slate-900">
                    {currentQuestion.question_text}
                  </pre>

                  {currentQuestion.di_passage_or_chart && (
                    <div className="mt-4">
                      <DiChartBlock config={currentQuestion.di_passage_or_chart} />
                    </div>
                  )}

                  <div className="mt-5">
                    {currentQuestion.options ? (
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {currentQuestion.options.map((opt, idx) => {
                          const idxStr = String(idx);
                          const selected = curState?.userResponse === idxStr;
                          return (
                            <button
                              key={idxStr}
                              type="button"
                              onClick={() => updateCurrentResponse({ userResponse: idxStr })}
                              className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${
                                selected
                                  ? 'border-blue-600 bg-blue-50 font-semibold text-blue-900'
                                  : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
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
                    ) : currentQuestion.question_format === 'essay' ? (
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-semibold text-slate-600">
                          <span>Target: 250-350 words across 3+ paragraphs</span>
                          <span
                            className={`tabular-nums ${
                              essayStats?.passed ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {essayStats?.wordCount ?? 0} words • {essayStats?.paragraphCount ?? 0}{' '}
                            paragraphs
                          </span>
                        </div>
                        <textarea
                          rows={10}
                          value={curState?.userResponse ?? ''}
                          onChange={(e) => updateCurrentResponse({ userResponse: e.target.value })}
                          placeholder="Write your structured essay..."
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
                        />
                      </div>
                    ) : (
                      <div className="max-w-sm">
                        <label className="mb-1 block text-xs font-bold text-slate-600">
                          Fill-Up-the-Box Numeric Response
                        </label>
                        <input
                          type="text"
                          value={curState?.userResponse ?? ''}
                          onChange={(e) => updateCurrentResponse({ userResponse: e.target.value })}
                          placeholder="Enter numeric value (e.g. 25.6)"
                          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 font-mono text-base font-bold text-slate-900 outline-none focus:border-blue-600 focus:bg-white"
                        />
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex items-center justify-end">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleNextQuestion}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      {activeQIdx + 1 === currentSection.questions.length
                        ? activeSecIdx + 1 === sections.length
                          ? 'Finish & Submit Mock'
                          : 'Lock Section & Continue'
                        : currentSection.section.nonRevisitable
                          ? 'Save, Lock & Next'
                          : 'Save & Next'}
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {showPad && <DigitalScribblePad onClose={() => setShowPad(false)} />}
              </div>

              {showCalc && currentSection.section.calculatorEnabled && (
                <div className="lg:col-span-4">
                  <BasicCalculatorWidget
                    onClose={() => setShowCalc(false)}
                    onUse={() => updateCurrentResponse({ usedCalculator: true })}
                  />
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

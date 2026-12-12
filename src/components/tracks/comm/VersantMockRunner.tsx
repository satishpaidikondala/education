'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock,
  Lock,
  Mic,
  RotateCcw,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import {
  VERSANT_SECTION_CONFIGS,
  type VersantCompositeReport,
} from '@/lib/comm/versant-engine';
import type { VersantMockSet } from '@/modules/comm/types';

type VersantState =
  | 'MIC_CHECK'
  | 'SECTION_INTRO'
  | 'RESPONSE_WINDOW'
  | 'SUBMITTING'
  | 'FINAL_GSE_REPORT';

export function VersantMockRunner({ mockSet }: { mockSet: VersantMockSet }) {
  const recorder = useAudioRecorder();
  const [state, setState] = useState<VersantState>('MIC_CHECK');
  const [itemIdx, setItemIdx] = useState(0);
  const [remainingSec, setRemainingSec] = useState(20);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [submissions, setSubmissions] = useState<
    Array<{
      partId: VersantMockSet['items'][number]['partId'];
      promptText: string;
      referenceText?: string;
      studentResponse: string;
      durationSec: number;
    }>
  >([]);
  const [report, setReport] = useState<VersantCompositeReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const currentItem = mockSet.items[itemIdx];
  const currentConfig = currentItem
    ? VERSANT_SECTION_CONFIGS.find((c) => c.partId === currentItem.partId)
    : null;

  const speakAudioPrompt = (text?: string) => {
    if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  };

  const finishMockAndScore = useCallback(
    async (allSubmissions: typeof submissions) => {
      setState('SUBMITTING');
      setError(null);
      try {
        const res = await fetch('/api/v1/comm/mocks/versant/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mockId: mockSet.id,
            submissions: allSubmissions,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? 'Failed to score Versant mock.');
        setReport(data.report as VersantCompositeReport);
        setState('FINAL_GSE_REPORT');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Mock grading error.');
        setState('SECTION_INTRO');
      }
    },
    [mockSet.id]
  );

  const advanceToNextItem = useCallback(() => {
    if (!currentItem) return;
    if (recorder.recording) {
      recorder.stopRecording();
    }
    const nextList = [
      ...submissions,
      {
        partId: currentItem.partId,
        promptText: currentItem.promptText,
        referenceText: currentItem.referenceText,
        studentResponse: currentAnswer.trim() || currentItem.sampleAnswer,
        durationSec: Math.max(5, elapsedSec),
      },
    ];
    setSubmissions(nextList);
    setCurrentAnswer('');
    setElapsedSec(0);

    if (itemIdx + 1 < mockSet.items.length) {
      setItemIdx(itemIdx + 1);
      setState('SECTION_INTRO');
    } else {
      void finishMockAndScore(nextList);
    }
  }, [
    currentAnswer,
    currentItem,
    elapsedSec,
    finishMockAndScore,
    itemIdx,
    mockSet.items.length,
    recorder,
    submissions,
  ]);

  // Strict auto-advancing response countdown
  useEffect(() => {
    if (state !== 'RESPONSE_WINDOW') return;
    if (remainingSec <= 0) {
      advanceToNextItem();
      return;
    }
    const id = window.setTimeout(() => {
      setRemainingSec((r) => r - 1);
      setElapsedSec((e) => e + 1);
    }, 1000);
    return () => window.clearTimeout(id);
  }, [advanceToNextItem, remainingSec, state]);

  const startActiveItem = () => {
    if (!currentItem || !currentConfig) return;
    setRemainingSec(currentConfig.responseTimeoutSec);
    setElapsedSec(0);
    setCurrentAnswer('');
    setState('RESPONSE_WINDOW');
    if (currentItem.partId !== 'part_f_writing') {
      void recorder.startRecording();
    }
    if (currentItem.spokenAudioText) {
      speakAudioPrompt(currentItem.spokenAudioText);
    }
  };

  if (state === 'FINAL_GSE_REPORT' && report) {
    return (
      <div className="mx-auto max-w-4xl space-y-5 px-5 py-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span
                className={`rounded-md px-2.5 py-0.5 text-xs font-bold ${
                  report.clearedCorporateCutoff
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {report.clearedCorporateCutoff
                  ? 'Cleared Corporate Cutoff (GSE >= 59 / B1+-B2)'
                  : 'Below Corporate Cutoff (Target GSE >= 59)'}
              </span>
              <h1 className="mt-2 text-2xl font-bold text-slate-900">
                Composite Score: CEFR {report.estimatedCefr} — Overall GSE {report.overallGse}/90
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                Part F Email Typing: {report.typingWpm} WPM ({report.typingAccuracyPct}% accuracy)
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setItemIdx(0);
                  setSubmissions([]);
                  setReport(null);
                  setState('MIC_CHECK');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Retake Mock
              </button>
              <Link
                href="/tracks/communication"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Track 03
              </Link>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-4">
            {[
              { label: 'Speaking GSE', val: report.speakingGse },
              { label: 'Listening GSE', val: report.listeningGse },
              { label: 'Reading GSE', val: report.readingGse },
              { label: 'Writing GSE', val: report.writingGse },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-[11px] font-semibold text-slate-500">{s.label}</p>
                <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums">{s.val}/90</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex h-screen w-screen flex-col bg-[#F8FAFC] text-slate-900">
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5">
        <div className="flex items-center gap-3">
          <Link
            href="/tracks/communication"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Exit Mock
          </Link>
          <span className="text-xs font-bold text-slate-900">{mockSet.title}</span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
            <Lock className="h-3 w-3" />
            0 Re-Records • Auto-Advancing
          </span>
          {state === 'RESPONSE_WINDOW' && (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3 py-1.5 text-sm font-bold text-rose-700 tabular-nums">
              <Clock className="h-4 w-4" />
              {remainingSec}s
            </span>
          )}
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-3xl space-y-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          {state === 'MIC_CHECK' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
              <Mic className="mx-auto h-9 w-9 text-blue-600" />
              <h1 className="mt-3 text-lg font-bold text-slate-900">{mockSet.title}</h1>
              <p className="mt-1 text-xs text-slate-500">{mockSet.subtitle}</p>
              <div className="mt-5 grid gap-2 text-left text-xs sm:grid-cols-2">
                {VERSANT_SECTION_CONFIGS.map((sec) => (
                  <div key={sec.partId} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="font-bold text-slate-900">{sec.label}</p>
                    <p className="mt-0.5 text-slate-600">{sec.instructions}</p>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setState('SECTION_INTRO')}
                className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <ShieldCheck className="h-4 w-4" />
                Begin Part A ({mockSet.items.length} Timed Tasks)
              </button>
            </div>
          )}

          {state === 'SECTION_INTRO' && currentItem && currentConfig && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
              <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                Task {itemIdx + 1} of {mockSet.items.length}
              </span>
              <h2 className="mt-3 text-lg font-bold text-slate-900">
                {currentConfig.label}
              </h2>
              <p className="mt-1 text-xs text-slate-600">{currentConfig.instructions}</p>
              <button
                type="button"
                onClick={startActiveItem}
                className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Start {currentConfig.responseTimeoutSec}s Response Window
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {state === 'RESPONSE_WINDOW' && currentItem && currentConfig && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-blue-700">
                  {currentItem.promptTitle}
                </span>
                {currentItem.spokenAudioText && (
                  <button
                    type="button"
                    onClick={() => speakAudioPrompt(currentItem.spokenAudioText)}
                    className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Replay Audio Cue
                  </button>
                )}
              </div>

              <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-medium text-slate-900">
                {currentItem.promptText}
              </p>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                  <span>
                    {currentItem.partId === 'part_f_writing'
                      ? 'Timed Email Response (>= 12 WPM)'
                      : 'Spoken Response / Demo Transcript'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentAnswer(currentItem.sampleAnswer)}
                    className="text-blue-600 hover:underline"
                  >
                    Fill Demo Answer
                  </button>
                </div>
                <textarea
                  rows={currentItem.partId === 'part_f_writing' ? 6 : 3}
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  placeholder="Speak aloud & confirm text response before auto-advance..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={advanceToNextItem}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {itemIdx + 1 === mockSet.items.length ? 'Submit Versant Mock' : 'Next Item'}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

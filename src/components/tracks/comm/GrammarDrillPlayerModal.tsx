'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Send,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import type { CommDrill, CommSrEntry } from '@/modules/comm/types';

interface DrillGradeResult {
  isCorrect: boolean;
  correctIndex: number;
  ruleTitle: string;
  ruleExplanationMd: string;
  optionExplanations: string[];
  audioTranscript: string | null;
  srEntry: CommSrEntry;
}

export function GrammarDrillPlayerModal({
  drill,
  onClose,
  onGraded,
}: {
  drill: CommDrill;
  onClose: () => void;
  onGraded: (drillId: string, isCorrect: boolean, srEntry: CommSrEntry) => void;
}) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<DrillGradeResult | null>(null);

  const playListeningAudio = () => {
    if (!drill.audio_transcript || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(
      drill.audio_transcript.replace(/^Audio Briefing:\s*/i, '')
    );
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  };

  const handleSubmit = async () => {
    if (selectedIdx === null) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/v1/comm/drills/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ drillId: drill.id, selectedIndex: selectedIdx }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to grade drill');
      setResult(data as DrillGradeResult);
      onGraded(drill.id, Boolean(data.isCorrect), data.srEntry as CommSrEntry);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                CEFR {drill.cefr_level}
              </span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase text-slate-600">
                {drill.skill_type}
              </span>
              <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                Rule: {drill.rule_tag}
              </span>
            </div>
            <h3 className="mt-2 text-base font-bold text-slate-900">{drill.rule_title}</h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drill modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {drill.audio_transcript && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5">
            <span className="text-xs font-semibold text-indigo-900">
              Listening Audio Clip (Transcript unlocks after submission)
            </span>
            <button
              type="button"
              onClick={playListeningAudio}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Play Audio Prompt
            </button>
          </div>
        )}

        <pre className="mt-4 whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-900">
          {drill.question_text}
        </pre>

        <div className="mt-4 space-y-2.5">
          {drill.options.map((opt, idx) => {
            const isSelected = selectedIdx === idx;
            const isCorrect = result && idx === result.correctIndex;
            const isWrong = result && isSelected && !result.isCorrect;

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
                    {result && result.optionExplanations[idx] && (
                      <p className="mt-1 text-[11px] opacity-80">
                        {result.optionExplanations[idx]}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          {!result ? (
            <button
              type="button"
              disabled={selectedIdx === null || submitting}
              onClick={() => void handleSubmit()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? 'Checking...' : 'Check Answer'}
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
              Practice Again
            </button>
          )}
        </div>

        {result && (
          <div className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2">
              {result.isCorrect ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              ) : (
                <XCircle className="h-5 w-5 text-rose-600" />
              )}
              <span className="text-xs font-bold text-slate-900">
                {result.isCorrect
                  ? result.srEntry.revision_stage === 0
                    ? 'Rule Mastered (2 consecutive accurate passes)!'
                    : 'Accurate! 1 more review in +7 days graduates this rule.'
                  : 'Rule scheduled in Spaced Repetition (+3 days).'}
              </span>
            </div>

            <p className="text-xs leading-relaxed text-slate-700">
              {result.ruleExplanationMd}
            </p>

            {result.audioTranscript && (
              <div className="rounded-xl border border-indigo-200 bg-white p-3 text-xs text-slate-700">
                <strong>Unlocked Audio Transcript:</strong> {result.audioTranscript}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, Play, Square, Volume2, XCircle } from 'lucide-react';
import type { CommPrompt } from '@/modules/comm/types';

export function Tab2ShadowingPlayer({ prompt }: { prompt: CommPrompt }) {
  const sentences = useMemo(
    () =>
      prompt.model_transcript
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean),
    [prompt.model_transcript]
  );
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number | null>(null);
  const [shadowedMap, setShadowedMap] = useState<Record<number, boolean>>({});

  const speakSentence = (text: string, idx: number | null) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.95;
    utter.onend = () => setActiveSentenceIdx(null);
    setActiveSentenceIdx(idx);
    window.speechSynthesis.speak(utter);
  };

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setActiveSentenceIdx(null);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5 p-6">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-rose-700">
            <XCircle className="h-4 w-4" />
            Weak / Rambling Response
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            {prompt.weak_transcript}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              Crisp Corporate Model (B2 / GSE 70+)
            </div>
            <button
              type="button"
              onClick={() =>
                activeSentenceIdx === -1
                  ? stopSpeech()
                  : speakSentence(prompt.model_transcript, -1)
              }
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
            >
              {activeSentenceIdx === -1 ? (
                <>
                  <Square className="h-3 w-3" /> Stop
                </>
              ) : (
                <>
                  <Volume2 className="h-3 w-3" /> Listen Full Model
                </>
              )}
            </button>
          </div>
          <p className="mt-3 text-sm font-medium leading-relaxed text-slate-900">
            {prompt.model_transcript}
          </p>
        </div>
      </div>

      {/* Sentence-by-Sentence Shadowing Player */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-3">
          <h3 className="text-sm font-bold text-slate-900">
            Sentence-by-Sentence Shadowing Player
          </h3>
          <p className="text-xs text-slate-500">
            Listen to each sentence, pause immediately, repeat aloud mimicking intonation, and mark completed.
          </p>
        </div>

        <div className="space-y-2.5">
          {sentences.map((sent, idx) => {
            const playing = activeSentenceIdx === idx;
            const done = Boolean(shadowedMap[idx]);
            return (
              <div
                key={idx}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-blue-100 text-xs font-bold text-blue-700">
                    {idx + 1}
                  </span>
                  <p className="text-sm text-slate-800">{sent}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => (playing ? stopSpeech() : speakSentence(sent, idx))}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      playing
                        ? 'bg-rose-600 text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {playing ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    {playing ? 'Stop' : 'Play'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setShadowedMap((prev) => ({ ...prev, [idx]: !done }))
                    }
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      done
                        ? 'bg-emerald-600 text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {done ? 'Shadowed' : 'Mark Done'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

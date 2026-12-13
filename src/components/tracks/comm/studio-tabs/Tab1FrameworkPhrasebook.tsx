'use client';

import { useState } from 'react';
import { ArrowRight, BookOpen, Mic, Sparkles } from 'lucide-react';
import type { CommPrompt } from '@/modules/comm/types';

export function Tab1FrameworkPhrasebook({
  prompt,
  onStartSpeaking,
}: {
  prompt: CommPrompt;
  onStartSpeaking: () => void;
}) {
  const [frameworkView, setFrameworkView] = useState<'STAR' | 'PREP'>(
    prompt.framework === 'STAR' ? 'STAR' : 'PREP'
  );

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
            Week {prompt.week_number}
          </span>
          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            Recommended: {prompt.framework}
          </span>
          <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 tabular-nums">
            Target Pace: 125-150 WPM ({prompt.min_speak_sec}s-{prompt.max_speak_sec}s)
          </span>
        </div>

        <button
          type="button"
          onClick={onStartSpeaking}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
        >
          <Mic className="h-3.5 w-3.5" />
          Open Timed Voice Arena
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Prompt Box */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
          Speaking Prompt
        </h3>
        <h4 className="mt-1.5 text-base font-bold text-slate-900">{prompt.title}</h4>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">{prompt.prompt_text}</p>
      </div>

      {/* Toggleable STAR / PREP Cue Card */}
      <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-blue-800">
            <Sparkles className="h-4 w-4" />
            Response Structure Blueprint
          </div>

          <div className="flex rounded-xl border border-blue-200 bg-white p-0.5">
            {(['PREP', 'STAR'] as const).map((fw) => (
              <button
                key={fw}
                type="button"
                onClick={() => setFrameworkView(fw)}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  frameworkView === fw
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {fw}
              </button>
            ))}
          </div>
        </div>

        {frameworkView === 'PREP' ? (
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {[
              { tag: 'P — Point', desc: 'Open directly with your core thesis or stack headline in 1 sentence.' },
              { tag: 'R — Reason', desc: 'Explain why this approach or trade-off matters operationally.' },
              { tag: 'E — Example', desc: 'Anchor with one quantified metric ("cut latency by 40%").' },
              { tag: 'P — Point', desc: 'Close crisply connecting back to the engineering role.' },
            ].map((item, idx) => (
              <div key={`${idx}-${item.tag}`} className="rounded-xl border border-blue-100 bg-white p-3">
                <p className="text-xs font-bold text-blue-800">{item.tag}</p>
                <p className="mt-1 text-xs text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {[
              { tag: 'S — Situation (15%)', desc: 'Set concise project context in 1-2 sentences.' },
              { tag: 'T — Task (10%)', desc: 'State the bottleneck or ownership responsibility.' },
              { tag: 'A — Action (55%)', desc: 'Detail 2-3 specific technical/interpersonal steps YOU drove.' },
              { tag: 'R — Result (20%)', desc: 'Share measurable impact & permanent prevention guardrail.' },
            ].map((item, idx) => (
              <div key={`${idx}-${item.tag}`} className="rounded-xl border border-blue-100 bg-white p-3">
                <p className="text-xs font-bold text-blue-800">{item.tag}</p>
                <p className="mt-1 text-xs text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Corporate Connectors & Key Phrases */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
          <BookOpen className="h-4 w-4 text-slate-500" />
          High-Signal Connectors &amp; Target Vocabulary
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {prompt.key_phrases.map((kp) => (
            <span
              key={kp}
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800"
            >
              {kp}
            </span>
          ))}
          {['Building on that,', 'To quantify the trade-off,', 'Ultimately,'].map((c) => (
            <span
              key={c}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
            >
              {c}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

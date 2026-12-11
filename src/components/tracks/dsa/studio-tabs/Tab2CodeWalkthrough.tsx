'use client';

import { useState } from 'react';
import { Clock, Cpu, ExternalLink, Layers } from 'lucide-react';
import type { ProblemRecord } from '@shared/types';

type ApproachTier = 'brute' | 'better' | 'optimal';
type EditorialLang = 'python' | 'cpp' | 'java';

export function Tab2CodeWalkthrough({ problem }: { problem: ProblemRecord }) {
  const [tier, setTier] = useState<ApproachTier>('optimal');
  const [editorialLang, setEditorialLang] = useState<EditorialLang>('python');

  const spec = problem.approaches[tier];

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Brute → Better → Optimal Progression
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Compare intuition, asymptotic bounds, and clean implementations across C++, Java, and
            Python.
          </p>
        </div>

        {problem.video_walkthrough_url && (
          <a
            href={problem.video_walkthrough_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-50"
          >
            Whiteboard Video
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      {/* Approach Progression Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
          {(
            [
              { id: 'brute', label: '1. Brute Force' },
              { id: 'better', label: '2. Better' },
              { id: 'optimal', label: '3. Optimal' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTier(item.id)}
              className={`rounded-lg px-3.5 py-1.5 font-semibold transition ${
                tier === item.id
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
          {(
            [
              { id: 'python', label: 'Python' },
              { id: 'cpp', label: 'C++' },
              { id: 'java', label: 'Java' },
            ] as const
          ).map((lang) => (
            <button
              key={lang.id}
              type="button"
              onClick={() => setEditorialLang(lang.id)}
              className={`rounded-lg px-3 py-1 font-semibold transition ${
                editorialLang === lang.id
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      {/* Complexity & Intuition Cards */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <Clock className="h-3.5 w-3.5 text-blue-600" />
            Time Complexity
          </div>
          <p className="mt-1 font-mono text-sm font-bold text-slate-900">{spec.time}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <Cpu className="h-3.5 w-3.5 text-indigo-600" />
            Space Complexity
          </div>
          <p className="mt-1 font-mono text-sm font-bold text-slate-900">{spec.space}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <Layers className="h-3.5 w-3.5 text-emerald-600" />
            Approach Summary
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-700">{spec.summary}</p>
        </div>
      </div>

      <pre className="overflow-x-auto rounded-2xl border border-slate-200 bg-slate-950 p-5 font-mono text-xs leading-relaxed text-slate-100">
        {spec.code[editorialLang]}
      </pre>
    </div>
  );
}

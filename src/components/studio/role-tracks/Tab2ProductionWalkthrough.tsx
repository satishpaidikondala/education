'use client';

import { AlertTriangle, Lightbulb, Lock, Unlock, Zap } from 'lucide-react';
import type { RoleMilestone } from '@/modules/role-tracks/types';

export function Tab2ProductionWalkthrough({
  milestone,
  hintsUsed,
  onRevealHint,
}: {
  milestone: RoleMilestone;
  hintsUsed: number;
  onRevealHint: (count: number) => void;
}) {
  return (
    <div className="mx-auto max-w-5xl space-y-5 p-6">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-rose-700">
            <AlertTriangle className="h-4 w-4" />
            Tutorial-Clone Code (Avoid in Interviews)
          </div>
          <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-xl border border-rose-200 bg-white p-3.5 font-mono text-xs text-slate-800">
            {milestone.walkthrough_diff.tutorial_clone}
          </pre>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-emerald-700">
            <Zap className="h-4 w-4" />
            Production-Ready Engineering Pattern
          </div>
          <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-xl border border-emerald-200 bg-white p-3.5 font-mono text-xs text-slate-900">
            {milestone.walkthrough_diff.production_ready}
          </pre>
        </div>
      </div>

      {/* 3-Level Hint Ladder */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
            <Lightbulb className="h-4 w-4 text-amber-500" />
            Architecture Hint Ladder
          </div>
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            {hintsUsed}/3 revealed
          </span>
        </div>

        <div className="mt-3 space-y-2.5">
          {milestone.hints.map((hint, idx) => {
            const unlocked = idx < hintsUsed;
            const canUnlock = idx === hintsUsed;
            return (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-800">Hint {idx + 1}</span>
                  {unlocked ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                      <Unlock className="h-3 w-3" /> Unlocked
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!canUnlock}
                      onClick={() => onRevealHint(idx + 1)}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 disabled:opacity-40"
                    >
                      <Lock className="h-3 w-3" />
                      Reveal Hint {idx + 1}
                    </button>
                  )}
                </div>
                {unlocked && <p className="mt-2 text-slate-700">{hint}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

'use client';

import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Lightbulb,
  Lock,
  Unlock,
  Zap,
} from 'lucide-react';
import { getProgressionLevelForProblem } from '@/modules/core-cs/data/pillars';
import type { CoreCsProblem } from '@/modules/core-cs/types';
import { renderInlineMarkdown } from './CoreCsMarkdown';

export function Tab2WalkthroughDiff({
  problem,
  hintsUsed,
  onRevealHint,
  onStartSandbox,
}: {
  problem: CoreCsProblem;
  hintsUsed: number;
  onRevealHint: (nextCount: number) => void;
  onStartSandbox?: () => void;
}) {
  const progression = getProgressionLevelForProblem(problem);

  return (
    <div className="mx-auto max-w-5xl space-y-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
            {problem.domain}
          </span>
          <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
            {progression}
          </span>
          <span className="text-xs font-semibold text-slate-600">{problem.topic}</span>
        </div>
        {onStartSandbox && (
          <button
            type="button"
            onClick={onStartSandbox}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Try Interactive Sandbox
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-amber-800">
            <AlertCircle className="h-4 w-4" />
            {problem.approaches.naive.title}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-700">
            {renderInlineMarkdown(problem.approaches.naive.summary)}
          </p>
          {problem.approaches.naive.code && (
            <pre className="mt-3 overflow-x-auto rounded-xl border border-amber-200 bg-white p-3.5 font-mono text-xs text-slate-800">
              {problem.approaches.naive.code}
            </pre>
          )}
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-emerald-700">
            <Zap className="h-4 w-4" />
            {problem.approaches.optimal.title}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-700">
            {renderInlineMarkdown(problem.approaches.optimal.summary)}
          </p>
          {problem.approaches.optimal.code && (
            <pre className="mt-3 overflow-x-auto rounded-xl border border-emerald-200 bg-white p-3.5 font-mono text-xs text-slate-900">
              {problem.approaches.optimal.code}
            </pre>
          )}
        </div>
      </div>

      {problem.common_mistakes && problem.common_mistakes.length > 0 && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-rose-800">
            <AlertTriangle className="h-4 w-4 text-rose-600" />
            Why Candidates Lose Points Here
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-rose-900">
            {problem.common_mistakes.map((m, idx) => (
              <li key={idx}>{renderInlineMarkdown(m)}</li>
            ))}
          </ul>
        </div>
      )}

      {/* 3-Level Hint Ladder */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
            <Lightbulb className="h-4 w-4 text-amber-500" />
            Progressive Hint Ladder (Using hints queues 3d/7d/14d solo re-solve)
          </div>
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            {hintsUsed}/3 revealed
          </span>
        </div>

        <div className="mt-3 space-y-2.5">
          {problem.hints.map((hint, idx) => {
            const unlocked = idx < hintsUsed;
            const canUnlockNext = idx === hintsUsed;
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
                      disabled={!canUnlockNext}
                      onClick={() => onRevealHint(idx + 1)}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 disabled:opacity-40"
                    >
                      <Lock className="h-3 w-3" />
                      Reveal Hint {idx + 1}
                    </button>
                  )}
                </div>
                {unlocked && (
                  <p className="mt-2 leading-relaxed text-slate-700">
                    {renderInlineMarkdown(hint)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

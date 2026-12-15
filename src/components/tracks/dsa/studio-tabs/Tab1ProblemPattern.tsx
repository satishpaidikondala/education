import {
  CheckCircle2,
  ExternalLink,
  Lightbulb,
  ListChecks,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { ProblemRecord, ProblemStatus } from '@shared/types';
import { getLeetCodeSlug, getLeetCodeUrl } from '@/lib/dsa/leetcode';
import { StateVisualizer } from '../StateVisualizer';

interface Tab1ProblemPatternProps {
  problem: ProblemRecord;
  status?: ProblemStatus;
  onUpdateStatus?: (status: ProblemStatus) => void;
}

export function Tab1ProblemPattern({
  problem,
  status = 'unsolved',
  onUpdateStatus,
}: Tab1ProblemPatternProps) {
  const leetcodeUrl = getLeetCodeUrl(problem);
  const leetcodeSlug = getLeetCodeSlug(problem);
  const isMastered = status === 'solved_independently';
  const needsRevision = status === 'needs_revision' || status === 'solved_with_hint';

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Pattern Trigger Hero Banner */}
      <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-blue-50/70 p-5 shadow-xs dark:border-indigo-400/25 dark:from-indigo-500/15 dark:via-[#0F1624] dark:to-sky-500/10 dark:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            Pattern Recognition Trigger
          </div>
          <span className="rounded-lg border border-indigo-200 bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
            {problem.pattern_tag}
          </span>
        </div>
        <p className="mt-2 text-sm font-semibold leading-relaxed text-slate-900 sm:text-base dark:text-white">
          {problem.pattern_trigger}
        </p>
      </div>

      {/* Main Two-Column Problem & Pattern Workspace */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Statement, Key Concept, Examples, Constraints */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0F1624] dark:shadow-none">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Problem Statement
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {problem.description}
            </p>

            <div className="mt-5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-4 dark:border-emerald-400/20 dark:bg-emerald-500/10">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                <Lightbulb className="h-3.5 w-3.5" />
                Key Intuition &amp; Invariant
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-200">
                {problem.concept_summary}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0F1624] dark:shadow-none">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Worked Examples
            </h4>
            <div className="mt-3 space-y-2.5">
              {problem.examples.map((ex, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs dark:border-white/10 dark:bg-[#090D16]"
                >
                  <div className="text-slate-700 dark:text-slate-200">
                    <span className="font-semibold text-slate-400">Input: </span>
                    {ex.input}
                  </div>
                  <div className="mt-1 font-semibold text-indigo-700 dark:text-indigo-300">
                    <span className="text-slate-400">Output: </span>
                    {ex.output}
                  </div>
                  {ex.explanation && (
                    <div className="mt-1.5 font-sans text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                      {ex.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0F1624] dark:shadow-none">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <ListChecks className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              Constraints &amp; Input Bounds
            </div>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 font-mono text-xs text-slate-600 dark:text-slate-300">
              {problem.constraints.map((c, idx) => (
                <li key={idx}>{c}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: Interactive Pattern Dry-Run + LeetCode Solve Card */}
        <div className="space-y-4 lg:col-span-5">
          <StateVisualizer visualizerType={problem.visualizer_type} />

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0F1624] dark:shadow-none">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Practice on LeetCode
              </span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600 dark:bg-white/5 dark:text-slate-400">
                /{leetcodeSlug}
              </span>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Once you recognize the{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {problem.pattern_tag}
              </span>{' '}
              invariant above, implement and submit directly on LeetCode, then record your status.
            </p>

            <div className="mt-4 flex flex-col gap-2.5">
              <a
                href={leetcodeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-xs font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:-translate-y-0.5 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                <span>Solve on LeetCode</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              {onUpdateStatus && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateStatus(isMastered ? 'unsolved' : 'solved_independently')
                    }
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      isMastered
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-300'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isMastered ? 'Solved' : 'Mark Solved'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateStatus(needsRevision ? 'unsolved' : 'needs_revision')
                    }
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      needsRevision
                        ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-300'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
                    }`}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {needsRevision ? 'Bookmarked' : 'Revise Later'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

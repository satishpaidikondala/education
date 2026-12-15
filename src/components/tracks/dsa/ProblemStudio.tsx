'use client';

import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import type { ProblemRecord, ProblemStatus, UserProblemProgress } from '@shared/types';
import { getLeetCodeUrl } from '@/lib/dsa/leetcode';
import { Tab1ProblemPattern } from './studio-tabs/Tab1ProblemPattern';

interface ProblemStudioProps {
  problem: ProblemRecord;
  progress?: UserProblemProgress;
  hasPrev?: boolean;
  hasNext?: boolean;
  onPrevProblem?: () => void;
  onNextProblem?: () => void;
  onBack: () => void;
  onOpenCheatSheet: (sheetId: 'week-1' | 'week-6' | 'week-12') => void;
  onSaveProgress: (payload: {
    problem_id: string;
    status: ProblemStatus;
  }) => Promise<void>;
}

export function ProblemStudio({
  problem,
  progress,
  hasPrev = false,
  hasNext = false,
  onPrevProblem,
  onNextProblem,
  onBack,
  onOpenCheatSheet,
  onSaveProgress,
}: ProblemStudioProps) {
  const status = progress?.status ?? 'unsolved';
  const isSolved = status === 'solved_independently' || status === 'solved_with_hint';
  const isBookmarked = status === 'needs_revision';
  const leetcodeUrl = getLeetCodeUrl(problem);

  const handleStatusChange = (nextStatus: ProblemStatus) => {
    void onSaveProgress({
      problem_id: problem.problem_id,
      status: nextStatus,
    });
  };

  return (
    <div className="flex h-screen w-screen flex-col bg-[#F8FAFC] text-slate-900 dark:bg-[#090D16] dark:text-slate-100">
      {/* Focused Problem & Pattern Header */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3 dark:border-white/10 dark:bg-[#0F1624]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Topics</span>
          </button>

          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-white/10 dark:bg-white/5">
            <button
              type="button"
              onClick={onPrevProblem}
              disabled={!hasPrev}
              className="rounded-lg p-1.5 text-slate-700 transition hover:bg-white hover:text-slate-900 disabled:opacity-35 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
              title="Previous problem"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNextProblem}
              disabled={!hasNext}
              className="rounded-lg p-1.5 text-slate-700 transition hover:bg-white hover:text-slate-900 disabled:opacity-35 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
              title="Next problem"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 dark:bg-white/5 dark:text-slate-300">
              Week {String(problem.week_number).padStart(2, '0')}
            </span>
            <h2 className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
              {problem.title}
            </h2>
            <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
              {problem.pattern_tag}
            </span>
            <span
              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                problem.difficulty === 'Easy'
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : problem.difficulty === 'Medium'
                    ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                    : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
              }`}
            >
              {problem.difficulty}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onOpenCheatSheet(
                problem.week_number >= 11
                  ? 'week-12'
                  : problem.week_number >= 6
                    ? 'week-6'
                    : 'week-1'
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <BookOpen className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span className="hidden sm:inline">Reference Sheet</span>
          </button>

          <button
            type="button"
            onClick={() => handleStatusChange(isSolved ? 'unsolved' : 'solved_independently')}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              isSolved
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isSolved ? 'Solved' : 'Mark Solved'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleStatusChange(isBookmarked ? 'unsolved' : 'needs_revision')}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              isBookmarked
                ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
          </button>

          <a
            href={leetcodeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            <span>Solve on LeetCode</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      {/* Single Problem & Pattern Content Pane */}
      <main className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7">
        <Tab1ProblemPattern
          problem={problem}
          status={status}
          onUpdateStatus={handleStatusChange}
        />
      </main>
    </div>
  );
}

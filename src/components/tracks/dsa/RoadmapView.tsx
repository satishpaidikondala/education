'use client';

import { useEffect, useMemo, useRef } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Eye,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  ProblemRecord,
  ProblemStatus,
  UserProblemProgress,
  WeekCurriculum,
} from '@shared/types';
import { getLeetCodeUrl } from '@/lib/dsa/leetcode';

interface RoadmapViewProps {
  weeks: WeekCurriculum[];
  problems: ProblemRecord[];
  displayedProblems: ProblemRecord[];
  progress: Record<string, UserProblemProgress>;
  lessonProgress: Record<string, boolean>;
  topicThemeMap: Map<number, string>;
  selectedTopic: number;
  workspaceView: 'problems' | 'lessons';
  studioOpen: boolean;
  isGlobalFilterActive: boolean;
  top100Only: boolean;
  quotaFilter: 'core' | 'stretch' | null;
  difficultyFilter: 'Easy' | 'Medium' | 'Hard' | null;
  sheetFilter: string | null;
  searchQuery: string;
  onToggleTop100: () => void;
  onChangeQuota: (quota: 'core' | 'stretch' | null) => void;
  onChangeDifficulty: (diff: 'Easy' | 'Medium' | 'Hard' | null) => void;
  onChangeSheet: (sheet: string | null) => void;
  onChangeSearch: (query: string) => void;
  onResetFilters: () => void;
  onSelectTopic: (topic: number) => void;
  onChangeWorkspaceView: (view: 'problems' | 'lessons') => void;
  onToggleLesson: (lessonId: string) => void;
  onUpdateStatus: (problemId: string, status: ProblemStatus) => void;
  onOpenProblem: (problemId: string) => void;
  onOpenCheatSheet: (sheetId: 'week-1' | 'week-6' | 'week-12') => void;
}

export function RoadmapView({
  weeks,
  problems,
  displayedProblems,
  progress,
  lessonProgress,
  topicThemeMap,
  selectedTopic,
  workspaceView,
  studioOpen,
  isGlobalFilterActive,
  top100Only,
  quotaFilter,
  difficultyFilter,
  sheetFilter,
  searchQuery,
  onToggleTop100,
  onChangeQuota,
  onChangeDifficulty,
  onChangeSheet,
  onChangeSearch,
  onResetFilters,
  onSelectTopic,
  onChangeWorkspaceView,
  onToggleLesson,
  onUpdateStatus,
  onOpenProblem,
  onOpenCheatSheet,
}: RoadmapViewProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (e.key === '/' && !studioOpen && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [studioOpen]);

  const activeTopic = weeks.find((w) => w.week_number === selectedTopic) ?? weeks[0];

  const lm100Count = useMemo(
    () => problems.filter((p) => p.is_last_minute_100).length,
    [problems]
  );

  const topicLessons = useMemo(() => {
    if (!activeTopic) return [];
    const items = activeTopic.core_patterns.map((pattern, idx) => ({
      id: `w${activeTopic.week_number}-pattern-${idx + 1}`,
      title: pattern,
      type: idx === 0 ? ('Whiteboard Concept' as const) : ('Pattern Trigger Guide' as const),
      duration: idx === 0 ? '15 min' : '10 min',
      summary: `Core mental model, invariant cues, and complexity bounds for ${pattern} in ${activeTopic.theme}.`,
    }));
    items.push({
      id: `w${activeTopic.week_number}-mentor-focus`,
      title: 'Weekend Mentor Session Brief',
      type: 'Pattern Trigger Guide',
      duration: '10 min',
      summary: activeTopic.weekend_mentor_focus,
    });
    return items;
  }, [activeTopic]);

  const completedLessonsCount = useMemo(
    () => topicLessons.filter((l) => lessonProgress[l.id]).length,
    [topicLessons, lessonProgress]
  );

  return (
    <div className="space-y-4">
      {/* Mobile-only compact topic switcher */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 md:hidden">
        {weeks.map((w) => (
          <button
            key={w.week_number}
            type="button"
            onClick={() => onSelectTopic(w.week_number)}
            className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
              !isGlobalFilterActive && w.week_number === selectedTopic
                ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-400/50 dark:bg-indigo-500/15 dark:text-indigo-300'
                : 'border-slate-200 bg-white text-slate-600 dark:border-white/10 dark:bg-[#0F1624] dark:text-slate-300'
            }`}
          >
            W{String(w.week_number).padStart(2, '0')} • {w.theme}
          </button>
        ))}
      </div>

      {/* Global Cross-Topic Filter & Search Command Bar */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-2xs dark:border-white/10 dark:bg-[#0F1624]">
        <button
          type="button"
          onClick={onToggleTop100}
          className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
            top100Only
              ? 'border-indigo-600 bg-indigo-600 text-white shadow-2xs dark:border-indigo-500 dark:bg-indigo-500'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
          }`}
        >
          Top {lm100Count} Revision
        </button>

        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target.value)}
            placeholder="Search topics, problems, or pattern triggers..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-1.5 pl-8 pr-11 text-xs text-slate-800 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-white/10 dark:bg-[#090D16] dark:text-slate-100"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onChangeSearch('')}
              title="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.2 text-[10px] font-semibold text-slate-400 dark:border-white/10 dark:bg-white/5">
              /
            </kbd>
          )}
        </div>

        <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs dark:border-white/10 dark:bg-white/5">
          {(['core', 'stretch'] as const).map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onChangeQuota(quotaFilter === q ? null : q)}
              className={`rounded-lg px-2.5 py-1 font-semibold capitalize transition ${
                quotaFilter === q
                  ? 'bg-white text-indigo-600 shadow-2xs dark:bg-indigo-500/20 dark:text-indigo-200'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {q}
            </button>
          ))}
        </div>

        <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs dark:border-white/10 dark:bg-white/5">
          {[
            { id: 'striver-a2z', label: 'Striver' },
            { id: 'neetcode-150', label: 'NeetCode' },
            { id: 'risingbrain-100', label: 'RisingBrain' },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onChangeSheet(sheetFilter === s.id ? null : s.id)}
              className={`rounded-lg px-2 py-1 font-semibold transition ${
                sheetFilter === s.id
                  ? 'bg-white text-indigo-600 shadow-2xs dark:bg-indigo-500/20 dark:text-indigo-200'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs dark:border-white/10 dark:bg-white/5">
          {(['Easy', 'Medium', 'Hard'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onChangeDifficulty(difficultyFilter === d ? null : d)}
              className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                difficultyFilter === d
                  ? 'bg-white text-indigo-600 shadow-2xs dark:bg-indigo-500/20 dark:text-indigo-200'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {isGlobalFilterActive && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:border-white/10 dark:bg-white/10 dark:text-slate-200"
          >
            <X className="h-3.5 w-3.5" />
            Reset
          </button>
        )}
      </div>

      {/* Unified Topic / Filtered Workspace Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-white/10 dark:bg-[#0F1624]">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-white/10">
          {isGlobalFilterActive ? (
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <Layers className="h-3.5 w-3.5" />
                All Topics Filtered View
              </div>
              <h2 className="mt-0.5 text-xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
                {displayedProblems.length} Matching{' '}
                {displayedProblems.length === 1 ? 'Problem' : 'Problems'}
              </h2>
            </div>
          ) : (
            <div>
              {activeTopic && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Focus:{' '}
                  <strong className="font-semibold text-slate-700 dark:text-slate-200">
                    {activeTopic.weekend_mentor_focus}
                  </strong>
                </p>
              )}
              <h2 className="mt-0.5 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                {activeTopic?.theme}
              </h2>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {!isGlobalFilterActive && (
              <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs dark:border-white/10 dark:bg-white/5">
                <button
                  type="button"
                  onClick={() => onChangeWorkspaceView('problems')}
                  className={`rounded-lg px-3 py-1 font-semibold transition tabular-nums ${
                    workspaceView === 'problems'
                      ? 'bg-white text-slate-900 shadow-2xs dark:bg-indigo-500/20 dark:text-white'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  Problems ({displayedProblems.length})
                </button>
                <button
                  type="button"
                  onClick={() => onChangeWorkspaceView('lessons')}
                  className={`rounded-lg px-3 py-1 font-semibold transition tabular-nums ${
                    workspaceView === 'lessons'
                      ? 'bg-white text-slate-900 shadow-2xs dark:bg-indigo-500/20 dark:text-white'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  Concept Lessons ({completedLessonsCount}/{topicLessons.length})
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                onOpenCheatSheet(
                  activeTopic?.cheat_sheet_id ??
                    (selectedTopic >= 11 ? 'week-12' : selectedTopic >= 6 ? 'week-6' : 'week-1')
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/40 hover:text-indigo-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <BookOpen className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              Reference Sheet
            </button>
          </div>
        </div>

        {/* CONCEPT LESSONS VIEW */}
        {!isGlobalFilterActive && workspaceView === 'lessons' ? (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-4 py-2.5 text-xs text-indigo-900 dark:border-indigo-400/25 dark:bg-indigo-500/10 dark:text-indigo-200">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>
                  <strong>80/20 Rule:</strong> Review the pattern cues first, then spend 80% of your{' '}
                  {activeTopic?.estimated_hours ?? '15–18 hrs'} solving directly on LeetCode.
                </span>
              </div>
              <button
                type="button"
                onClick={() => onChangeWorkspaceView('problems')}
                className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
              >
                View Problems →
              </button>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {topicLessons.map((lesson) => {
                const done = Boolean(lessonProgress[lesson.id]);
                return (
                  <div
                    key={lesson.id}
                    className={`flex flex-col justify-between rounded-xl border p-4 transition ${
                      done
                        ? 'border-emerald-200 bg-emerald-50/30 dark:border-emerald-400/30 dark:bg-emerald-500/10'
                        : 'border-slate-200 bg-white hover:border-slate-300 dark:border-white/10 dark:bg-[#090D16]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/5 dark:text-slate-300">
                          {lesson.type}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          <Clock className="h-3 w-3" />
                          {lesson.duration}
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                        {lesson.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {lesson.summary}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-white/10">
                      <button
                        type="button"
                        onClick={() => onToggleLesson(lesson.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          done
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {done ? 'Completed' : 'Mark Completed'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : displayedProblems.length === 0 ? (
          <div className="my-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 py-10 text-center dark:border-white/15 dark:bg-white/[0.02]">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              No problems match your active filters
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Reset filters to return to {activeTopic?.theme ?? 'curriculum view'}.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-3 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-3 space-y-2.5">
            {displayedProblems.map((prob) => {
              const status = progress[prob.problem_id]?.status ?? 'unsolved';
              const isMastered = status === 'solved_independently';
              const needsReview = status === 'solved_with_hint' || status === 'needs_revision';
              const nextStatus: ProblemStatus =
                status === 'unsolved' ? 'solved_independently' : 'unsolved';
              const leetcodeUrl = getLeetCodeUrl(prob);

              return (
                <div
                  key={prob.problem_id}
                  className="group flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 transition hover:border-indigo-300/80 hover:bg-white sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-[#090D16]/75 dark:hover:border-indigo-400/35 dark:hover:bg-[#131C2E]"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(prob.problem_id, nextStatus)}
                      title={
                        isMastered
                          ? 'Solved (click to reset)'
                          : needsReview
                            ? 'Bookmarked for revision (click to reset)'
                            : 'Mark as solved'
                      }
                      className="mt-0.5 shrink-0 rounded-full p-0.5 transition hover:bg-slate-200/70 dark:hover:bg-white/10"
                    >
                      {isMastered ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      ) : needsReview ? (
                        <RotateCcw className="h-4 w-4 text-amber-500" />
                      ) : (
                        <Circle className="h-4 w-4 text-slate-300 group-hover:text-slate-400 dark:text-slate-600" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenProblem(prob.problem_id)}
                          className="text-left text-sm font-bold text-slate-900 transition group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-300"
                        >
                          {prob.title}
                        </button>

                        {isGlobalFilterActive && topicThemeMap.has(prob.week_number) && (
                          <span className="rounded-md bg-slate-200/70 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-300">
                            {topicThemeMap.get(prob.week_number)}
                          </span>
                        )}

                        <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                          {prob.pattern_tag}
                        </span>

                        {!prob.is_must_do && (
                          <span className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                            Stretch
                          </span>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                        {prob.pattern_trigger}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 pl-7 sm:pl-0">
                    {isMastered && (
                      <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-300">
                        Solved
                      </span>
                    )}
                    {needsReview && (
                      <span className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-300">
                        Revise
                      </span>
                    )}

                    <span
                      className={`min-w-[58px] rounded-lg px-2.5 py-1 text-center text-[11px] font-semibold ${
                        prob.difficulty === 'Easy'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                          : prob.difficulty === 'Medium'
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                      }`}
                    >
                      {prob.difficulty}
                    </span>

                    <button
                      type="button"
                      onClick={() => onOpenProblem(prob.problem_id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                    >
                      <Eye className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>Problem &amp; Pattern</span>
                    </button>

                    <a
                      href={leetcodeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                    >
                      <span>Solve</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

import { useEffect, useMemo, useRef } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  Layers,
  Play,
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
import type { StudioSection } from './ProblemStudio';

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
  revisionOnly: boolean;
  quotaFilter: 'core' | 'stretch' | null;
  difficultyFilter: 'Easy' | 'Medium' | 'Hard' | null;
  sheetFilter: string | null;
  searchQuery: string;
  globalInReviewCount: number;
  onToggleTop100: () => void;
  onToggleRevisionOnly: () => void;
  onChangeQuota: (quota: 'core' | 'stretch' | null) => void;
  onChangeDifficulty: (diff: 'Easy' | 'Medium' | 'Hard' | null) => void;
  onChangeSheet: (sheet: string | null) => void;
  onChangeSearch: (query: string) => void;
  onResetFilters: () => void;
  onSelectTopic: (topic: number) => void;
  onChangeWorkspaceView: (view: 'problems' | 'lessons') => void;
  onToggleLesson: (lessonId: string) => void;
  onUpdateStatus: (problemId: string, status: ProblemStatus) => void;
  onOpenProblem: (problemId: string, initialSection?: StudioSection) => void;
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
  revisionOnly,
  quotaFilter,
  difficultyFilter,
  sheetFilter,
  searchQuery,
  globalInReviewCount,
  onToggleTop100,
  onToggleRevisionOnly,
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
    <div className="space-y-3.5">
      {/* Mobile-only compact topic switcher (Desktop uses sticky Left Sidebar) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 md:hidden">
        {weeks.map((w) => (
          <button
            key={w.week_number}
            onClick={() => onSelectTopic(w.week_number)}
            className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              !isGlobalFilterActive && w.week_number === selectedTopic
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            {w.theme}
          </button>
        ))}
      </div>

      {/* Global Cross-Topic Filter & Search Command Bar (ABOVE individual topic card) */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-2xs">
        <button
          onClick={onToggleTop100}
          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
            top100Only
              ? 'border-blue-600 bg-blue-600 text-white shadow-2xs'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          Top {lm100Count} Revision
        </button>

        <button
          onClick={onToggleRevisionOnly}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold tabular-nums transition ${
            revisionOnly
              ? 'border-amber-600 bg-amber-600 text-white shadow-2xs'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <RotateCcw className="h-3 w-3" />
          Due for Revision ({globalInReviewCount})
        </button>

        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target.value)}
            placeholder="Search across all topics, patterns, companies..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/80 py-1.5 pl-8 pr-11 text-xs text-slate-800 placeholder:text-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none"
          />
          {searchQuery ? (
            <button
              onClick={() => onChangeSearch('')}
              title="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.2 text-[10px] font-semibold text-slate-400">
              /
            </kbd>
          )}
        </div>

        <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
          {(['core', 'stretch'] as const).map((q) => (
            <button
              key={q}
              onClick={() => onChangeQuota(quotaFilter === q ? null : q)}
              className={`rounded-md px-2.5 py-1 font-semibold capitalize transition ${
                quotaFilter === q
                  ? 'bg-white text-blue-600 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {q}
            </button>
          ))}
        </div>

        <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
          {[
            { id: 'striver-a2z', label: 'Striver' },
            { id: 'neetcode-150', label: 'NeetCode' },
            { id: 'risingbrain-100', label: 'RisingBrain' },
          ].map((s) => (
            <button
              key={s.id}
              onClick={() => onChangeSheet(sheetFilter === s.id ? null : s.id)}
              className={`rounded-md px-2 py-1 font-semibold transition ${
                sheetFilter === s.id
                  ? 'bg-white text-blue-600 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
          {(['Easy', 'Medium', 'Hard'] as const).map((d) => (
            <button
              key={d}
              onClick={() => onChangeDifficulty(difficultyFilter === d ? null : d)}
              className={`rounded-md px-2.5 py-1 font-semibold transition ${
                difficultyFilter === d
                  ? 'bg-white text-blue-600 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {isGlobalFilterActive && (
          <button
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
          >
            <X className="h-3.5 w-3.5" />
            Reset
          </button>
        )}
      </div>

      {/* Unified Workspace Card (Individual Topic OR Cross-Topic Filtered View) */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          {isGlobalFilterActive ? (
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-600">
                <Layers className="h-3.5 w-3.5" />
                All Topics Filtered View
              </div>
              <h2 className="mt-0.5 text-xl font-bold tracking-tight text-slate-900 tabular-nums">
                {displayedProblems.length} Matching{' '}
                {displayedProblems.length === 1 ? 'Problem' : 'Problems'}
              </h2>
            </div>
          ) : (
            <div>
              {activeTopic && (
                <p className="text-xs text-slate-500">
                  Class Focus:{' '}
                  <strong className="font-medium text-slate-700">
                    {activeTopic.weekend_mentor_focus}
                  </strong>
                </p>
              )}
              <h2 className="mt-0.5 text-xl font-bold tracking-tight text-slate-900">
                {activeTopic?.theme}
              </h2>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {!isGlobalFilterActive && (
              <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
                <button
                  onClick={() => onChangeWorkspaceView('problems')}
                  className={`rounded-lg px-3 py-1 font-semibold transition tabular-nums ${
                    workspaceView === 'problems'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Problems ({displayedProblems.length})
                </button>
                <button
                  onClick={() => onChangeWorkspaceView('lessons')}
                  className={`rounded-lg px-3 py-1 font-semibold transition tabular-nums ${
                    workspaceView === 'lessons'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Concept Lessons ({completedLessonsCount}/{topicLessons.length})
                </button>
              </div>
            )}

            <button
              onClick={() =>
                onOpenCheatSheet(
                  activeTopic?.cheat_sheet_id ??
                    (selectedTopic >= 11 ? 'week-12' : selectedTopic >= 6 ? 'week-6' : 'week-1')
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/40 hover:text-blue-700"
            >
              <BookOpen className="h-3.5 w-3.5 text-blue-600" />
              Reference Sheet
            </button>
          </div>
        </div>

        {/* CONCEPT LESSONS VIEW (Only when viewing an individual topic) */}
        {!isGlobalFilterActive && workspaceView === 'lessons' ? (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-2.5 text-xs text-blue-900">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                <span>
                  <strong>80/20 Study Rule:</strong> Concept notes are capped under ~45 min so
                  80% of your {activeTopic?.estimated_hours ?? '15–18 hrs'} goes into active coding.
                </span>
              </div>
              <button
                onClick={() => onChangeWorkspaceView('problems')}
                className="font-semibold text-blue-700 hover:underline"
              >
                Start Coding →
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
                        ? 'border-emerald-200 bg-emerald-50/30'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                          {lesson.type}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                          <Clock className="h-3 w-3" />
                          {lesson.duration}
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm font-bold text-slate-900">{lesson.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {lesson.summary}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <button
                        onClick={() => onToggleLesson(lesson.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          done
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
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
          <div className="my-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 py-10 text-center">
            <p className="text-sm font-semibold text-slate-700">
              No problems match your active filters
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Reset filters to return to {activeTopic?.theme ?? 'curriculum view'}.
            </p>
            <button
              onClick={onResetFilters}
              className="mt-3 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-1 divide-y divide-slate-100">
            {displayedProblems.map((prob) => {
              const status = progress[prob.problem_id]?.status ?? 'unsolved';
              const isMastered = status === 'solved_independently';
              const needsReview = status === 'solved_with_hint' || status === 'needs_revision';
              const isSolved = isMastered || status === 'solved_with_hint';
              const nextStatus: ProblemStatus =
                status === 'unsolved' ? 'solved_independently' : 'unsolved';

              return (
                <div
                  key={prob.problem_id}
                  className="group flex flex-col gap-3 rounded-xl px-2 py-3.5 transition hover:bg-slate-50/80 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(prob.problem_id, nextStatus)}
                      title={
                        isMastered
                          ? 'Mastered independently (click to reset)'
                          : needsReview
                            ? 'Marked for review (click to reset)'
                            : 'Mark as solved independently'
                      }
                      className="mt-0.5 shrink-0 rounded-full p-0.5 transition hover:bg-slate-200/70"
                    >
                      {isMastered ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : needsReview ? (
                        <RotateCcw className="h-4 w-4 text-amber-500" />
                      ) : (
                        <Circle className="h-4 w-4 text-slate-300 group-hover:text-slate-400" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => onOpenProblem(prob.problem_id, 'problem')}
                          className="text-left text-sm font-bold text-slate-800 group-hover:text-blue-600"
                        >
                          {prob.title}
                        </button>

                        {isGlobalFilterActive && topicThemeMap.has(prob.week_number) && (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                            {topicThemeMap.get(prob.week_number)}
                          </span>
                        )}

                        <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-600">
                          {prob.pattern_tag}
                        </span>

                        {!prob.is_must_do && (
                          <span className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                            Stretch
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                        {prob.pattern_trigger}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5 pl-7 sm:pl-0">
                    {prob.company_tags.length > 0 && (
                      <span className="hidden text-[11px] text-slate-400 xl:inline">
                        {prob.company_tags.slice(0, 3).join(' • ')}
                      </span>
                    )}

                    {status === 'solved_with_hint' && (
                      <span className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                        In Review
                      </span>
                    )}
                    {status === 'needs_revision' && (
                      <span className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700">
                        Revise
                      </span>
                    )}
                    {isMastered && (
                      <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                        Solved
                      </span>
                    )}

                    <span
                      className={`min-w-[58px] rounded-lg px-2.5 py-1 text-center text-[11px] font-semibold ${
                        prob.difficulty === 'Easy'
                          ? 'bg-emerald-50 text-emerald-700'
                          : prob.difficulty === 'Medium'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {prob.difficulty}
                    </span>

                    <button
                      onClick={() => onOpenProblem(prob.problem_id, 'code')}
                      className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white transition ${
                        needsReview
                          ? 'bg-amber-600 hover:bg-amber-700'
                          : isSolved
                            ? 'bg-slate-700 hover:bg-slate-800'
                            : 'bg-blue-600 hover:bg-blue-700'
                      }`}
                    >
                      <Play className="h-3 w-3 fill-current" />
                      {needsReview ? 'Re-solve' : 'Solve'}
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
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

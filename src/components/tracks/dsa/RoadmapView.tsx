'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  ExternalLink,
  Flame,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { getLeetCodeUrl } from '@/lib/dsa/leetcode';
import type {
  ProblemRecord,
  ProblemStatus,
  UserProblemProgress,
  WeekCurriculum,
} from '@shared/types';
import {
  estimateProblemMinutes,
  getCheatSheetIdForTopic,
  getDifficultyBadgeClass,
  groupTopicProblemsIntoStages,
  type CheatSheetId,
} from '@/lib/dsa/catalog-utils';
import { getLessonsForTopic } from '@/modules/dsa/data/lessons';
import { StateVisualizer } from './StateVisualizer';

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
  unsolvedOnly: boolean;
  dueRevisionOnly: boolean;
  dueRevisionCount: number;
  quotaFilter: 'core' | 'stretch' | null;
  difficultyFilter: 'Easy' | 'Medium' | 'Hard' | null;
  searchQuery: string;
  onToggleTop100: () => void;
  onToggleUnsolved: () => void;
  onToggleDueRevision: () => void;
  onClearStatusFilters: () => void;
  onChangeQuota: (quota: 'core' | 'stretch' | null) => void;
  onChangeDifficulty: (diff: 'Easy' | 'Medium' | 'Hard' | null) => void;
  onChangeSearch: (query: string) => void;
  onResetFilters: () => void;
  onSelectTopic: (topic: number) => void;
  onChangeWorkspaceView: (view: 'problems' | 'lessons') => void;
  onToggleLesson: (lessonId: string) => void;
  onUpdateStatus: (problemId: string, status: ProblemStatus) => void;
  onOpenProblem: (problemId: string, tab?: 'pattern' | 'code') => void;
  onOpenCheatSheet: (sheetId: CheatSheetId) => void;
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
  unsolvedOnly,
  dueRevisionOnly,
  dueRevisionCount,
  quotaFilter,
  difficultyFilter,
  searchQuery,
  onToggleTop100,
  onToggleUnsolved,
  onToggleDueRevision,
  onClearStatusFilters,
  onChangeQuota,
  onChangeDifficulty,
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
  const [collapsedStages, setCollapsedStages] = useState<Record<string, boolean>>({});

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

  const topicLessons = useMemo(
    () => getLessonsForTopic(activeTopic?.week_number ?? selectedTopic),
    [activeTopic?.week_number, selectedTopic]
  );

  const problemTitleMap = useMemo(
    () => new Map(problems.map((p) => [p.problem_id, p.title])),
    [problems]
  );

  const primerByProblemId = useMemo(() => {
    const map = new Map<string, string>();
    for (const lesson of topicLessons) {
      for (const pid of lesson.bridgeProblemIds) {
        if (!map.has(pid)) {
          map.set(pid, lesson.title);
        }
      }
    }
    return map;
  }, [topicLessons]);

  const completedLessonsCount = useMemo(
    () => topicLessons.filter((l) => lessonProgress[l.id]).length,
    [topicLessons, lessonProgress]
  );

  const stagedGroups = useMemo(
    () => groupTopicProblemsIntoStages(displayedProblems),
    [displayedProblems]
  );

  const [sortDemoAlgo, setSortDemoAlgo] = useState<'Selection Sort' | 'Bubble Sort' | 'Insertion Sort'>('Selection Sort');
  const [showSortDryRun, setShowSortDryRun] = useState(false);
  const [dcSortDemoAlgo, setDcSortDemoAlgo] = useState<'Merge Sort' | 'Quick Sort'>('Merge Sort');
  const [showDcSortDryRun, setShowDcSortDryRun] = useState(false);

  const toggleStage = (stageId: string) => {
    setCollapsedStages((prev) => ({ ...prev, [stageId]: !prev[stageId] }));
  };

  const renderProblemRow = (prob: ProblemRecord) => {
    const status = progress[prob.problem_id]?.status ?? 'unsolved';
    const isMastered = status === 'solved_independently';
    const needsReview = status === 'solved_with_hint' || status === 'needs_revision';
    const nextStatus: ProblemStatus =
      status === 'unsolved' ? 'solved_independently' : 'unsolved';
    const estMin = estimateProblemMinutes(prob.difficulty);
    const leetcodeUrl = getLeetCodeUrl(prob);
    const linkedPrimerTitle = primerByProblemId.get(prob.problem_id);
    const primaryCompany = prob.company_tags[0];
    const extraCompaniesCount = Math.max(0, prob.company_tags.length - 1);

    return (
      <div
        key={prob.problem_id}
        className="group flex flex-col gap-2 px-4 py-2.5 transition hover:bg-blue-50/45 sm:flex-row sm:items-center sm:justify-between dark:hover:bg-blue-500/[0.06]"
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <button
            type="button"
            onClick={() => onUpdateStatus(prob.problem_id, nextStatus)}
            title={
              isMastered
                ? 'Solved (click to reset)'
                : needsReview
                  ? 'Flagged for revision (click to reset)'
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
                onClick={() => onOpenProblem(prob.problem_id, 'pattern')}
                className="text-left text-[13.5px] font-semibold text-slate-900 transition group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400"
              >
                {prob.title}
              </button>

              {isGlobalFilterActive && topicThemeMap.has(prob.week_number) && (
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                  {topicThemeMap.get(prob.week_number)}
                </span>
              )}

              <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10.5px] font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                {prob.pattern_tag}
              </span>

              {linkedPrimerTitle && (
                <button
                  type="button"
                  onClick={() => onChangeWorkspaceView('lessons')}
                  title={`Concept Primer: ${linkedPrimerTitle}`}
                  className="hidden rounded border border-indigo-200 bg-indigo-50/70 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 transition hover:bg-indigo-100 sm:inline-flex dark:border-indigo-400/25 dark:bg-indigo-500/10 dark:text-indigo-300"
                >
                  Primer
                </button>
              )}
            </div>

            <p className="mt-0.5 line-clamp-1 text-[11.5px] text-slate-500 dark:text-slate-400">
              {prob.pattern_trigger}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2 pl-7 sm:pl-3">
          {primaryCompany && (
            <span
              title={prob.company_tags.join(', ')}
              className="hidden rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10.5px] font-medium text-slate-600 xl:inline-flex dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
            >
              {primaryCompany}
              {extraCompaniesCount > 0 ? ` +${extraCompaniesCount}` : ''}
            </span>
          )}

          {needsReview && (
            <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10.5px] font-semibold text-amber-800 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-300">
              Revise
            </span>
          )}

          <span className="hidden w-10 items-center justify-end gap-0.5 font-mono text-[11px] text-slate-400 sm:inline-flex">
            <Clock className="h-3 w-3" />
            {estMin}m
          </span>

          <span
            className={`w-[62px] rounded-md px-2 py-0.5 text-center text-[11px] font-semibold ${getDifficultyBadgeClass(
              prob.difficulty
            )}`}
          >
            {prob.difficulty}
          </span>

          <button
            type="button"
            onClick={() => onOpenProblem(prob.problem_id, 'pattern')}
            className="inline-flex min-w-[92px] items-center justify-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
          >
            <span>{needsReview ? 'Re-solve' : 'Solve'}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <a
            href={leetcodeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${prob.title} on LeetCode`}
            title="Open on LeetCode"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 transition hover:border-blue-300 hover:text-blue-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:text-blue-300"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {/* Mobile-only compact topic switcher */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 md:hidden">
        {weeks.map((w) => (
          <button
            key={w.week_number}
            type="button"
            onClick={() => onSelectTopic(w.week_number)}
            className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
              !isGlobalFilterActive && w.week_number === selectedTopic
                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-400/50 dark:bg-blue-500/15 dark:text-blue-200'
                : 'border-slate-200 bg-white text-slate-600 dark:border-white/10 dark:bg-[#0F1624] dark:text-slate-300'
            }`}
          >
            {w.theme}
          </button>
        ))}
      </div>

      {/* Streamlined Single-Row Command Bar */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-3 py-2 shadow-2xs dark:border-white/10 dark:bg-[#0F1624]">
        <div className="relative min-w-[210px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target.value)}
            placeholder="Search problems, patterns, companies..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-1.5 pl-8 pr-11 text-xs text-slate-800 placeholder:text-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none dark:border-white/10 dark:bg-[#090D16] dark:text-slate-100"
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

        {/* Status Segmented Tabs: All | Unsolved | Due Revision */}
        <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs dark:border-white/10 dark:bg-white/5">
          <button
            type="button"
            onClick={onClearStatusFilters}
            className={`rounded-lg px-2.5 py-1 font-semibold transition ${
              !unsolvedOnly && !dueRevisionOnly
                ? 'bg-blue-600 text-white'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={onToggleUnsolved}
            className={`rounded-lg px-2.5 py-1 font-semibold transition ${
              unsolvedOnly
                ? 'bg-blue-600 text-white'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            Unsolved
          </button>
          <button
            type="button"
            onClick={onToggleDueRevision}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition ${
              dueRevisionOnly
                ? 'bg-amber-500 text-white'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <RotateCcw className="h-3 w-3" />
            <span>Revise ({dueRevisionCount})</span>
          </button>
        </div>

        {/* Core / Stretch Segmented Filter */}
        <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs dark:border-white/10 dark:bg-white/5">
          {(['core', 'stretch'] as const).map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onChangeQuota(quotaFilter === q ? null : q)}
              className={`rounded-lg px-2.5 py-1 font-semibold capitalize transition ${
                quotaFilter === q
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {q === 'core' ? 'Core 120' : 'Stretch'}
            </button>
          ))}
        </div>

        {/* Difficulty Toggle Pills */}
        <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs dark:border-white/10 dark:bg-white/5">
          {(['Easy', 'Medium', 'Hard'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onChangeDifficulty(difficultyFilter === d ? null : d)}
              className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                difficultyFilter === d
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {/* Native High-Yield Queue Toggle */}
        <button
          type="button"
          onClick={onToggleTop100}
          className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
            top100Only
              ? 'border-blue-600 bg-blue-600 text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
          }`}
        >
          <Flame className="h-3.5 w-3.5" />
          <span>Top {lm100Count}</span>
        </button>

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
      <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-white/10 dark:bg-[#0F1624]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-white/10">
          {isGlobalFilterActive ? (
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                <Layers className="h-3.5 w-3.5" />
                All Topics Filtered View
              </div>
              <h2 className="mt-0.5 text-lg font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
                {displayedProblems.length} Matching{' '}
                {displayedProblems.length === 1 ? 'Problem' : 'Problems'}
              </h2>
            </div>
          ) : (
            <div className="min-w-0">
              <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                {activeTopic?.theme}
              </h2>
              {activeTopic && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Core Focus:{' '}
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {activeTopic.core_focus}
                  </span>
                </p>
              )}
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
                      ? 'bg-white text-slate-900 shadow-2xs dark:bg-blue-600 dark:text-white'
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
                      ? 'bg-white text-slate-900 shadow-2xs dark:bg-blue-600 dark:text-white'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  Concept Primers ({completedLessonsCount}/{topicLessons.length})
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                onOpenCheatSheet(
                  activeTopic?.cheat_sheet_id ?? getCheatSheetIdForTopic(selectedTopic)
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/40 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <BookOpen className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              Reference Sheet
            </button>
          </div>
        </div>

        {/* CONCEPT LESSONS VIEW */}
        {!isGlobalFilterActive && workspaceView === 'lessons' ? (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs text-blue-900 dark:border-blue-400/25 dark:bg-blue-500/10 dark:text-blue-200">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                <span>
                  <strong>Foundation First:</strong> Read the invariants &amp; edge-case traps below, then click any Practice bridge problem to apply it live.
                </span>
              </div>
              <button
                type="button"
                onClick={() => onChangeWorkspaceView('problems')}
                className="font-semibold text-blue-700 hover:underline dark:text-blue-300"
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

                      {lesson.invariants.length > 0 && (
                        <div className="mt-3 rounded-lg border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-white/10 dark:bg-[#0B101B]">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                            Key Invariants
                          </div>
                          <ul className="mt-1 list-disc space-y-1 pl-4 text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
                            {lesson.invariants.map((inv, idx) => (
                              <li key={idx}>{inv}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {lesson.edgeCaseTraps.length > 0 && (
                        <div className="mt-2 rounded-lg border border-amber-200/80 bg-amber-50/50 p-2.5 dark:border-amber-400/20 dark:bg-amber-500/10">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                            Edge-Case Traps
                          </div>
                          <ul className="mt-1 list-disc space-y-1 pl-4 text-[11px] leading-relaxed text-amber-900/90 dark:text-amber-200">
                            {lesson.edgeCaseTraps.map((trap, idx) => (
                              <li key={idx}>{trap}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {lesson.codePattern && (
                        <pre className="mt-2.5 overflow-x-auto rounded-lg bg-[#090D16] p-2.5 font-mono text-[11px] leading-relaxed text-emerald-300">
                          <code>{lesson.codePattern}</code>
                        </pre>
                      )}

                      {lesson.id === 'topic-1-sorting-elementary' && (
                        <div className="mt-3 rounded-xl border border-blue-200/80 bg-blue-50/40 p-3 dark:border-blue-400/25 dark:bg-blue-500/10">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                              Interactive Sorting Dry-Run
                            </span>
                            <button
                              type="button"
                              onClick={() => setShowSortDryRun((v) => !v)}
                              className="rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-blue-700"
                            >
                              {showSortDryRun ? 'Hide Visualizer' : 'Launch Dry-Run'}
                            </button>
                          </div>
                          {showSortDryRun && (
                            <div className="mt-3 space-y-2.5">
                              <div className="flex flex-wrap gap-1.5">
                                {(['Selection Sort', 'Bubble Sort', 'Insertion Sort'] as const).map(
                                  (algo) => (
                                    <button
                                      key={algo}
                                      type="button"
                                      onClick={() => setSortDemoAlgo(algo)}
                                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                                        sortDemoAlgo === algo
                                          ? 'bg-blue-600 text-white'
                                          : 'border border-slate-200 bg-white text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200'
                                      }`}
                                    >
                                      {algo}
                                    </button>
                                  )
                                )}
                              </div>
                              <StateVisualizer
                                visualizerType="two_pointers_array"
                                patternTag={`${sortDemoAlgo} Pass Mechanics`}
                                problemTitle={sortDemoAlgo}
                                examples={[{ input: 'arr = [29, 10, 14, 37, 13]', output: '[10, 13, 14, 29, 37]' }]}
                              />
                            </div>
                          )}
                        </div>
                      )}
                      {lesson.id === 'topic-1-sorting-divide-conquer' && (
                        <div className="mt-3 rounded-xl border border-blue-200/80 bg-blue-50/40 p-3 dark:border-blue-400/25 dark:bg-blue-500/10">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                              Divide &amp; Conquer Dry-Run
                            </span>
                            <button
                              type="button"
                              onClick={() => setShowDcSortDryRun((v) => !v)}
                              className="rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-blue-700"
                            >
                              {showDcSortDryRun ? 'Hide Visualizer' : 'Launch Dry-Run'}
                            </button>
                          </div>
                          {showDcSortDryRun && (
                            <div className="mt-3 space-y-2.5">
                              <div className="flex flex-wrap gap-1.5">
                                {(['Merge Sort', 'Quick Sort'] as const).map((algo) => (
                                  <button
                                    key={algo}
                                    type="button"
                                    onClick={() => setDcSortDemoAlgo(algo)}
                                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                                      dcSortDemoAlgo === algo
                                        ? 'bg-blue-600 text-white'
                                        : 'border border-slate-200 bg-white text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200'
                                    }`}
                                  >
                                    {algo}
                                  </button>
                                ))}
                              </div>
                              <StateVisualizer
                                visualizerType="two_pointers_array"
                                patternTag={`${dcSortDemoAlgo} Partition & Merge`}
                                problemTitle={dcSortDemoAlgo}
                                examples={[{ input: 'arr = [38, 27, 43, 3, 9, 82]', output: '[3, 9, 27, 38, 43, 82]' }]}
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-white/10">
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

                      {lesson.bridgeProblemIds.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {lesson.bridgeProblemIds.map((pid) => (
                            <button
                              key={pid}
                              type="button"
                              onClick={() => onOpenProblem(pid, 'pattern')}
                              className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-100 dark:border-blue-400/30 dark:bg-blue-500/15 dark:text-blue-200"
                            >
                              Practice: {problemTitleMap.get(pid) ?? pid} →
                            </button>
                          ))}
                        </div>
                      )}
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
              className="mt-3 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
            >
              Reset Filters
            </button>
          </div>
        ) : isGlobalFilterActive ? (
          <div className="mt-3 divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200/80 dark:divide-white/5 dark:border-white/10">
            {displayedProblems.map(renderProblemRow)}
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            {stagedGroups.map((stage) => {
              const stageKey = `${selectedTopic}-${stage.id}`;
              const isCollapsed = Boolean(collapsedStages[stageKey]);
              const stageSolved = stage.problems.filter((p) => {
                const st = progress[p.problem_id]?.status;
                return st === 'solved_independently' || st === 'solved_with_hint';
              }).length;

              return (
                <div
                  key={stageKey}
                  className="overflow-hidden rounded-xl border border-slate-200/80 dark:border-white/10"
                >
                  <button
                    type="button"
                    onClick={() => toggleStage(stageKey)}
                    className="flex w-full items-center justify-between gap-3 bg-slate-50/90 px-4 py-2.5 text-left transition hover:bg-slate-100/80 dark:bg-[#0B101B] dark:hover:bg-white/[0.04]"
                  >
                    <div className="flex items-center gap-2">
                      {isCollapsed ? (
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      )}
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                          {stage.title}
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {stage.subtitle}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 tabular-nums dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                      {stageSolved}/{stage.problems.length}
                    </span>
                  </button>

                  {!isCollapsed && (
                    <div className="divide-y divide-slate-100 border-t border-slate-200/80 bg-white dark:divide-white/5 dark:border-white/10 dark:bg-[#0F1624]">
                      {stage.problems.map(renderProblemRow)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

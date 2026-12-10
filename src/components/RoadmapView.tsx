import { useEffect, useMemo, useRef } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Circle,
  Layers,
  Play,
  Search,
  X,
} from 'lucide-react';
import type {
  ProblemRecord,
  UserProblemProgress,
  WeekCurriculum,
} from '@shared/types';
import type { StudioSection } from './ProblemStudio';

interface RoadmapViewProps {
  weeks: WeekCurriculum[];
  problems: ProblemRecord[];
  displayedProblems: ProblemRecord[];
  progress: Record<string, UserProblemProgress>;
  topicThemeMap: Map<number, string>;
  selectedTopic: number;
  studioOpen: boolean;
  isGlobalFilterActive: boolean;
  top100Only: boolean;
  difficultyFilter: 'Easy' | 'Medium' | 'Hard' | null;
  searchQuery: string;
  onToggleTop100: () => void;
  onChangeDifficulty: (diff: 'Easy' | 'Medium' | 'Hard' | null) => void;
  onChangeSearch: (query: string) => void;
  onResetFilters: () => void;
  onSelectTopic: (topic: number) => void;
  onOpenProblem: (problemId: string, initialSection?: StudioSection) => void;
  onOpenCheatSheet: (sheetId: 'week-1' | 'week-6' | 'week-12') => void;
}

export function RoadmapView({
  weeks,
  problems,
  displayedProblems,
  progress,
  topicThemeMap,
  selectedTopic,
  studioOpen,
  isGlobalFilterActive,
  top100Only,
  difficultyFilter,
  searchQuery,
  onToggleTop100,
  onChangeDifficulty,
  onChangeSearch,
  onResetFilters,
  onSelectTopic,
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
      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-2xs">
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

        <div className="relative min-w-[240px] flex-1">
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

        {/* FULL-WIDTH PROBLEM LIST */}
        {displayedProblems.length === 0 ? (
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
              const isSolved = status === 'solved_independently' || status === 'solved_with_hint';

              return (
                <div
                  key={prob.problem_id}
                  className="group flex flex-col gap-3 rounded-xl px-2 py-3.5 transition hover:bg-slate-50/80 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <span
                      title={isSolved ? 'Solved' : 'Unsolved'}
                      className="mt-0.5 shrink-0"
                    >
                      {isSolved ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Circle className="h-4 w-4 text-slate-300" />
                      )}
                    </span>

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

                    {isSolved && (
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
                      className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                    >
                      <Play className="h-3 w-3 fill-current" />
                      Solve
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

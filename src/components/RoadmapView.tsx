import { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  ExternalLink,
  Flame,
  HelpCircle,
  Play,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import type {
  ProblemRecord,
  ProblemStatus,
  UserProblemProgress,
  WeekCurriculum,
} from '@shared/types';
import type { SpacedRepetitionItem } from '../api';

interface RoadmapViewProps {
  weeks: WeekCurriculum[];
  problems: ProblemRecord[];
  progress: Record<string, UserProblemProgress>;
  spacedRepetition: SpacedRepetitionItem[];
  selectedWeek: number;
  onSelectWeek: (week: number) => void;
  onOpenProblem: (
    problemId: string,
    initialTab?: 'learn' | 'walkthrough' | 'code' | 'interview' | 'mentor'
  ) => void;
  onOpenCheatSheet: (sheetId: 'week-1' | 'week-6' | 'week-12') => void;
  onUpdateStatus: (problemId: string, status: ProblemStatus) => void;
}

const STATUS_ORDER: ProblemStatus[] = [
  'unsolved',
  'solved_with_hint',
  'solved_independently',
  'needs_revision',
];

const STATUS_META: Record<
  ProblemStatus,
  { label: string; shortLabel: string; pillClass: string }
> = {
  unsolved: {
    label: 'Unsolved — click to change status',
    shortLabel: 'Todo',
    pillClass: 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300',
  },
  solved_independently: {
    label: 'Solved — click to change status',
    shortLabel: 'Solved',
    pillClass: 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
  },
  solved_with_hint: {
    label: 'Solved with hint — click to change status',
    shortLabel: 'With Hint',
    pillClass: 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100',
  },
  needs_revision: {
    label: 'Marked for revision — click to change status',
    shortLabel: 'Revise',
    pillClass: 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100',
  },
};

export function RoadmapView({
  weeks,
  problems,
  progress,
  spacedRepetition,
  selectedWeek,
  onSelectWeek,
  onOpenProblem,
  onOpenCheatSheet,
  onUpdateStatus,
}: RoadmapViewProps) {
  const [lastMinuteOnly, setLastMinuteOnly] = useState(false);
  const [quotaFilter, setQuotaFilter] = useState<'all' | 'core' | 'stretch'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'Easy' | 'Medium' | 'Hard'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFullMap, setShowFullMap] = useState(false);

  const activeWeekObj = weeks.find((w) => w.week_number === selectedWeek) ?? weeks[0];

  const weekStats = useMemo(() => {
    const map = new Map<
      number,
      { solvedCore: number; totalCore: number; solvedAll: number; totalAll: number }
    >();
    for (const w of weeks) {
      map.set(w.week_number, { solvedCore: 0, totalCore: 0, solvedAll: 0, totalAll: 0 });
    }
    for (const p of problems) {
      const s = map.get(p.week_number);
      if (!s) continue;
      const st = progress[p.problem_id]?.status ?? 'unsolved';
      const solved = st === 'solved_independently' || st === 'solved_with_hint';
      s.totalAll++;
      if (solved) s.solvedAll++;
      if (p.is_must_do) {
        s.totalCore++;
        if (solved) s.solvedCore++;
      }
    }
    return map;
  }, [weeks, problems, progress]);

  const filteredProblems = useMemo(() => {
    return problems.filter((p) => {
      if (!lastMinuteOnly && !searchQuery.trim() && p.week_number !== selectedWeek) return false;
      if (lastMinuteOnly && !p.is_last_minute_100) return false;
      if (quotaFilter === 'core' && !p.is_must_do) return false;
      if (quotaFilter === 'stretch' && p.is_must_do) return false;
      if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          p.title.toLowerCase().includes(q) ||
          p.pattern_tag.toLowerCase().includes(q) ||
          p.company_tags.some((c) => c.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [problems, selectedWeek, lastMinuteOnly, quotaFilter, difficultyFilter, searchQuery]);

  const lm100Count = useMemo(
    () => problems.filter((p) => p.is_last_minute_100).length,
    [problems]
  );

  const dueRevisions = useMemo(
    () => spacedRepetition.filter((r) => r.is_due_now).slice(0, 4),
    [spacedRepetition]
  );

  const cycleStatus = (problemId: string, current: ProblemStatus) => {
    const next = STATUS_ORDER[(STATUS_ORDER.indexOf(current) + 1) % STATUS_ORDER.length];
    onUpdateStatus(problemId, next);
  };

  return (
    <div className="space-y-4">
      {/* Unified Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setLastMinuteOnly((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              lastMinuteOnly
                ? 'border-blue-300 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
            }`}
          >
            <Flame className={`h-3.5 w-3.5 ${lastMinuteOnly ? 'text-blue-600' : 'text-slate-400'}`} />
            <span>Top {lm100Count} Revision</span>
            <span
              className={`h-2 w-2 rounded-full ${
                lastMinuteOnly ? 'bg-blue-600' : 'bg-slate-300'
              }`}
            />
          </button>

          <button
            onClick={() => setShowFullMap((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-blue-600" />
            {showFullMap ? 'Compact Rail' : 'All Modules'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search problem, pattern, company..."
              className="w-60 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Tier Segmented Pill Control */}
          <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'core', label: 'Core' },
                { id: 'stretch', label: 'Stretch' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => setQuotaFilter(t.id)}
                className={`rounded-md px-2.5 py-1 font-medium transition ${
                  quotaFilter === t.id
                    ? 'bg-white text-blue-600 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Difficulty Segmented Pill Control */}
          <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs">
            {(
              [
                { id: 'all', label: 'Any Level' },
                { id: 'Easy', label: 'Easy' },
                { id: 'Medium', label: 'Med' },
                { id: 'Hard', label: 'Hard' },
              ] as const
            ).map((d) => (
              <button
                key={d.id}
                onClick={() => setDifficultyFilter(d.id)}
                className={`rounded-md px-2.5 py-1 font-medium transition ${
                  difficultyFilter === d.id
                    ? 'bg-white text-blue-600 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Compact Topic Progression Rail */}
      <section className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Curriculum Topics
          </span>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {problems.length} Problems
          </span>
        </div>

        <div
          className={
            showFullMap
              ? 'grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6'
              : 'flex gap-2 overflow-x-auto pb-1.5'
          }
        >
          {weeks.map((w) => {
            const st = weekStats.get(w.week_number) ?? {
              solvedCore: 0,
              totalCore: 10,
              solvedAll: 0,
              totalAll: 15,
            };
            const isSelected = w.week_number === selectedWeek && !lastMinuteOnly;
            const pct = st.totalAll > 0 ? Math.round((st.solvedAll / st.totalAll) * 100) : 0;

            return (
              <button
                key={w.week_number}
                onClick={() => {
                  setLastMinuteOnly(false);
                  onSelectWeek(w.week_number);
                }}
                className={`group flex min-w-[164px] shrink-0 flex-col justify-between rounded-lg border p-2.5 text-left transition ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50/70 ring-1 ring-blue-500/20'
                    : 'border-slate-200 bg-slate-50/60 hover:border-blue-200 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span
                    className={`font-semibold tabular-nums ${
                      isSelected ? 'text-blue-700' : 'text-slate-500'
                    }`}
                  >
                    {String(w.week_number).padStart(2, '0')}
                  </span>
                  <span className="font-mono text-slate-500 tabular-nums">
                    {st.solvedAll}/{st.totalAll}
                  </span>
                </div>
                <p
                  className={`mt-1 line-clamp-1 text-xs font-medium ${
                    isSelected ? 'text-slate-900' : 'text-slate-700'
                  }`}
                >
                  {w.theme}
                </p>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full transition-all ${
                      pct > 0 ? 'bg-blue-600' : isSelected ? 'bg-blue-400' : 'bg-slate-300'
                    }`}
                    style={{ width: `${Math.max(pct, isSelected ? 8 : 0)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Split Topic Workspace */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left 8 Cols: Active Topic Problem List */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                {lastMinuteOnly
                  ? `Top ${lm100Count} High-Yield Problems`
                  : searchQuery.trim()
                    ? `Search Results`
                    : activeWeekObj?.theme}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                {filteredProblems.length} problems
              </p>
            </div>

            {!lastMinuteOnly && !searchQuery.trim() && activeWeekObj && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs">
                  <Users className="h-3.5 w-3.5 text-blue-600" />
                  <span className="font-medium text-slate-700">
                    {activeWeekObj.weekend_mentor_focus}
                  </span>
                </div>
                {activeWeekObj.cheat_sheet_id && (
                  <button
                    onClick={() => onOpenCheatSheet(activeWeekObj.cheat_sheet_id!)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Reference Sheet
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="divide-y divide-slate-100">
            {filteredProblems.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                No problems match your current filters.
              </div>
            ) : (
              filteredProblems.map((prob) => {
                const status: ProblemStatus = progress[prob.problem_id]?.status ?? 'unsolved';
                const meta = STATUS_META[status];

                return (
                  <div
                    key={prob.problem_id}
                    className="group flex flex-col gap-2.5 py-3 transition hover:bg-slate-50/80 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <button
                        onClick={() => cycleStatus(prob.problem_id, status)}
                        title={meta.label}
                        className="mt-0.5 shrink-0 text-slate-400 transition hover:text-blue-600"
                      >
                        {status === 'solved_independently' ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : status === 'solved_with_hint' ? (
                          <HelpCircle className="h-4 w-4 text-amber-500" />
                        ) : status === 'needs_revision' ? (
                          <RotateCcw className="h-4 w-4 text-rose-500" />
                        ) : (
                          <Circle className="h-4 w-4 text-slate-300" />
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => onOpenProblem(prob.problem_id, 'learn')}
                            className="text-left text-sm font-medium text-slate-900 transition group-hover:text-blue-600"
                          >
                            {prob.title}
                          </button>
                          <span className="rounded-md border border-blue-100 bg-blue-50/70 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                            {prob.pattern_tag}
                          </span>
                          {!prob.is_must_do && (
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                              Stretch
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                          {prob.pattern_trigger}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 pl-7 sm:pl-0">
                      <button
                        onClick={() => cycleStatus(prob.problem_id, status)}
                        title={meta.label}
                        className={`rounded-md border px-2 py-1 text-[11px] font-medium transition ${meta.pillClass}`}
                      >
                        {meta.shortLabel}
                      </button>

                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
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
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white shadow-2xs transition hover:bg-blue-700"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        Solve
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right 4 Cols: Lessons + Due for Revision */}
        <div className="space-y-4 lg:col-span-4">
          {activeWeekObj && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Lessons
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 tabular-nums">
                  <Clock className="h-3.5 w-3.5" />
                  {activeWeekObj.micro_lessons.reduce((acc, l) => acc + l.durationMinutes, 0)} min
                </span>
              </div>

              <div className="mt-3 space-y-2.5">
                {activeWeekObj.micro_lessons.map((lesson) => (
                  <a
                    key={lesson.id}
                    href={lesson.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block rounded-lg border border-slate-200 bg-slate-50/70 p-3 transition hover:border-blue-300 hover:bg-blue-50/30"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-xs font-semibold text-slate-900">{lesson.title}</h3>
                      <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{lesson.summary}</p>
                    <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-500">
                      <span className="rounded bg-white px-1.5 py-0.5 font-medium text-slate-700 ring-1 ring-slate-200">
                        {lesson.type === 'video' ? 'Video' : 'Visual Guide'}
                      </span>
                      <span className="tabular-nums">{lesson.durationMinutes} min</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Compact Due for Revision Widget */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Due for Revision
              </span>
              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 tabular-nums">
                {spacedRepetition.filter((r) => r.is_due_now).length} Due
              </span>
            </div>

            {dueRevisions.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">
                All caught up. Problems solved with hints appear here for review.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {dueRevisions.map((rev) => (
                  <div
                    key={rev.problem_id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-slate-900">{rev.title}</p>
                      <p className="text-[11px] text-slate-500">{rev.pattern_tag}</p>
                    </div>
                    <button
                      onClick={() => onOpenProblem(rev.problem_id, 'code')}
                      className="shrink-0 rounded-md bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-700"
                    >
                      Re-solve
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  ExternalLink,
  Flame,
  HelpCircle,
  Lightbulb,
  Play,
  RotateCcw,
  Search,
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
    label: 'Todo — click to cycle status',
    shortLabel: 'Todo',
    pillClass: 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300',
  },
  solved_independently: {
    label: 'Solved independently — click to cycle status',
    shortLabel: 'Solved',
    pillClass: 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
  },
  solved_with_hint: {
    label: 'Solved with hint (review due) — click to cycle status',
    shortLabel: 'With Hint • 3d review',
    pillClass: 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100',
  },
  needs_revision: {
    label: 'Needs revision — click to cycle status',
    shortLabel: 'Revise • 3d review',
    pillClass: 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100',
  },
};

const LESSONS_STORAGE_KEY = 'dsa_completed_lessons_v1';

function loadCompletedLessons(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(LESSONS_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Record<string, boolean>;
  } catch {
    // ignore storage failures
  }
  return { 'w1-l1': true, 'w2-l1': true };
}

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
  const [top100Only, setTop100Only] = useState(false);
  const [quotaFilter, setQuotaFilter] = useState<'all' | 'core' | 'stretch'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'Easy' | 'Medium' | 'Hard'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [completedLessons, setCompletedLessons] = useState<Record<string, boolean>>(
    loadCompletedLessons
  );

  const activeTopic = weeks.find((w) => w.week_number === selectedWeek) ?? weeks[0];

  const toggleLessonDone = (lessonId: string) => {
    setCompletedLessons((prev) => {
      const next = { ...prev, [lessonId]: !prev[lessonId] };
      try {
        localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const topicProblems = useMemo(
    () => problems.filter((p) => p.week_number === selectedWeek),
    [problems, selectedWeek]
  );

  // Automatic Topic Gap Diagnostics & Actionable Suggestions
  const topicDiagnostics = useMemo(() => {
    if (!activeTopic) return { suggestions: [] };

    const reviewNeeded = topicProblems.filter((p) => {
      const st = progress[p.problem_id]?.status ?? 'unsolved';
      return st === 'solved_with_hint' || st === 'needs_revision';
    });
    const todoCore = topicProblems.filter(
      (p) => (progress[p.problem_id]?.status ?? 'unsolved') === 'unsolved' && p.is_must_do
    );
    const todoStretch = topicProblems.filter(
      (p) => (progress[p.problem_id]?.status ?? 'unsolved') === 'unsolved' && !p.is_must_do
    );
    const unwatchedLessons = activeTopic.micro_lessons.filter((l) => !completedLessons[l.id]);

    const suggestions: Array<{
      label: string;
      detail: string;
      priority: 'high' | 'medium';
      targetProblem?: ProblemRecord;
    }> = [];

    if (reviewNeeded.length > 0) {
      const first = reviewNeeded[0];
      suggestions.push({
        label: `Re-solve ${reviewNeeded.length} hint-assisted problem${reviewNeeded.length > 1 ? 's' : ''} solo`,
        detail: `"${first.title}" (${first.pattern_tag}) needs an independent pass without hints.`,
        priority: 'high',
        targetProblem: first,
      });
    }

    if (unwatchedLessons.length > 0) {
      const firstLesson = unwatchedLessons[0];
      suggestions.push({
        label: `Complete ${unwatchedLessons.length} pending concept lesson${unwatchedLessons.length > 1 ? 's' : ''}`,
        detail: `"${firstLesson.title}" (${firstLesson.durationMinutes} min) covers this topic's core cues.`,
        priority: 'medium',
      });
    }

    if (todoCore.length > 0) {
      const firstCore = todoCore[0];
      suggestions.push({
        label: `Finish ${todoCore.length} remaining Core problem${todoCore.length > 1 ? 's' : ''}`,
        detail: `Next up: "${firstCore.title}" (${firstCore.pattern_tag}).`,
        priority: 'high',
        targetProblem: firstCore,
      });
    } else if (todoStretch.length > 0) {
      const firstStretch = todoStretch[0];
      suggestions.push({
        label: `Advance to ${todoStretch.length} Stretch problem${todoStretch.length > 1 ? 's' : ''}`,
        detail: `Core baseline complete! Try "${firstStretch.title}" for deeper product prep.`,
        priority: 'medium',
        targetProblem: firstStretch,
      });
    }

    return { suggestions };
  }, [activeTopic, topicProblems, progress, completedLessons]);

  const filteredProblems = useMemo(() => {
    return problems.filter((p) => {
      if (!top100Only && !searchQuery.trim() && p.week_number !== selectedWeek) return false;
      if (top100Only && !p.is_last_minute_100) return false;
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
  }, [problems, selectedWeek, top100Only, quotaFilter, difficultyFilter, searchQuery]);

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
      {/* Mobile-only compact topic switcher (Desktop uses sticky Left Sidebar) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 md:hidden">
        {weeks.map((w) => (
          <button
            key={w.week_number}
            onClick={() => {
              setTop100Only(false);
              onSelectWeek(w.week_number);
            }}
            className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              w.week_number === selectedWeek
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            {String(w.week_number).padStart(2, '0')} • {w.theme}
          </button>
        ))}
      </div>

      {/* Unified Filter Bar (No redundant All Modules button) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-2xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTop100Only((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              top100Only
                ? 'border-blue-300 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Flame className={`h-3.5 w-3.5 ${top100Only ? 'text-blue-600' : 'text-slate-400'}`} />
            <span>Top {lm100Count} Revision</span>
            <span
              className={`h-2 w-2 rounded-full ${
                top100Only ? 'bg-blue-600' : 'bg-slate-300'
              }`}
            />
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
              className="w-60 rounded-xl border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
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
                className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                  quotaFilter === t.id
                    ? 'bg-white text-blue-600 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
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
                className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                  difficultyFilter === d.id
                    ? 'bg-white text-blue-600 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Auto-Detected Topic Gaps & Improvement Suggestions Banner */}
      {!top100Only && !searchQuery.trim() && activeTopic && topicDiagnostics.suggestions.length > 0 && (
        <section className="rounded-2xl border border-amber-200/90 bg-gradient-to-r from-amber-50/80 via-white to-blue-50/50 p-4 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                <Lightbulb className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Topic Gaps &amp; Improvement Suggestions • {String(activeTopic.week_number).padStart(2, '0')}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Live analysis of hint usage, unfinished core problems, and pending lessons
                </p>
              </div>
            </div>

            {topicDiagnostics.suggestions[0]?.targetProblem && (
              <button
                onClick={() =>
                  onOpenProblem(topicDiagnostics.suggestions[0].targetProblem!.problem_id, 'code')
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                Fix Top Gap Now
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
            {topicDiagnostics.suggestions.map((sug, i) => (
              <div
                key={i}
                className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-3"
              >
                <div>
                  <span
                    className={`inline-block rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                      sug.priority === 'high'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {sug.priority === 'high' ? 'Action Needed' : 'Recommended'}
                  </span>
                  <p className="mt-1.5 text-xs font-bold text-slate-800">{sug.label}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{sug.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Split Topic Workspace */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left 8 Cols: Active Topic Problem List */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs xl:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-600 tabular-nums">
                  {top100Only
                    ? `TOP ${lm100Count}`
                    : searchQuery.trim()
                      ? 'SEARCH'
                      : `TOPIC ${String(activeTopic?.week_number ?? 1).padStart(2, '0')}`}
                </span>
                <span>•</span>
                <span className="tabular-nums">{filteredProblems.length} problems</span>
              </div>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
                {top100Only
                  ? `Top ${lm100Count} High-Yield Problems`
                  : searchQuery.trim()
                    ? 'Search Results'
                    : activeTopic?.theme}
              </h2>
            </div>

            {!top100Only && !searchQuery.trim() && activeTopic && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                  <Users className="h-3.5 w-3.5 text-blue-600" />
                  <span>{activeTopic.weekend_mentor_focus}</span>
                </div>
                {activeTopic.cheat_sheet_id && (
                  <button
                    onClick={() => onOpenCheatSheet(activeTopic.cheat_sheet_id!)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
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
                const isReview = status === 'solved_with_hint' || status === 'needs_revision';

                return (
                  <div
                    key={prob.problem_id}
                    className="group flex flex-col gap-2.5 py-3.5 transition hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <button
                        onClick={() => cycleStatus(prob.problem_id, status)}
                        title={meta.label}
                        className="mt-0.5 shrink-0 transition hover:scale-110"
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
                            className="text-left text-sm font-bold text-slate-800 transition group-hover:text-blue-600"
                          >
                            {prob.title}
                          </button>
                          <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-600">
                            {prob.pattern_tag}
                          </span>
                          {!prob.is_must_do && (
                            <span className="rounded-md bg-purple-50 px-1.5 py-0.5 text-[10px] font-bold text-purple-700">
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
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${meta.pillClass}`}
                      >
                        {meta.shortLabel}
                      </button>

                      <span
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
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
                        className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs transition ${
                          isReview
                            ? 'bg-amber-600 hover:bg-amber-700'
                            : 'bg-blue-600 hover:bg-blue-700'
                        }`}
                      >
                        <Play className="h-3 w-3 fill-current" />
                        {isReview ? 'Re-solve' : 'Solve'}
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
        <div className="space-y-5 xl:col-span-4">
          {activeTopic && (
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Lessons
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 tabular-nums">
                  <Clock className="h-3.5 w-3.5" />
                  {activeTopic.micro_lessons.reduce((acc, l) => acc + l.durationMinutes, 0)} min
                </span>
              </div>

              <div className="mt-3.5 space-y-3">
                {activeTopic.micro_lessons.map((lesson) => {
                  const isDone = Boolean(completedLessons[lesson.id]);
                  return (
                    <div
                      key={lesson.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 transition hover:border-blue-300 hover:bg-white"
                    >
                      <a
                        href={lesson.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-start justify-between gap-2 group/link"
                      >
                        <h4 className="text-xs font-bold leading-snug text-slate-800 group-hover/link:text-blue-600">
                          {lesson.title}
                        </h4>
                        <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      </a>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                        {lesson.summary}
                      </p>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-semibold text-slate-700">
                            {lesson.type === 'video' ? 'Video' : 'Visual Guide'}
                          </span>
                          <span className="text-slate-400 tabular-nums">
                            {lesson.durationMinutes} min
                          </span>
                        </div>
                        <button
                          onClick={() => toggleLessonDone(lesson.id)}
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold transition ${
                            isDone
                              ? 'text-emerald-600 hover:text-emerald-700'
                              : 'text-amber-600 hover:text-amber-700'
                          }`}
                        >
                          {isDone ? (
                            <>
                              <CheckCheck className="h-3.5 w-3.5" />
                              Done
                            </>
                          ) : (
                            'Pending • Mark Done'
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Due for Revision
              </span>
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-600 tabular-nums">
                {spacedRepetition.filter((r) => r.is_due_now).length} Due
              </span>
            </div>

            {dueRevisions.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">
                All caught up. Problems solved with hints appear here for review.
              </p>
            ) : (
              <div className="mt-3.5 space-y-2.5">
                {dueRevisions.map((rev) => (
                  <div
                    key={rev.problem_id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-800">{rev.title}</p>
                      <p className="truncate text-[11px] text-slate-500">{rev.pattern_tag}</p>
                    </div>
                    <button
                      onClick={() => onOpenProblem(rev.problem_id, 'code')}
                      className="shrink-0 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-700"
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

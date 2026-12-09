import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Flame,
  GitBranch,
  Lightbulb,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import type {
  ProblemRecord,
  ProblemStatus,
  UserProblemProgress,
  WeekCurriculum,
} from '@shared/types';

interface RoadmapViewProps {
  weeks: WeekCurriculum[];
  problems: ProblemRecord[];
  progress: Record<string, UserProblemProgress>;
  selectedWeek: number;
  onSelectWeek: (week: number) => void;
  onOpenProblem: (problemId: string) => void;
  onOpenCheatSheet: (sheetId: 'week-1' | 'week-6' | 'week-12') => void;
  onUpdateStatus: (problemId: string, status: ProblemStatus) => void;
}

const STATUS_META: Record<
  ProblemStatus,
  { label: string; badgeClass: string; icon: typeof CheckCircle2 }
> = {
  unsolved: {
    label: 'Unsolved',
    badgeClass: 'border-slate-700 bg-slate-800/80 text-slate-400',
    icon: AlertCircle,
  },
  solved_independently: {
    label: 'Solved Independently',
    badgeClass: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    icon: CheckCircle2,
  },
  solved_with_hint: {
    label: 'Solved w/ Hint',
    badgeClass: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
    icon: Lightbulb,
  },
  needs_revision: {
    label: 'Needs Revision',
    badgeClass: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
    icon: RotateCcw,
  },
};

export function RoadmapView({
  weeks,
  problems,
  progress,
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
  const [showSkillTree, setShowSkillTree] = useState(true);

  const activeWeekObj = weeks.find((w) => w.week_number === selectedWeek) ?? weeks[0];

  const weekStats = useMemo(() => {
    const map = new Map<number, { solvedCore: number; totalCore: number; solvedAll: number; totalAll: number }>();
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
      if (lastMinuteOnly && quotaFilter === 'all' && searchQuery.trim() === '') {
        // When Last Minute 100 filter is on, allow viewing across selected week or all weeks
      }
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

  const lm100Count = useMemo(() => problems.filter((p) => p.is_last_minute_100).length, [problems]);

  return (
    <div className="space-y-6">
      {/* Top Filter & Mode Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setLastMinuteOnly((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              lastMinuteOnly
                ? 'border-amber-500/60 bg-amber-500/20 text-amber-200 shadow-sm shadow-amber-500/10'
                : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Flame className="h-4 w-4 text-amber-400" />
            Last Minute {lm100Count} Mode {lastMinuteOnly ? '(Active: All Weeks)' : ''}
          </button>

          <button
            onClick={() => setShowSkillTree((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
          >
            <GitBranch className="h-3.5 w-3.5 text-indigo-400" />
            {showSkillTree ? 'Hide Skill Tree' : 'Show Skill Tree'}
          </button>

          <button
            onClick={() =>
              onOpenCheatSheet(
                activeWeekObj?.cheat_sheet_id ??
                  (selectedWeek >= 11 ? 'week-12' : selectedWeek >= 6 ? 'week-6' : 'week-1')
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Concept &amp; Syntax Cheat Sheet
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search problem, pattern, company..."
              className="w-60 rounded-xl border border-slate-700 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <select
            value={quotaFilter}
            onChange={(e) => setQuotaFilter(e.target.value as 'all' | 'core' | 'stretch')}
            className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">Core + Stretch (15/wk)</option>
            <option value="core">Must-Do Core Only (10/wk)</option>
            <option value="stretch">Stretch Only (5/wk)</option>
          </select>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as 'all' | 'Easy' | 'Medium' | 'Hard')}
            className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </div>

      {/* 12-Week Dependency Skill Tree */}
      {showSkillTree && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                12-Week Pattern Skill Tree (80/20 Placement Roadmap)
              </h2>
              <p className="text-xs text-slate-400">
                120 Must-Do Core + 60 Stretch problems • Click any week to jump into its lessons &amp; pattern set
              </p>
            </div>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
              ~15–18 hrs/week
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {weeks.map((w) => {
              const st = weekStats.get(w.week_number) ?? {
                solvedCore: 0,
                totalCore: 10,
                solvedAll: 0,
                totalAll: 15,
              };
              const isSelected = w.week_number === selectedWeek && !lastMinuteOnly;
              const corePct = st.totalCore > 0 ? Math.round((st.solvedCore / st.totalCore) * 100) : 0;

              return (
                <button
                  key={w.week_number}
                  onClick={() => {
                    setLastMinuteOnly(false);
                    onSelectWeek(w.week_number);
                  }}
                  className={`group flex flex-col justify-between rounded-xl border p-3 text-left transition ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-500/15 ring-1 ring-indigo-500/40'
                      : 'border-slate-800 bg-slate-950/70 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                        Week {w.week_number}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {st.solvedAll}/{st.totalAll}
                      </span>
                    </div>
                    <div className="mt-1 line-clamp-2 text-xs font-semibold text-slate-100">
                      {w.theme}
                    </div>
                    {w.unlock_dependencies.length > 0 && (
                      <div className="mt-1 text-[10px] text-slate-500">
                        Prereq: W{w.unlock_dependencies.join(', W')}
                      </div>
                    )}
                  </div>

                  <div className="mt-2.5">
                    <div className="mb-1 flex items-center justify-between text-[10px] text-slate-400">
                      <span>Core</span>
                      <span>{corePct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all"
                        style={{ width: `${corePct}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Week Banner & 80/20 Micro-Lessons */}
      {!lastMinuteOnly && !searchQuery.trim() && activeWeekObj && (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-indigo-500/20 px-2 py-0.5 text-xs font-bold text-indigo-300">
                    WEEK {activeWeekObj.week_number}
                  </span>
                  <span className="text-xs text-slate-400">
                    {activeWeekObj.problem_quota.core} Core + {activeWeekObj.problem_quota.stretch} Stretch •{' '}
                    {activeWeekObj.estimated_hours}
                  </span>
                </div>
                <h2 className="mt-1.5 text-xl font-bold text-slate-100">{activeWeekObj.theme}</h2>
              </div>
              {activeWeekObj.cheat_sheet_id && (
                <button
                  onClick={() => onOpenCheatSheet(activeWeekObj.cheat_sheet_id!)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Week {activeWeekObj.week_number} Cheat Sheet
                </button>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {activeWeekObj.core_patterns.map((pat) => (
                <span
                  key={pat}
                  className="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-[11px] text-slate-300"
                >
                  {pat}
                </span>
              ))}
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-indigo-500/25 bg-indigo-950/30 p-3">
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
              <div className="text-xs">
                <span className="font-semibold text-indigo-200">Weekend Mentor Class Focus: </span>
                <span className="text-slate-300">{activeWeekObj.weekend_mentor_focus}</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                80/20 Concept Micro-Lessons
              </h3>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                <Clock className="h-3 w-3" />
                {activeWeekObj.micro_lessons.reduce((acc, l) => acc + l.durationMinutes, 0)}m / 45m cap
              </span>
            </div>
            <div className="mt-3 space-y-2.5">
              {activeWeekObj.micro_lessons.map((lesson) => (
                <a
                  key={lesson.id}
                  href={lesson.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-xl border border-slate-800 bg-slate-950/70 p-3 transition hover:border-indigo-500/50 hover:bg-slate-950"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-100">{lesson.title}</span>
                    <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{lesson.summary}</p>
                  <div className="mt-1.5 flex items-center gap-2 text-[10px] font-medium text-indigo-300">
                    <span>{lesson.type === 'video' ? 'Whiteboard Video' : 'Visual Guide'}</span>
                    <span>•</span>
                    <span>{lesson.durationMinutes} min</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Problem List Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-indigo-400" />
            <h3 className="text-sm font-semibold text-slate-100">
              {lastMinuteOnly
                ? `Last Minute ${lm100Count} High-Yield Sheet`
                : searchQuery.trim()
                  ? 'Search Results Across 180-Problem Sheet'
                  : `Week ${selectedWeek} Practice Sheet`}
            </h3>
            <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-300">
              {filteredProblems.length} problems
            </span>
          </div>
        </div>

        <div className="divide-y divide-slate-800/80">
          {filteredProblems.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-400">
              No problems match your current filters.
            </div>
          ) : (
            filteredProblems.map((prob) => {
              const prog = progress[prob.problem_id];
              const status: ProblemStatus = prog?.status ?? 'unsolved';
              const meta = STATUS_META[status];
              const StatusIcon = meta.icon;

              return (
                <div
                  key={prob.problem_id}
                  className="flex flex-col gap-3 px-5 py-3.5 transition hover:bg-slate-800/35 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] text-slate-500">W{prob.week_number}</span>
                      <button
                        onClick={() => onOpenProblem(prob.problem_id)}
                        className="text-left text-sm font-semibold text-slate-100 hover:text-indigo-300"
                      >
                        {prob.title}
                      </button>

                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                          prob.difficulty === 'Easy'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : prob.difficulty === 'Medium'
                              ? 'bg-amber-500/15 text-amber-300'
                              : 'bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        {prob.difficulty}
                      </span>

                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                          prob.is_must_do
                            ? 'bg-indigo-500/15 text-indigo-300'
                            : 'bg-purple-500/15 text-purple-300'
                        }`}
                      >
                        {prob.is_must_do ? 'Must-Do Core' : 'Stretch'}
                      </span>

                      {prob.is_last_minute_100 && (
                        <span className="inline-flex items-center gap-0.5 rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                          <Flame className="h-2.5 w-2.5" />
                          LM-100
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="rounded bg-slate-800/90 px-2 py-0.5 text-[11px] text-cyan-300">
                        Pattern Clue: {prob.pattern_tag}
                      </span>
                      <span className="truncate text-[11px] text-slate-500">
                        {prob.company_tags.slice(0, 4).join(' • ')}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className={`inline-flex items-center rounded-lg border p-1 ${meta.badgeClass}`} title={meta.label}>
                      <StatusIcon className="h-3.5 w-3.5" />
                    </span>
                    <select
                      value={status}
                      onChange={(e) => onUpdateStatus(prob.problem_id, e.target.value as ProblemStatus)}
                      className={`rounded-lg border px-2 py-1 text-[11px] font-medium focus:outline-none ${meta.badgeClass}`}
                      title="4-State Progress Status"
                    >
                      <option value="unsolved" className="bg-slate-900 text-slate-200">
                        Unsolved
                      </option>
                      <option value="solved_independently" className="bg-slate-900 text-emerald-300">
                        Solved Independently
                      </option>
                      <option value="solved_with_hint" className="bg-slate-900 text-amber-300">
                        Solved w/ Hint (SR Queue)
                      </option>
                      <option value="needs_revision" className="bg-slate-900 text-rose-300">
                        Needs Revision (SR Queue)
                      </option>
                    </select>

                    <button
                      onClick={() => onOpenProblem(prob.problem_id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
                    >
                      <Play className="h-3 w-3 fill-current" />
                      Studio
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

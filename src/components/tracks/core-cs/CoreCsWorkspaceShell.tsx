'use client';

import { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Download,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import { computeCoreCsRadarAndSummary } from '@/lib/core-cs/radar';
import type { CoreCsWorkspaceBundle } from '@/lib/queries/core-cs';
import type {
  CoreCsDifficulty,
  CoreCsDomain,
  CoreCsLmnSheet,
  CoreCsProblem,
  UserCoreCsProgress,
} from '@/modules/core-cs/types';
import { CoreCsStudioModal } from '@/components/studio/core-cs/CoreCsStudioModal';
import { SixAxisRadarCard } from './SixAxisRadarCard';

const DOMAINS: CoreCsDomain[] = ['OOPs', 'DBMS', 'SQL', 'OS', 'CN', 'Git'];
const DIFFICULTIES: CoreCsDifficulty[] = ['Easy', 'Moderate', 'Difficult'];

export function CoreCsWorkspaceShell({
  initialData,
}: {
  initialData: CoreCsWorkspaceBundle;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [progress, setProgress] = useState<Record<string, UserCoreCsProgress>>(
    initialData.progress
  );

  // Global cross-week filters
  const [searchQuery, setSearchQuery] = useState('');
  const [dueRevisionOnly, setDueRevisionOnly] = useState(false);
  const [domainFilter, setDomainFilter] = useState<CoreCsDomain | null>(null);
  const [difficultyFilter, setDifficultyFilter] = useState<CoreCsDifficulty | null>(null);

  // Studio & LMN Drawer
  const [activeProblemId, setActiveProblemId] = useState<string | null>(null);
  const [lmnOpen, setLmnOpen] = useState(false);
  const [activeLmnId, setActiveLmnId] =
    useState<CoreCsLmnSheet['id']>('lmn-oops-solid');

  const schemaMap = useMemo(
    () => new Map(initialData.schemas.map((s) => [s.schema_seed_id, s])),
    [initialData.schemas]
  );

  const { radar, summary } = useMemo(
    () => computeCoreCsRadarAndSummary(initialData.problems, progress),
    [initialData.problems, progress]
  );

  const dueIds = useMemo(() => {
    const nowMs = Date.now();
    const set = new Set<string>();
    for (const [id, p] of Object.entries(progress)) {
      if (p.next_revision_due && new Date(p.next_revision_due).getTime() <= nowMs) {
        set.add(id);
      }
    }
    return set;
  }, [progress]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    dueRevisionOnly ||
    domainFilter !== null ||
    difficultyFilter !== null;

  const displayedProblems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialData.problems.filter((p) => {
      if (!hasActiveFilters && p.week_number !== selectedWeek) return false;
      if (dueRevisionOnly && !dueIds.has(p.problem_id)) return false;
      if (domainFilter && p.domain !== domainFilter) return false;
      if (difficultyFilter && p.difficulty !== difficultyFilter) return false;
      if (q) {
        const hay = `${p.topic} ${p.domain} ${p.interview_hook} ${p.company_tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    difficultyFilter,
    domainFilter,
    dueIds,
    dueRevisionOnly,
    hasActiveFilters,
    initialData.problems,
    searchQuery,
    selectedWeek,
  ]);

  const activeWeekObj =
    initialData.weeks.find((w) => w.week_number === selectedWeek) ?? initialData.weeks[0];

  const activeProblemIdx = displayedProblems.findIndex(
    (p) => p.problem_id === activeProblemId
  );
  const activeProblem: CoreCsProblem | null =
    activeProblemId
      ? initialData.problems.find((p) => p.problem_id === activeProblemId) ?? null
      : null;

  const activeLmnSheet =
    initialData.lmnSheets.find((s) => s.id === activeLmnId) ?? initialData.lmnSheets[0];

  const handleDownloadLmn = (sheet: CoreCsLmnSheet) => {
    const blob = new Blob([sheet.markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sheet.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1560px] space-y-4 px-5 py-5">
      {/* Sub-Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle Core CS sidebar"
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
          >
            {sidebarOpen ? (
              <PanelLeftClose className="h-4 w-4" />
            ) : (
              <PanelLeftOpen className="h-4 w-4" />
            )}
          </button>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              Core CS, Live SQL &amp; Git Engineering Studio
            </h1>
            <p className="text-xs text-slate-500">
              In-browser SQL sandbox, OOP SOLID refactors, visual Git DAG CLI &amp; OS/CN drills
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 tabular-nums">
            <Terminal className="h-3.5 w-3.5 text-blue-600" />
            {summary.masteredCount}/{summary.totalProblems} Mastered ({summary.masteredPct}%)
          </span>

          <button
            type="button"
            onClick={() => {
              setActiveLmnId(activeWeekObj.lmn_sheet_id);
              setLmnOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <BookOpen className="h-3.5 w-3.5 text-blue-600" />
            Last-Minute Notes (LMNs)
          </button>
        </div>
      </div>

      {/* Global Filter Bar */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-2xs">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search SQL topic, SOLID pattern, Git command, OS/CN..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pr-8 pl-8 text-xs text-slate-800 outline-none focus:border-blue-500 focus:bg-white"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setDueRevisionOnly((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold tabular-nums ${
            dueRevisionOnly
              ? 'border-amber-400 bg-amber-50 text-amber-900'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5 text-amber-600" />
          Due Revision ({dueIds.size})
        </button>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-0.5">
          {DOMAINS.map((dom) => {
            const active = domainFilter === dom;
            return (
              <button
                key={dom}
                type="button"
                onClick={() => setDomainFilter(active ? null : dom)}
                className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
                  active ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-white'
                }`}
              >
                {dom}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-0.5">
          {DIFFICULTIES.map((diff) => {
            const active = difficultyFilter === diff;
            return (
              <button
                key={diff}
                type="button"
                onClick={() => setDifficultyFilter(active ? null : diff)}
                className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
                  active ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-white'
                }`}
              >
                {diff}
              </button>
            );
          })}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setDueRevisionOnly(false);
              setDomainFilter(null);
              setDifficultyFilter(null);
            }}
            className="px-2 text-xs font-semibold text-blue-600 hover:underline"
          >
            Reset
          </button>
        )}
      </div>

      {/* 2-Zone Body */}
      <div className="flex flex-col gap-5 lg:flex-row">
        {sidebarOpen && (
          <aside className="shrink-0 space-y-4 lg:w-64">
            <div className="space-y-1 rounded-2xl border border-slate-200/90 bg-white p-2.5">
              <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                6-Week Curriculum
              </div>
              {initialData.weeks.map((wk) => {
                const active = !hasActiveFilters && wk.week_number === selectedWeek;
                const wkProblems = initialData.problems.filter(
                  (p) => p.week_number === wk.week_number
                );
                const done = wkProblems.filter(
                  (p) => progress[p.problem_id]?.status === 'mastered'
                ).length;
                const hasDue = wkProblems.some((p) => dueIds.has(p.problem_id));

                return (
                  <button
                    key={wk.week_number}
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setDueRevisionOnly(false);
                      setDomainFilter(null);
                      setDifficultyFilter(null);
                      setSelectedWeek(wk.week_number);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                      active
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span className="truncate">{wk.title}</span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      {hasDue && <span className="h-2 w-2 rounded-full bg-amber-500" />}
                      {active && (
                        <span className="text-[11px] font-bold tabular-nums text-blue-600">
                          {done}/{wkProblems.length}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <SixAxisRadarCard radar={radar} />
          </aside>
        )}

        <section className="min-w-0 flex-1 space-y-3">
          {/* 1-Line Next Focus Gap Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-2 text-xs">
            <div className="flex items-center gap-2 font-medium text-amber-900">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-600" />
              <span>
                {summary.weakestDomain
                  ? `Next Focus: ${summary.weakestDomain.domain} (${summary.weakestDomain.mastered}/${summary.weakestDomain.total} mastered) • ${activeWeekObj.title}`
                  : activeWeekObj.title}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveLmnId(activeWeekObj.lmn_sheet_id);
                setLmnOpen(true);
              }}
              className="font-semibold text-blue-700 hover:underline"
            >
              Download LMN Sheet
            </button>
          </div>

          {/* Problems Card */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  {hasActiveFilters ? 'Filtered Core CS Queue' : activeWeekObj.title}
                </h2>
                <p className="text-xs text-slate-500">
                  {hasActiveFilters
                    ? 'Matching SQL, OOP, Git DAG, and OS/CN drills'
                    : activeWeekObj.subtitle}
                </p>
              </div>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 tabular-nums">
                {displayedProblems.length} items
              </span>
            </div>

            {displayedProblems.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-500">
                No Core CS items match your current filters.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {displayedProblems.map((p) => {
                  const prog = progress[p.problem_id];
                  const isDue = dueIds.has(p.problem_id);

                  return (
                    <div
                      key={p.problem_id}
                      className="flex flex-col justify-between gap-3 px-5 py-3.5 transition hover:bg-slate-50/70 sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="mt-0.5 shrink-0">
                          {prog?.status === 'mastered' ? (
                            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />
                          ) : prog ? (
                            <RotateCcw className="h-4.5 w-4.5 text-amber-500" />
                          ) : (
                            <Circle className="h-4.5 w-4.5 text-slate-300" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900">
                              {p.topic}
                            </span>
                            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                              {p.domain}
                            </span>
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                              {p.sandbox_type === 'multi_engine_sql'
                                ? 'Live SQL'
                                : p.sandbox_type === 'judge0_oops'
                                  ? 'OOP Code'
                                  : p.sandbox_type === 'git_dag_cli'
                                    ? 'Git DAG'
                                    : 'Scenario'}
                            </span>
                            {isDue && (
                              <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                Review Due
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {p.interview_hook}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <span
                          className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold ${
                            p.difficulty === 'Easy'
                              ? 'bg-emerald-50 text-emerald-700'
                              : p.difficulty === 'Moderate'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {p.difficulty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveProblemId(p.problem_id)}
                          className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          <Play className="h-3 w-3" />
                          {prog ? 'Re-open' : 'Launch'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      {activeProblem && (
        <CoreCsStudioModal
          problem={activeProblem}
          schema={
            activeProblem.schema_seed_id
              ? schemaMap.get(activeProblem.schema_seed_id) ?? null
              : null
          }
          progress={progress[activeProblem.problem_id]}
          hasPrev={activeProblemIdx > 0}
          hasNext={
            activeProblemIdx >= 0 && activeProblemIdx < displayedProblems.length - 1
          }
          onPrev={() => {
            if (activeProblemIdx > 0) {
              setActiveProblemId(displayedProblems[activeProblemIdx - 1]!.problem_id);
            }
          }}
          onNext={() => {
            if (activeProblemIdx >= 0 && activeProblemIdx < displayedProblems.length - 1) {
              setActiveProblemId(displayedProblems[activeProblemIdx + 1]!.problem_id);
            }
          }}
          onBack={() => setActiveProblemId(null)}
          onOpenLmnDrawer={() => {
            setActiveLmnId(activeWeekObj.lmn_sheet_id);
            setLmnOpen(true);
          }}
          onProgressUpdated={(updated) => {
            setProgress((prev) => ({ ...prev, [updated.problem_id]: updated }));
          }}
        />
      )}

      {lmnOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[1px]">
          <div className="flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Last-Minute Notes (LMN) Drawer
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadLmn(activeLmnSheet)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download .MD
                </button>
                <button
                  type="button"
                  onClick={() => setLmnOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex gap-1.5 overflow-x-auto border-b border-slate-200 bg-slate-50 px-5 py-2.5">
              {initialData.lmnSheets.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveLmnId(s.id)}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    s.id === activeLmnSheet.id
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  {s.domain_tag}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <h4 className="text-base font-bold text-slate-900">{activeLmnSheet.title}</h4>
              <p className="text-xs text-slate-500">{activeLmnSheet.subtitle}</p>
              <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800">
                {activeLmnSheet.markdown}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

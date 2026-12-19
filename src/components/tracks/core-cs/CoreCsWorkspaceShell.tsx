'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Boxes,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Code2,
  Compass,
  Cpu,
  Download,
  GitBranch,
  Globe,
  GraduationCap,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Terminal,
  Workflow,
  X,
} from 'lucide-react';
import {
  CoreCsMarkdown,
  renderInlineMarkdown,
} from '@/components/tracks/core-cs/studio-tabs/CoreCsMarkdown';
import {
  CoreCsStudioModal,
  type CoreCsStudioTab,
} from '@/components/tracks/core-cs/CoreCsStudioModal';
import { computeCoreCsRadarAndSummary } from '@/lib/core-cs/radar';
import type { CoreCsWorkspaceBundle } from '@/lib/queries/core-cs';
import {
  CORE_CS_DOMAINS,
  CORE_CS_PILLARS,
  CORE_CS_PROGRESSION_LEVELS,
  getLmnSheetIdForDomain,
  getProgressionLevelForProblem,
  normalizeCoreCsDomain,
} from '@/modules/core-cs/data/pillars';
import type {
  CoreCsDifficulty,
  CoreCsDomain,
  CoreCsLmnSheet,
  CoreCsProblem,
  CoreCsProgressionLevel,
  UserCoreCsProgress,
} from '@/modules/core-cs/types';
import { SixAxisRadarCard } from './SixAxisRadarCard';

const DIFFICULTIES: CoreCsDifficulty[] = ['Easy', 'Moderate', 'Difficult'];
type StatusFilter = 'all' | 'todo' | 'mastered' | 'review';

const LEVEL_ORDER: Record<CoreCsProgressionLevel, number> = {
  Foundation: 0,
  Core: 1,
  'Interview / Advanced': 2,
};

function getPillarIcon(domain: CoreCsDomain) {
  if (domain === 'DBMS') return Compass;
  if (domain === 'CN') return Globe;
  if (domain === 'OS') return Cpu;
  if (domain === 'Git') return GitBranch;
  if (domain === 'System Design') return Boxes;
  return Code2;
}

function getProgressionBadgeClasses(level: CoreCsProgressionLevel): string {
  if (level === 'Foundation') {
    return 'border-emerald-200 bg-emerald-50 text-emerald-700';
  }
  if (level === 'Core') {
    return 'border-blue-200 bg-blue-50 text-blue-700';
  }
  return 'border-indigo-200 bg-indigo-50 text-indigo-700';
}

function getSandboxBadgeLabel(type: CoreCsProblem['sandbox_type']): string {
  if (type === 'multi_engine_sql') return 'Live SQL';
  if (type === 'judge0_oops') return 'Code Lab';
  if (type === 'git_dag_cli') return 'Git DAG CLI';
  return 'Concept & Drill';
}

export function CoreCsWorkspaceShell({
  initialData,
}: {
  initialData: CoreCsWorkspaceBundle;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [progress, setProgress] = useState<Record<string, UserCoreCsProgress>>(
    initialData.progress
  );

  // Segregated 6-Pillar, Progression, Status & Difficulty Filters
  const [domainFilter, setDomainFilter] = useState<CoreCsDomain | null>(null);
  const [progressionFilter, setProgressionFilter] =
    useState<CoreCsProgressionLevel | null>(null);
  const [difficultyFilter, setDifficultyFilter] =
    useState<CoreCsDifficulty | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Concept Primer preview toggle + Studio Modal & LMN Handbook Drawer
  const [primerExpanded, setPrimerExpanded] = useState(true);
  const [studioState, setStudioState] = useState<{
    problemId: string;
    initialTab: CoreCsStudioTab;
    sessionKey: number;
  } | null>(null);
  const [lmnOpen, setLmnOpen] = useState(false);
  const [activeLmnId, setActiveLmnId] = useState<CoreCsLmnSheet['id']>(
    initialData.lmnSheets[0]?.id ?? 'lmn-dbms'
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const targetProblemId = new URLSearchParams(window.location.search).get('problemId');
    if (!targetProblemId) return;
    const found = initialData.problems.find((p) => p.problem_id === targetProblemId);
    if (found) {
      setDomainFilter(normalizeCoreCsDomain(found.domain));
      setStudioState({
        problemId: found.problem_id,
        initialTab: 'sandbox',
        sessionKey: 1,
      });
    }
  }, [initialData.problems]);

  const schemaMap = useMemo(
    () => new Map(initialData.schemas.map((s) => [s.schema_seed_id, s])),
    [initialData.schemas]
  );

  const { radar, summary } = useMemo(
    () => computeCoreCsRadarAndSummary(initialData.problems, progress),
    [initialData.problems, progress]
  );

  const pillarStatsMap = useMemo(() => {
    const map = new Map<CoreCsDomain, { total: number; mastered: number; pct: number }>();
    for (const point of radar) {
      map.set(point.domain, {
        total: point.total,
        mastered: point.mastered,
        pct: point.pct,
      });
    }
    return map;
  }, [radar]);

  const activePillarMeta = useMemo(
    () =>
      domainFilter
        ? CORE_CS_PILLARS.find((p) => p.domain === domainFilter) ?? null
        : null,
    [domainFilter]
  );

  const activePillarSheet = useMemo(() => {
    if (!activePillarMeta) return null;
    return (
      initialData.lmnSheets.find((s) => s.id === activePillarMeta.lmn_sheet_id) ??
      null
    );
  }, [activePillarMeta, initialData.lmnSheets]);

  const selectPillar = (domain: CoreCsDomain | null) => {
    setDomainFilter(domain);
    if (domain) {
      setActiveLmnId(getLmnSheetIdForDomain(domain));
      setPrimerExpanded(true);
    }
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    domainFilter !== null ||
    progressionFilter !== null ||
    difficultyFilter !== null ||
    statusFilter !== 'all';

  const displayedProblems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = initialData.problems.filter((p) => {
      const canonicalDomain = normalizeCoreCsDomain(p.domain);
      const level = getProgressionLevelForProblem(p);
      const prog = progress[p.problem_id];

      if (domainFilter && canonicalDomain !== domainFilter) return false;
      if (progressionFilter && level !== progressionFilter) return false;
      if (difficultyFilter && p.difficulty !== difficultyFilter) return false;

      if (statusFilter === 'todo' && prog?.status === 'mastered') return false;
      if (statusFilter === 'mastered' && prog?.status !== 'mastered') return false;
      if (
        statusFilter === 'review' &&
        prog?.status !== 'needs_revision' &&
        prog?.status !== 'passed_with_hint'
      ) {
        return false;
      }

      if (q) {
        const hay = `${p.topic} ${canonicalDomain} ${level} ${p.interview_hook} ${p.concept_explanation_md ?? ''} ${p.company_tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    // Always surface Foundation -> Core -> Interview / Advanced cleanly within pillar
    return filtered.sort((a, b) => {
      if (domainFilter || a.week_number === b.week_number) {
        const levelDiff =
          LEVEL_ORDER[getProgressionLevelForProblem(a)] -
          LEVEL_ORDER[getProgressionLevelForProblem(b)];
        if (levelDiff !== 0) return levelDiff;
      }
      return a.week_number - b.week_number;
    });
  }, [
    difficultyFilter,
    domainFilter,
    initialData.problems,
    progress,
    progressionFilter,
    searchQuery,
    statusFilter,
  ]);

  // Group by progression level when viewing a single pillar
  const groupedByLevel = useMemo(() => {
    if (!domainFilter) return null;
    const groups = new Map<CoreCsProgressionLevel, CoreCsProblem[]>();
    for (const lvl of CORE_CS_PROGRESSION_LEVELS) {
      groups.set(lvl, []);
    }
    for (const p of displayedProblems) {
      const lvl = getProgressionLevelForProblem(p);
      groups.get(lvl)?.push(p);
    }
    return CORE_CS_PROGRESSION_LEVELS.map((lvl) => ({
      level: lvl,
      items: groups.get(lvl) ?? [],
    })).filter((g) => g.items.length > 0);
  }, [displayedProblems, domainFilter]);

  // Group by pillar cleanly when viewing All 6 Pillars
  const groupedByPillar = useMemo(() => {
    if (domainFilter) return null;
    return CORE_CS_DOMAINS.map((domain) => {
      const meta = CORE_CS_PILLARS.find((p) => p.domain === domain)!;
      const items = displayedProblems
        .filter((p) => normalizeCoreCsDomain(p.domain) === domain)
        .sort(
          (a, b) =>
            LEVEL_ORDER[getProgressionLevelForProblem(a)] -
            LEVEL_ORDER[getProgressionLevelForProblem(b)]
        );
      return { meta, items };
    }).filter((g) => g.items.length > 0);
  }, [displayedProblems, domainFilter]);

  const activePillarLevelCounts = useMemo(() => {
    if (!domainFilter) return null;
    const pillarItems = initialData.problems.filter(
      (p) => normalizeCoreCsDomain(p.domain) === domainFilter
    );
    return CORE_CS_PROGRESSION_LEVELS.map((lvl) => {
      const items = pillarItems.filter(
        (p) => getProgressionLevelForProblem(p) === lvl
      );
      const mastered = items.filter(
        (p) => progress[p.problem_id]?.status === 'mastered'
      ).length;
      return { level: lvl, total: items.length, mastered };
    });
  }, [domainFilter, initialData.problems, progress]);

  const nextRecommendedProblem = useMemo(() => {
    const targetDomain = domainFilter ?? summary.weakestDomain?.domain ?? null;
    const pool = initialData.problems
      .filter((p) =>
        targetDomain ? normalizeCoreCsDomain(p.domain) === targetDomain : true
      )
      .sort(
        (a, b) =>
          LEVEL_ORDER[getProgressionLevelForProblem(a)] -
          LEVEL_ORDER[getProgressionLevelForProblem(b)]
      );
    return (
      pool.find((p) => progress[p.problem_id]?.status === 'needs_revision') ??
      pool.find((p) => !progress[p.problem_id]) ??
      pool.find((p) => progress[p.problem_id]?.status !== 'mastered') ??
      pool[0] ??
      null
    );
  }, [domainFilter, initialData.problems, progress, summary.weakestDomain]);

  const orderedDisplayedProblems = useMemo(() => {
    if (groupedByLevel && groupedByLevel.length > 0) {
      return groupedByLevel.flatMap((g) => g.items);
    }
    if (groupedByPillar && groupedByPillar.length > 0) {
      return groupedByPillar.flatMap((g) => g.items);
    }
    return displayedProblems;
  }, [displayedProblems, groupedByLevel, groupedByPillar]);

  const activeProblemIdx = studioState
    ? orderedDisplayedProblems.findIndex(
        (p) => p.problem_id === studioState.problemId
      )
    : -1;
  const activeProblem: CoreCsProblem | null = studioState
    ? initialData.problems.find((p) => p.problem_id === studioState.problemId) ?? null
    : null;

  const activeLmnSheet =
    initialData.lmnSheets.find((s) => s.id === activeLmnId) ??
    initialData.lmnSheets[0];

  const openProblemStudio = (problemId: string, initialTab: CoreCsStudioTab) => {
    setStudioState((prev) => ({
      problemId,
      initialTab,
      sessionKey: (prev?.sessionKey ?? 0) + 1,
    }));
  };

  const handleDownloadLmn = (sheet: CoreCsLmnSheet) => {
    const blob = new Blob([sheet.markdown], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sheet.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderProblemRow = (p: CoreCsProblem) => {
    const prog = progress[p.problem_id];
    const level = getProgressionLevelForProblem(p);

    return (
      <div
        key={p.problem_id}
        className="flex flex-col justify-between gap-3 px-5 py-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-center"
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
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-sm font-semibold text-slate-900">
                {p.topic}
              </span>
              <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                {p.domain}
              </span>
              <span
                className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${getProgressionBadgeClasses(
                  level
                )}`}
              >
                {level}
              </span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                {getSandboxBadgeLabel(p.sandbox_type)}
              </span>
              {p.concept_diagram && (
                <span className="hidden items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 sm:inline-flex">
                  <Workflow className="h-2.5 w-2.5 text-indigo-600" />
                  Diagram + Example
                </span>
              )}
              {prog?.status === 'needs_revision' && (
                <span className="rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                  Needs Review
                </span>
              )}
              {prog?.status === 'passed_with_hint' && (
                <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                  Hinted
                </span>
              )}
            </div>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
              {renderInlineMarkdown(p.interview_hook)}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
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
            onClick={() => openProblemStudio(p.problem_id, 'concept')}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <BookOpen className="h-3.5 w-3.5 text-blue-600" />
            Study Concept
          </button>
          <button
            type="button"
            onClick={() => openProblemStudio(p.problem_id, 'sandbox')}
            className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Play className="h-3 w-3" />
            {prog ? 'Practice Again' : 'Practice'}
          </button>
        </div>
      </div>
    );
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
              Track 04: 6-Pillar Core CS Studio
            </h1>
            <p className="text-xs text-slate-500">
              Structured Foundation-to-Interview concepts, handbooks &amp; sandboxes across DBMS, CN, OS, Git, System Design, and OOPs
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 tabular-nums">
            <Terminal className="h-3.5 w-3.5 text-blue-600" />
            {summary.masteredCount}/{summary.totalProblems} Mastered (
            {summary.masteredPct}%)
          </span>

          <button
            type="button"
            onClick={() => {
              if (domainFilter) {
                setActiveLmnId(getLmnSheetIdForDomain(domainFilter));
              }
              setLmnOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <BookOpen className="h-3.5 w-3.5 text-blue-600" />
            6 Pillar Concept Handbooks
          </button>
        </div>
      </div>

      {/* Segregated 6-Pillar Selector Cards */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        <button
          type="button"
          onClick={() => selectPillar(null)}
          className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition ${
            domainFilter === null
              ? 'border-blue-600 bg-blue-50/70 shadow-2xs'
              : 'border-slate-200/90 bg-white hover:border-blue-300 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-900">All 6 Pillars</span>
            <Layers className="h-3.5 w-3.5 text-blue-600" />
          </div>
          <p className="mt-1 line-clamp-2 text-[11px] text-slate-500">
            Complete placement sequence across all CS fundamentals
          </p>
          <div className="mt-2.5 flex items-center justify-between text-[11px] font-bold tabular-nums text-blue-700">
            <span>
              {summary.masteredCount}/{summary.totalProblems} mastered
            </span>
            <span>{summary.masteredPct}%</span>
          </div>
        </button>

        {CORE_CS_PILLARS.map((pillar) => {
          const stat = pillarStatsMap.get(pillar.domain) ?? {
            total: 0,
            mastered: 0,
            pct: 0,
          };
          const selected = domainFilter === pillar.domain;
          const PillarIcon = getPillarIcon(pillar.domain);
          return (
            <button
              key={pillar.id}
              type="button"
              onClick={() => selectPillar(selected ? null : pillar.domain)}
              className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition ${
                selected
                  ? 'border-blue-600 bg-blue-50/70 shadow-2xs'
                  : 'border-slate-200/90 bg-white hover:border-blue-300 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <PillarIcon className="h-3.5 w-3.5 text-blue-600" />
                  {pillar.domain}
                </span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-slate-700">
                  {stat.mastered}/{stat.total}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-[11px] text-slate-500">
                {pillar.description}
              </p>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all"
                  style={{ width: `${stat.pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Global Search, Progression Level & Difficulty Filter Bar */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-2xs">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search concept, formula, SQL join, TCP, deadlock, SOLID, CAP theorem..."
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

        {/* Progression Tier Filter */}
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-0.5">
          <button
            type="button"
            onClick={() => setProgressionFilter(null)}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
              progressionFilter === null
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:bg-white'
            }`}
          >
            All Levels
          </button>
          {CORE_CS_PROGRESSION_LEVELS.map((lvl) => {
            const active = progressionFilter === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setProgressionFilter(active ? null : lvl)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:bg-white'
                }`}
              >
                {lvl}
              </button>
            );
          })}
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-0.5">
          {(
            [
              { id: 'all', label: 'All Status' },
              { id: 'todo', label: 'Todo' },
              { id: 'review', label: 'Review' },
              { id: 'mastered', label: 'Mastered' },
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStatusFilter(st.id)}
              className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
                statusFilter === st.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-white'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        {/* Difficulty Filter */}
        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-0.5">
          {DIFFICULTIES.map((diff) => {
            const active = difficultyFilter === diff;
            return (
              <button
                key={diff}
                type="button"
                onClick={() => setDifficultyFilter(active ? null : diff)}
                className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:bg-white'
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
              setDomainFilter(null);
              setProgressionFilter(null);
              setDifficultyFilter(null);
              setStatusFilter('all');
            }}
            className="px-2 text-xs font-semibold text-blue-600 hover:underline"
          >
            Reset All
          </button>
        )}
      </div>

      {/* 2-Zone Body */}
      <div className="flex flex-col gap-5 lg:flex-row">
        {sidebarOpen && (
          <aside className="shrink-0 space-y-4 lg:w-64">
            <div className="space-y-1 rounded-2xl border border-slate-200/90 bg-white p-2.5">
              <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                6-Pillar Curriculum
              </div>
              <button
                type="button"
                onClick={() => selectPillar(null)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                  domainFilter === null
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span>All 6 CS Pillars</span>
                <span className="text-[11px] font-bold tabular-nums text-blue-600">
                  {summary.totalProblems}
                </span>
              </button>

              {CORE_CS_PILLARS.map((pillar) => {
                const active = domainFilter === pillar.domain;
                const stat = pillarStatsMap.get(pillar.domain) ?? {
                  total: 0,
                  mastered: 0,
                  pct: 0,
                };
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => selectPillar(pillar.domain)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                      active
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span className="truncate">{pillar.title}</span>
                    <span className="shrink-0 text-[11px] font-bold tabular-nums text-slate-500">
                      {stat.mastered}/{stat.total}
                    </span>
                  </button>
                );
              })}
            </div>

            <SixAxisRadarCard
              radar={radar}
              activeDomain={domainFilter}
              onSelectDomain={(dom) =>
                selectPillar(domainFilter === dom ? null : dom)
              }
            />
          </aside>
        )}

        <section className="min-w-0 flex-1 space-y-3">
          {/* Next Focus Gap Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2 font-medium text-amber-900">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-600" />
              <span>
                {summary.dueRevisionsCount > 0
                  ? `${summary.dueRevisionsCount} spaced-repetition review${summary.dueRevisionsCount > 1 ? 's' : ''} due • `
                  : ''}
                {summary.weakestDomain
                  ? `Recommended Next Focus: ${summary.weakestDomain.domain} (${summary.weakestDomain.mastered}/${summary.weakestDomain.total} mastered)`
                  : 'All 6 pillars on track — continue Foundation -> Core -> Interview sequence'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {nextRecommendedProblem && (
                <button
                  type="button"
                  onClick={() =>
                    openProblemStudio(nextRecommendedProblem.problem_id, 'concept')
                  }
                  className="font-bold text-blue-700 hover:underline"
                >
                  Study Next: {nextRecommendedProblem.topic.slice(0, 32)}
                  {nextRecommendedProblem.topic.length > 32 ? '…' : ''}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (domainFilter) {
                    setActiveLmnId(getLmnSheetIdForDomain(domainFilter));
                  }
                  setLmnOpen(true);
                }}
                className="font-semibold text-slate-700 hover:underline"
              >
                Open Concept Handbook
              </button>
            </div>
          </div>

          {/* Inline Pillar Concept Guide & Learning Path when a specific Pillar is selected */}
          {activePillarMeta && activePillarSheet && (
            <div className="overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-2xs">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 bg-blue-50/50 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-blue-600" />
                    <h2 className="text-sm font-bold text-slate-900">
                      {activePillarMeta.title} — Structured Study Path
                    </h2>
                    <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                      {activePillarMeta.domain}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {activePillarMeta.description}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-blue-800">
                    Interview Focus: {activePillarMeta.interviewFocus}
                  </p>

                  {activePillarLevelCounts && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {activePillarLevelCounts.map((tier, idx) => {
                        const activeTier = progressionFilter === tier.level;
                        return (
                          <button
                            key={tier.level}
                            type="button"
                            onClick={() =>
                              setProgressionFilter(activeTier ? null : tier.level)
                            }
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                              activeTier
                                ? 'border-blue-600 bg-blue-600 text-white'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <span>
                              {idx + 1}. {tier.level}
                            </span>
                            <span className="opacity-80 tabular-nums">
                              {tier.mastered}/{tier.total}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveLmnId(activePillarMeta.lmn_sheet_id);
                      setLmnOpen(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Full Handbook Drawer
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrimerExpanded((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {primerExpanded ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" />
                        Hide Concept Primer
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" />
                        Read Concept Primer
                      </>
                    )}
                  </button>
                </div>
              </div>

              {primerExpanded && (
                <div className="max-h-96 overflow-y-auto px-5 py-4">
                  <CoreCsMarkdown content={activePillarSheet.markdown} />
                </div>
              )}
            </div>
          )}

          {/* Problems / Modules Queue */}
          {groupedByLevel && groupedByLevel.length > 0 ? (
            <div className="space-y-4">
              {groupedByLevel.map((group) => (
                <div
                  key={group.level}
                  className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 px-5 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-md border px-2.5 py-0.5 text-[11px] font-bold ${getProgressionBadgeClasses(
                          group.level
                        )}`}
                      >
                        {group.level}
                      </span>
                      <span className="text-xs font-bold text-slate-800">
                        {group.level === 'Foundation'
                          ? 'Step 1: Core Definitions, Intuition & First Examples'
                          : group.level === 'Core'
                            ? 'Step 2: Working Mechanisms, Protocols & Hands-On Practice'
                            : 'Step 3: Edge Cases, Internals & Placement Interview Drills'}
                      </span>
                    </div>
                    <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 tabular-nums">
                      {group.items.length} modules
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {group.items.map(renderProblemRow)}
                  </div>
                </div>
              ))}
            </div>
          ) : groupedByPillar && groupedByPillar.length > 0 ? (
            <div className="space-y-4">
              {groupedByPillar.map(({ meta, items }) => {
                const stat = pillarStatsMap.get(meta.domain) ?? {
                  total: items.length,
                  mastered: 0,
                  pct: 0,
                };
                const PillarIcon = getPillarIcon(meta.domain);
                return (
                  <div
                    key={meta.id}
                    className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
                      <div className="flex items-center gap-2">
                        <PillarIcon className="h-4 w-4 text-blue-600" />
                        <h2 className="text-sm font-bold text-slate-900">
                          {meta.title}
                        </h2>
                        <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                          {meta.domain}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
                          {stat.mastered}/{stat.total} mastered ({items.length} shown)
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveLmnId(meta.lmn_sheet_id);
                            setLmnOpen(true);
                          }}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Handbook
                        </button>
                        <button
                          type="button"
                          onClick={() => selectPillar(meta.domain)}
                          className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
                        >
                          Study Pillar
                        </button>
                      </div>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {items.map(renderProblemRow)}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <Compass className="h-4 w-4 text-blue-600" />
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      {activePillarMeta
                        ? activePillarMeta.title
                        : 'All 6 Core CS Pillars — Foundation to Advanced Sequence'}
                    </h2>
                    <p className="text-xs text-slate-500">
                      Click &ldquo;Study Concept&rdquo; for full notes, diagrams &amp; worked examples, or &ldquo;Practice&rdquo; for interactive labs.
                    </p>
                  </div>
                </div>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 tabular-nums">
                  {displayedProblems.length} modules
                </span>
              </div>

              {displayedProblems.length === 0 ? (
                <div className="p-10 text-center text-xs text-slate-500">
                  No Core CS concept modules match your current filters.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {displayedProblems.map(renderProblemRow)}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {activeProblem && studioState && (
        <CoreCsStudioModal
          key={studioState.sessionKey}
          problem={activeProblem}
          schema={
            activeProblem.schema_seed_id
              ? schemaMap.get(activeProblem.schema_seed_id) ?? null
              : null
          }
          progress={progress[activeProblem.problem_id]}
          initialTab={studioState.initialTab}
          hasPrev={activeProblemIdx > 0}
          hasNext={
            activeProblemIdx >= 0 &&
            activeProblemIdx < orderedDisplayedProblems.length - 1
          }
          onPrev={() => {
            if (activeProblemIdx > 0) {
              setStudioState((prev) =>
                prev
                  ? {
                      ...prev,
                      problemId:
                        orderedDisplayedProblems[activeProblemIdx - 1]!.problem_id,
                    }
                  : null
              );
            }
          }}
          onNext={() => {
            if (
              activeProblemIdx >= 0 &&
              activeProblemIdx < orderedDisplayedProblems.length - 1
            ) {
              setStudioState((prev) =>
                prev
                  ? {
                      ...prev,
                      problemId:
                        orderedDisplayedProblems[activeProblemIdx + 1]!.problem_id,
                    }
                  : null
              );
            }
          }}
          onBack={() => setStudioState(null)}
          onOpenLmnDrawer={() => {
            setActiveLmnId(getLmnSheetIdForDomain(activeProblem.domain));
            setLmnOpen(true);
          }}
          onProgressUpdated={(updated) => {
            setProgress((prev) => ({ ...prev, [updated.problem_id]: updated }));
          }}
        />
      )}

      {lmnOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[1px]">
          <div className="flex h-full w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Core CS Pillar Concept Handbooks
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
                  aria-label="Close handbook drawer"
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
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {s.domain_tag}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <h4 className="text-base font-bold text-slate-900">
                {activeLmnSheet.title}
              </h4>
              <p className="mt-0.5 text-xs text-slate-500">
                {activeLmnSheet.subtitle}
              </p>
              <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
                <CoreCsMarkdown content={activeLmnSheet.markdown} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

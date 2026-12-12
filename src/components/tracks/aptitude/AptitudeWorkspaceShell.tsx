'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import type { PerformanceQuadrant } from '@/lib/aptitude/quadrant-classifier';
import type { AptitudeWorkspaceBundle } from '@/lib/queries/aptitude';
import type {
  AptitudeDifficulty,
  AptitudeQuestion,
  AptitudeQuestionFormat,
  CheatSheetDoc,
  UserAptitudeProgress,
} from '@/modules/aptitude/types';
import { AptitudeFilterBar } from './AptitudeFilterBar';
import { AptitudeStudioModal } from './AptitudeStudioModal';
import { QuickFormulaDrawer } from './tools/QuickFormulaDrawer';

const QUADRANT_BADGE: Record<
  PerformanceQuadrant,
  { label: string; className: string }
> = {
  fast_accurate: {
    label: 'Fast',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  slow_accurate: {
    label: 'Slow',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  silly_mistake: {
    label: 'Silly',
    className: 'bg-orange-50 text-orange-800 border-orange-200',
  },
  concept_gap: {
    label: 'Gap',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export function AptitudeWorkspaceShell({
  initialData,
}: {
  initialData: AptitudeWorkspaceBundle;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [progress, setProgress] = useState<Record<string, UserAptitudeProgress>>(
    initialData.progress
  );

  // Global cross-week filters
  const [searchQuery, setSearchQuery] = useState('');
  const [dueRevisionOnly, setDueRevisionOnly] = useState(false);
  const [companyFilter, setCompanyFilter] = useState('all');
  const [formatFilter, setFormatFilter] = useState<AptitudeQuestionFormat | null>(null);
  const [difficultyFilter, setDifficultyFilter] = useState<AptitudeDifficulty | null>(null);

  // Studio + Formula Drawer state
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [activeSheetId, setActiveSheetId] =
    useState<CheatSheetDoc['id']>('quant-speed-sheet');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const qId = params.get('questionId');
    const filter = params.get('filter');
    const wk = Number(params.get('week'));
    if (filter === 'due_revision') setDueRevisionOnly(true);
    if (!Number.isNaN(wk) && wk >= 1 && wk <= 8) setSelectedWeek(wk);
    if (qId) {
      const found = initialData.questions.find((q) => q.id === qId);
      if (found) {
        setSelectedWeek(found.week_number);
        setActiveQuestionId(found.id);
      }
    }
  }, [initialData.questions]);

  const companies = useMemo(() => {
    const set = new Set<string>();
    for (const q of initialData.questions) {
      for (const c of q.company_tags) set.add(c);
    }
    return Array.from(set).sort();
  }, [initialData.questions]);

  const puzzleMap = useMemo(
    () => new Map(initialData.puzzles.map((p) => [p.puzzle_id, p])),
    [initialData.puzzles]
  );

  const nowMs = Date.now();
  const dueRevisionIds = useMemo(() => {
    const set = new Set<string>();
    for (const [qId, prog] of Object.entries(progress)) {
      if (prog.next_revision_due && new Date(prog.next_revision_due).getTime() <= nowMs) {
        set.add(qId);
      }
    }
    return set;
  }, [nowMs, progress]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    dueRevisionOnly ||
    companyFilter !== 'all' ||
    formatFilter !== null ||
    difficultyFilter !== null;

  const displayedQuestions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return initialData.questions.filter((q) => {
      if (!hasActiveFilters && q.week_number !== selectedWeek) {
        return false;
      }
      if (dueRevisionOnly && !dueRevisionIds.has(q.id)) {
        return false;
      }
      if (companyFilter !== 'all' && !q.company_tags.includes(companyFilter)) {
        return false;
      }
      if (formatFilter && q.question_format !== formatFilter) {
        return false;
      }
      if (difficultyFilter && q.difficulty !== difficultyFilter) {
        return false;
      }
      if (query) {
        const hay =
          `${q.topic} ${q.category} ${q.recognition_cue} ${q.question_text} ${q.company_tags.join(' ')}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [
    companyFilter,
    difficultyFilter,
    dueRevisionIds,
    dueRevisionOnly,
    formatFilter,
    hasActiveFilters,
    initialData.questions,
    searchQuery,
    selectedWeek,
  ]);

  const activeWeekObj =
    initialData.weeks.find((w) => w.week_number === selectedWeek) ?? initialData.weeks[0];

  // Aggregate summary strip counters
  const stats = useMemo(() => {
    const list = Object.values(progress);
    const fast = list.filter((p) => p.latest_quadrant === 'fast_accurate').length;
    const accurate = list.filter(
      (p) => p.latest_quadrant === 'fast_accurate' || p.latest_quadrant === 'slow_accurate'
    ).length;
    const accPct = list.length > 0 ? Math.round((accurate / list.length) * 100) : 0;
    const times = list
      .map((p) => p.last_time_sec)
      .filter((t): t is number => typeof t === 'number' && t > 0);
    const avgSec =
      times.length > 0 ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;
    return { attempted: list.length, fast, accPct, avgSec };
  }, [progress]);

  // Single-line Topic Gap Strip message
  const activeWeekGapSummary = useMemo(() => {
    const wkQuestions = initialData.questions.filter((q) => q.week_number === selectedWeek);
    let slowCount = 0;
    let gapCount = 0;
    for (const q of wkQuestions) {
      const p = progress[q.id];
      if (!p) continue;
      if (p.latest_quadrant === 'slow_accurate') slowCount++;
      if (p.latest_quadrant === 'concept_gap' || p.latest_quadrant === 'silly_mistake') gapCount++;
    }
    if (slowCount > 0) {
      return `${activeWeekObj.title}: ${slowCount} Slow-Accurate drill${slowCount > 1 ? 's' : ''} need shortcut review to clear <${activeWeekObj.target_pace_sec}s.`;
    }
    if (gapCount > 0) {
      return `${activeWeekObj.title}: ${gapCount} drill${gapCount > 1 ? 's' : ''} flagged for concept/reading review.`;
    }
    const fastDone = wkQuestions.filter(
      (q) => progress[q.id]?.latest_quadrant === 'fast_accurate'
    ).length;
    return `${activeWeekObj.title}: ${fastDone}/${wkQuestions.length} mastered inside target pace (${activeWeekObj.target_pace_sec}s).`;
  }, [activeWeekObj, initialData.questions, progress, selectedWeek]);

  const activeQuestionIndex = useMemo(
    () => displayedQuestions.findIndex((q) => q.id === activeQuestionId),
    [activeQuestionId, displayedQuestions]
  );
  const activeQuestion: AptitudeQuestion | null =
    activeQuestionId
      ? initialData.questions.find((q) => q.id === activeQuestionId) ?? null
      : null;

  const handleResetFilters = () => {
    setSearchQuery('');
    setDueRevisionOnly(false);
    setCompanyFilter('all');
    setFormatFilter(null);
    setDifficultyFilter(null);
  };

  return (
    <div className="mx-auto max-w-[1560px] space-y-4 px-5 py-5">
      {/* Sub-header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle weeks sidebar"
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
              Aptitude &amp; Placement Speed Lab
            </h1>
            <p className="text-xs text-slate-500">
              8-week Quant, Logical, DI, Verbal &amp; Pseudocode trainer with 4-quadrant pace telemetry
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 tabular-nums">
            <Zap className="h-3.5 w-3.5 text-emerald-600" />
            {stats.attempted}/{initialData.questions.length} Solved • {stats.accPct}% @{' '}
            {stats.avgSec}s avg
          </span>

          <Link
            href="/tracks/aptitude/cheat-sheets"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <BookOpen className="h-3.5 w-3.5 text-blue-600" />
            Cheat Sheets &amp; 25 Puzzles
          </Link>

          <Link
            href="/tracks/aptitude/simulator/tcs-nqt"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
          >
            <Trophy className="h-3.5 w-3.5" />
            Company Mocks
          </Link>
        </div>
      </div>

      {/* Global Command / Filter Bar */}
      <AptitudeFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        dueRevisionOnly={dueRevisionOnly}
        dueRevisionCount={dueRevisionIds.size}
        onToggleDueRevision={() => setDueRevisionOnly((v) => !v)}
        companyFilter={companyFilter}
        companies={companies}
        onCompanyChange={setCompanyFilter}
        formatFilter={formatFilter}
        onFormatChange={setFormatFilter}
        difficultyFilter={difficultyFilter}
        onDifficultyChange={setDifficultyFilter}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
      />

      {/* 2-Zone Layout */}
      <div className="flex flex-col gap-5 lg:flex-row">
        {sidebarOpen && (
          <aside className="shrink-0 lg:w-64">
            <div className="space-y-1 rounded-2xl border border-slate-200/90 bg-white p-2.5">
              <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                8-Week Roadmap
              </div>
              {initialData.weeks.map((wk) => {
                const active = !hasActiveFilters && wk.week_number === selectedWeek;
                const wkQuestions = initialData.questions.filter(
                  (q) => q.week_number === wk.week_number
                );
                const solvedInWeek = wkQuestions.filter((q) => Boolean(progress[q.id])).length;
                const hasDueInWeek = wkQuestions.some((q) => dueRevisionIds.has(q.id));

                return (
                  <button
                    key={wk.week_number}
                    type="button"
                    onClick={() => {
                      handleResetFilters();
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
                      {hasDueInWeek && (
                        <span
                          title="Reviews due in this week"
                          className="h-2 w-2 rounded-full bg-amber-500"
                        />
                      )}
                      {active && (
                        <span className="text-[11px] font-bold tabular-nums text-blue-600">
                          {solvedInWeek}/{wkQuestions.length}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}

              {/* Quick Company Simulator Links */}
              <div className="mt-3 border-t border-slate-100 pt-3">
                <div className="px-2.5 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Company Simulators
                </div>
                {[
                  { slug: 'tcs-nqt', label: 'TCS NQT (111m)' },
                  { slug: 'infosys-se-dse', label: 'Infosys SE/DSE (110m)' },
                  { slug: 'accenture', label: 'Accenture (90m)' },
                ].map((sim) => (
                  <Link
                    key={sim.slug}
                    href={`/tracks/aptitude/simulator/${sim.slug}`}
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-blue-700"
                  >
                    <span>{sim.label}</span>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        )}

        {/* Fluid Right Workspace */}
        <section className="min-w-0 flex-1 space-y-3">
          {/* Slim 1-Line Gap Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-2 text-xs">
            <div className="flex items-center gap-2 font-medium text-amber-900">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-600" />
              <span>
                {hasActiveFilters
                  ? `Showing ${displayedQuestions.length} matching drills across all 8 weeks`
                  : activeWeekGapSummary}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveSheetId(activeWeekObj.cheat_sheet_id as CheatSheetDoc['id']);
                setFormulaOpen(true);
              }}
              className="font-semibold text-blue-700 hover:underline"
            >
              Open Formula Sheet
            </button>
          </div>

          {/* Drill List Card */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  {hasActiveFilters ? 'Filtered Drill Queue' : activeWeekObj.title}
                </h2>
                <p className="text-xs text-slate-500">
                  {hasActiveFilters
                    ? 'Click any drill to open the timed speed arena'
                    : activeWeekObj.subtitle}
                </p>
              </div>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 tabular-nums">
                {displayedQuestions.length} drills
              </span>
            </div>

            {displayedQuestions.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-semibold text-slate-700">
                  No aptitude drills match the active filters.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-3 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {displayedQuestions.map((q) => {
                  const prog = progress[q.id];
                  const isDue = dueRevisionIds.has(q.id);
                  const quadMeta = prog ? QUADRANT_BADGE[prog.latest_quadrant] : null;

                  return (
                    <div
                      key={q.id}
                      className="flex flex-col justify-between gap-3 px-5 py-3.5 transition hover:bg-slate-50/70 sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="mt-0.5 shrink-0">
                          {prog?.latest_quadrant === 'fast_accurate' ? (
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
                              {q.topic}
                            </span>
                            {hasActiveFilters && (
                              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                                W{q.week_number}
                              </span>
                            )}
                            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                              {q.question_format === 'fub'
                                ? 'FUB'
                                : q.question_format === 'di_set'
                                  ? 'DI Set'
                                  : q.question_format === 'essay'
                                    ? 'Essay'
                                    : q.category}
                            </span>
                            {isDue && (
                              <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                Review Due
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {q.recognition_cue}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <span className="hidden text-[11px] text-slate-400 xl:inline">
                          {q.company_tags.slice(0, 2).join(', ')}
                        </span>

                        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600 tabular-nums">
                          <Clock className="h-3 w-3" />
                          {prog?.last_time_sec ? `${prog.last_time_sec}s` : `${q.target_time_sec}s`}
                        </span>

                        {quadMeta && (
                          <span
                            className={`rounded-lg border px-2 py-0.5 text-[11px] font-bold ${quadMeta.className}`}
                          >
                            {quadMeta.label}
                          </span>
                        )}

                        <span
                          className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold ${
                            q.difficulty === 'Easy'
                              ? 'bg-emerald-50 text-emerald-700'
                              : q.difficulty === 'Moderate'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {q.difficulty}
                        </span>

                        <button
                          type="button"
                          onClick={() => setActiveQuestionId(q.id)}
                          className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                        >
                          <Play className="h-3 w-3" />
                          {prog ? 'Re-solve' : 'Solve'}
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

      {activeQuestion && (
        <AptitudeStudioModal
          question={activeQuestion}
          progress={progress[activeQuestion.id]}
          linkedPuzzle={
            activeQuestion.related_interview_puzzle_id
              ? puzzleMap.get(activeQuestion.related_interview_puzzle_id) ?? null
              : null
          }
          hasPrev={activeQuestionIndex > 0}
          hasNext={
            activeQuestionIndex >= 0 && activeQuestionIndex < displayedQuestions.length - 1
          }
          onPrev={() => {
            if (activeQuestionIndex > 0) {
              setActiveQuestionId(displayedQuestions[activeQuestionIndex - 1]!.id);
            }
          }}
          onNext={() => {
            if (activeQuestionIndex >= 0 && activeQuestionIndex < displayedQuestions.length - 1) {
              setActiveQuestionId(displayedQuestions[activeQuestionIndex + 1]!.id);
            }
          }}
          onBack={() => setActiveQuestionId(null)}
          onOpenCheatSheet={(sheetId) => {
            setActiveSheetId(
              sheetId ?? (activeWeekObj.cheat_sheet_id as CheatSheetDoc['id'])
            );
            setFormulaOpen(true);
          }}
          onProgressUpdated={(updated) => {
            setProgress((prev) => ({ ...prev, [updated.question_id]: updated }));
          }}
        />
      )}

      <QuickFormulaDrawer
        open={formulaOpen}
        activeSheetId={activeSheetId}
        onSelectSheet={setActiveSheetId}
        onClose={() => setFormulaOpen(false)}
      />
    </div>
  );
}

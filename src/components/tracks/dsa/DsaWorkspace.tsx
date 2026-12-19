'use client';

import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { Code2, Database, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { useStudioKeyboard } from '@/hooks/useStudioKeyboard';
import type {
  ProblemRecord,
  ProblemStatus,
  UserProblemProgress,
  WeekCurriculum,
} from '@shared/types';
import {
  fetchCurriculum,
  fetchProblems,
  fetchProgress,
  updateLessonProgress,
  updateProblemProgress,
} from '@/lib/api/dsa-client';
import {
  SIDEBAR_PHASES,
  filterDsaProblems,
  getLessonStorageKey,
  hasActiveGlobalFilter,
  isProblemDueForRevision,
  type CheatSheetId,
  type DsaFilterCriteria,
} from '@/lib/dsa/catalog-utils';
import { CheatSheetDrawer } from './CheatSheetDrawer';
import { RoadmapView } from './RoadmapView';

const ProblemStudio = lazy(() =>
  import('./ProblemStudio').then((m) => ({ default: m.ProblemStudio }))
);

interface DsaWorkspaceProps {
  userId?: string;
  initialWeeks?: WeekCurriculum[];
  initialProblems?: ProblemRecord[];
  initialProgress?: Record<string, UserProblemProgress>;
  initialLessonProgress?: Record<string, boolean>;
  initialDbWarning?: string | null;
}

export function DsaWorkspace({
  userId,
  initialWeeks,
  initialProblems,
  initialProgress,
  initialLessonProgress,
  initialDbWarning = null,
}: DsaWorkspaceProps = {}) {
  const hasInitialData = Boolean(initialWeeks && initialProblems);
  const lessonStorageKey = getLessonStorageKey(userId);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [weeks, setWeeks] = useState<WeekCurriculum[]>(initialWeeks ?? []);
  const [problems, setProblems] = useState<ProblemRecord[]>(initialProblems ?? []);
  const [progress, setProgress] = useState<Record<string, UserProblemProgress>>(
    initialProgress ?? {}
  );
  const [lessonProgress, setLessonProgress] = useState<Record<string, boolean>>(
    initialLessonProgress ?? {}
  );

  const [selectedTopic, setSelectedTopic] = useState<number>(1);
  const [workspaceView, setWorkspaceView] = useState<'problems' | 'lessons'>('problems');

  // Global cross-topic & deep-link filters
  const [top100Only, setTop100Only] = useState(false);
  const [unsolvedOnly, setUnsolvedOnly] = useState(false);
  const [dueRevisionOnly, setDueRevisionOnly] = useState(false);
  const [quotaFilter, setQuotaFilter] = useState<'core' | 'stretch' | null>(null);
  const [difficultyFilter, setDifficultyFilter] = useState<'Easy' | 'Medium' | 'Hard' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [activeProblemId, setActiveProblemId] = useState<string | null>(null);
  const [studioInitialTab, setStudioInitialTab] = useState<'pattern' | 'code'>('pattern');
  const [studioLaunchSeq, setStudioLaunchSeq] = useState(0);
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [cheatSheetId, setCheatSheetId] = useState<CheatSheetId>('foundations');
  const [loading, setLoading] = useState(!hasInitialData);
  const [error, setError] = useState<string | null>(null);
  const [dbWarning, setDbWarning] = useState<string | null>(initialDbWarning);
  const [syncInfoOpen, setSyncInfoOpen] = useState(false);

  const applyDeepLinkParams = useCallback((sourceProblems: ProblemRecord[]) => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const targetProblemId = params.get('problemId') ?? params.get('problem');
    const filter = params.get('filter');
    const targetWeek = Number(params.get('week'));

    if (filter === 'top_100') {
      setTop100Only(true);
    } else if (filter === 'unsolved') {
      setUnsolvedOnly(true);
    } else if (filter === 'revision') {
      setDueRevisionOnly(true);
    }

    if (!Number.isNaN(targetWeek) && targetWeek >= 1 && targetWeek <= 12) {
      setSelectedTopic(targetWeek);
    }

    if (targetProblemId) {
      const found = sourceProblems.find((p) => p.problem_id === targetProblemId);
      if (found) {
        setSelectedTopic(found.week_number);
        setActiveProblemId(found.problem_id);
      }
    }
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const [curr, probs, prog] = await Promise.all([
        fetchCurriculum(),
        fetchProblems(),
        fetchProgress(),
      ]);
      setWeeks(curr.weeks);
      setProblems(probs.problems);
      setProgress(prog.progress);
      setDbWarning(prog.db_warning ?? null);

      let resolvedLessons = prog.lesson_progress ?? {};
      if (Object.keys(resolvedLessons).length === 0 && typeof window !== 'undefined') {
        try {
          const cached = window.localStorage.getItem(lessonStorageKey);
          if (cached) {
            resolvedLessons = JSON.parse(cached) as Record<string, boolean>;
          }
        } catch {
          // ignore localStorage read errors
        }
      }
      setLessonProgress(resolvedLessons);
      applyDeepLinkParams(probs.problems);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load workspace');
    } finally {
      setLoading(false);
    }
  }, [applyDeepLinkParams, lessonStorageKey]);

  useEffect(() => {
    if (hasInitialData) {
      if (
        initialProblems &&
        Object.keys(initialLessonProgress ?? {}).length === 0 &&
        typeof window !== 'undefined'
      ) {
        try {
          const cached = window.localStorage.getItem(lessonStorageKey);
          if (cached) {
            setLessonProgress(JSON.parse(cached) as Record<string, boolean>);
          }
        } catch {
          // ignore localStorage read errors
        }
      }
      if (initialProblems) {
        applyDeepLinkParams(initialProblems);
      }
      return;
    }
    void loadAll();
  }, [
    applyDeepLinkParams,
    hasInitialData,
    initialLessonProgress,
    initialProblems,
    lessonStorageKey,
    loadAll,
  ]);

  useStudioKeyboard({
    enabled: cheatSheetOpen,
    onClose: () => setCheatSheetOpen(false),
  });

  const resetAllFilters = useCallback(() => {
    setTop100Only(false);
    setUnsolvedOnly(false);
    setDueRevisionOnly(false);
    setQuotaFilter(null);
    setDifficultyFilter(null);
    setSearchQuery('');
  }, []);

  const handleSelectTopic = (topic: number) => {
    resetAllFilters();
    setWorkspaceView('problems');
    setSelectedTopic(topic);
  };

  const topicThemeMap = useMemo(() => {
    const map = new Map<number, string>();
    for (const w of weeks) map.set(w.week_number, w.theme);
    return map;
  }, [weeks]);

  const topicStats = useMemo(() => {
    const map = new Map<number, { mastered: number; solved: number; total: number }>();
    for (const w of weeks) {
      map.set(w.week_number, { mastered: 0, solved: 0, total: 0 });
    }
    for (const p of problems) {
      const s = map.get(p.week_number);
      if (!s) continue;
      s.total++;
      const st = progress[p.problem_id]?.status ?? 'unsolved';
      if (st === 'solved_independently') {
        s.mastered++;
        s.solved++;
      } else if (st === 'solved_with_hint') {
        s.solved++;
      }
    }
    return map;
  }, [weeks, problems, progress]);

  const globalMasteredCount = useMemo(() => {
    let mastered = 0;
    for (const p of problems) {
      const st = progress[p.problem_id]?.status ?? 'unsolved';
      if (st === 'solved_independently') {
        mastered++;
      }
    }
    return mastered;
  }, [problems, progress]);

  const masteryPct =
    problems.length > 0 ? Math.round((globalMasteredCount / problems.length) * 100) : 0;

  const dueRevisionCount = useMemo(
    () => problems.filter((p) => isProblemDueForRevision(progress[p.problem_id])).length,
    [problems, progress]
  );

  const filterCriteria: DsaFilterCriteria = useMemo(
    () => ({
      selectedTopic,
      top100Only,
      unsolvedOnly,
      dueRevisionOnly,
      quotaFilter,
      difficultyFilter,
      searchQuery,
    }),
    [
      selectedTopic,
      top100Only,
      unsolvedOnly,
      dueRevisionOnly,
      quotaFilter,
      difficultyFilter,
      searchQuery,
    ]
  );

  const isGlobalFilterActive = hasActiveGlobalFilter(filterCriteria);

  const displayedProblems = useMemo(
    () =>
      filterDsaProblems({
        problems,
        progress,
        topicThemeMap,
        criteria: filterCriteria,
      }),
    [problems, progress, topicThemeMap, filterCriteria]
  );

  const studioList = displayedProblems.some((p) => p.problem_id === activeProblemId)
    ? displayedProblems
    : problems;

  const activeStudioIndex = useMemo(
    () => studioList.findIndex((p) => p.problem_id === activeProblemId),
    [studioList, activeProblemId]
  );
  const activeProblem = activeStudioIndex >= 0 ? studioList[activeStudioIndex] : null;

  const handleOpenProblem = (problemId: string, tab: 'pattern' | 'code' = 'pattern') => {
    const target = problems.find((p) => p.problem_id === problemId);
    if (target) setSelectedTopic(target.week_number);
    setStudioInitialTab(tab);
    setStudioLaunchSeq((n) => n + 1);
    setActiveProblemId(problemId);
  };

  const handleSaveProgress = async (payload: {
    problem_id: string;
    status: ProblemStatus;
  }) => {
    const prevSnapshot = progress[payload.problem_id];
    const nowIso = new Date().toISOString();
    setProgress((prev) => ({
      ...prev,
      [payload.problem_id]: {
        user_id: prevSnapshot?.user_id ?? userId ?? 'demo-local',
        problem_id: payload.problem_id,
        status: payload.status,
        hints_used: prevSnapshot?.hints_used ?? 0,
        time_taken_sec: prevSnapshot?.time_taken_sec ?? 0,
        language: prevSnapshot?.language ?? 'python',
        last_attempted_at: nowIso,
        next_revision_due: prevSnapshot?.next_revision_due ?? null,
        revision_stage: prevSnapshot?.revision_stage ?? 0,
        flagged_for_mentor: prevSnapshot?.flagged_for_mentor ?? false,
        saved_code: prevSnapshot?.saved_code,
        personal_notes: prevSnapshot?.personal_notes,
        last_error_tag: prevSnapshot?.last_error_tag,
        attempts_count: prevSnapshot?.attempts_count,
      },
    }));

    try {
      const res = await updateProblemProgress(payload);
      setProgress((prev) => ({ ...prev, [payload.problem_id]: res.updated }));
      setDbWarning(null);
    } catch (err) {
      setProgress((prev) => {
        const next = { ...prev };
        if (prevSnapshot) next[payload.problem_id] = prevSnapshot;
        else delete next[payload.problem_id];
        return next;
      });
      setDbWarning(
        err instanceof Error ? err.message : 'Unable to save progress right now. Please try again.'
      );
    }
  };

  const handleToggleLesson = async (lessonId: string) => {
    const nextCompleted = !lessonProgress[lessonId];
    setLessonProgress((prev) => {
      const updated = { ...prev, [lessonId]: nextCompleted };
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(lessonStorageKey, JSON.stringify(updated));
        } catch {
          // ignore localStorage write errors
        }
      }
      return updated;
    });

    try {
      const res = await updateLessonProgress(lessonId, nextCompleted);
      if (res.lesson_progress) {
        setLessonProgress(res.lesson_progress);
      }
    } catch {
      // keep optimistic local state if network fails
    }
  };

  const handleOpenCheatSheet = (id: CheatSheetId) => {
    setCheatSheetId(id);
    setCheatSheetOpen(true);
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-54px)] items-center justify-center bg-[#F8FAFC] text-sm text-slate-500 dark:bg-[#090D16] dark:text-slate-400">
        Loading DSA Pattern Roadmap...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[calc(100vh-54px)] flex-col items-center justify-center gap-3 bg-[#F8FAFC] p-6 text-center dark:bg-[#090D16]">
        <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
        <button
          onClick={() => void loadAll()}
          className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-54px)] bg-[#F8FAFC] text-slate-900 dark:bg-[#090D16] dark:text-slate-100">
      {/* Compact Single-Line Track Header Bar (<= 52px) */}
      <div className="relative border-b border-slate-200/90 bg-white dark:border-white/10 dark:bg-[#0F1624]">
        <div className="mx-auto flex max-w-[1560px] flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              title={sidebarOpen ? 'Collapse Topics' : 'Expand Topics'}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
              {sidebarOpen ? (
                <PanelLeftClose className="h-4 w-4" />
              ) : (
                <PanelLeftOpen className="h-4 w-4" />
              )}
            </button>

            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Code2 className="h-3.5 w-3.5" />
            </div>

            <div className="flex min-w-0 items-baseline gap-2">
              <h1 className="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                DSA Curriculum
              </h1>
              <span className="hidden text-xs text-slate-400 md:inline dark:text-slate-500">
                Split-Pane Workbench • Dry-Run Visualizer • Live Test Suite
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {dbWarning && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setSyncInfoOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
                  title="Inspect storage sync details"
                >
                  <Database className="h-3 w-3 text-amber-500" />
                  <span>Local Sync</span>
                </button>
                {syncInfoOpen && (
                  <div className="absolute right-0 top-9 z-30 w-80 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 shadow-lg dark:border-amber-400/30 dark:bg-[#171D2B] dark:text-amber-200">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold">Storage Sync Notice</span>
                      <button
                        type="button"
                        onClick={() => setSyncInfoOpen(false)}
                        aria-label="Dismiss sync notice"
                        className="rounded p-0.5 hover:bg-amber-200/50 dark:hover:bg-white/10"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1 leading-relaxed">{dbWarning}</p>
                  </div>
                )}
              </div>
            )}

            <div className="hidden items-center gap-2 sm:flex">
              <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all dark:bg-blue-500"
                  style={{ width: `${masteryPct}%` }}
                />
              </div>
              <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                {masteryPct}%
              </span>
            </div>

            <span
              title={`${globalMasteredCount} mastered independently`}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 tabular-nums dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
            >
              {globalMasteredCount} / {problems.length} Solved
            </span>
          </div>
        </div>
      </div>

      {/* 2-Zone Shell: Curriculum Sidebar + Focused Problem List */}
      <div className="mx-auto flex max-w-[1560px]">
        {sidebarOpen && (
          <aside className="sticky top-[54px] hidden h-[calc(100vh-54px)] w-64 shrink-0 overflow-y-auto border-r border-slate-200/80 bg-white px-3 py-4 md:block dark:border-white/10 dark:bg-[#0F1624]">
            <p className="mb-2.5 px-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Topics
            </p>

            <nav className="space-y-4">
              {SIDEBAR_PHASES.map((phase) => {
                const phaseWeeks = weeks.filter((w) =>
                  phase.topicNumbers.includes(w.week_number)
                );
                if (phaseWeeks.length === 0) return null;
                return (
                  <div key={phase.id}>
                    <p className="mb-1 px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      {phase.title}
                    </p>
                    <div className="space-y-0.5">
                      {phaseWeeks.map((w) => {
                        const st = topicStats.get(w.week_number) ?? {
                          mastered: 0,
                          solved: 0,
                          total: 20,
                        };
                        const isSelected = !isGlobalFilterActive && w.week_number === selectedTopic;
                        const allMastered = st.total > 0 && st.mastered === st.total;

                        return (
                          <button
                            key={w.week_number}
                            type="button"
                            onClick={() => handleSelectTopic(w.week_number)}
                            className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition ${
                              isSelected
                                ? 'bg-blue-50 font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-200'
                                : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white'
                            }`}
                          >
                            <span className="truncate">{w.theme}</span>

                            <div className="flex shrink-0 items-center gap-1.5">
                              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                                {st.solved}/{st.total}
                              </span>
                              {allMastered && (
                                <span
                                  title="Topic mastered"
                                  className="h-2 w-2 rounded-full bg-emerald-500"
                                />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </nav>
          </aside>
        )}

        <main className="min-w-0 flex-1 p-3.5 sm:p-4">
          <RoadmapView
            weeks={weeks}
            problems={problems}
            displayedProblems={displayedProblems}
            progress={progress}
            lessonProgress={lessonProgress}
            topicThemeMap={topicThemeMap}
            selectedTopic={selectedTopic}
            workspaceView={workspaceView}
            studioOpen={Boolean(activeProblem)}
            isGlobalFilterActive={isGlobalFilterActive}
            top100Only={top100Only}
            unsolvedOnly={unsolvedOnly}
            dueRevisionOnly={dueRevisionOnly}
            dueRevisionCount={dueRevisionCount}
            quotaFilter={quotaFilter}
            difficultyFilter={difficultyFilter}
            searchQuery={searchQuery}
            onToggleTop100={() => setTop100Only((v) => !v)}
            onToggleUnsolved={() => {
              setUnsolvedOnly((v) => {
                if (!v) setDueRevisionOnly(false);
                return !v;
              });
            }}
            onToggleDueRevision={() => {
              setDueRevisionOnly((v) => {
                if (!v) setUnsolvedOnly(false);
                return !v;
              });
            }}
            onClearStatusFilters={() => {
              setUnsolvedOnly(false);
              setDueRevisionOnly(false);
            }}
            onChangeQuota={setQuotaFilter}
            onChangeDifficulty={setDifficultyFilter}
            onChangeSearch={setSearchQuery}
            onResetFilters={resetAllFilters}
            onSelectTopic={handleSelectTopic}
            onChangeWorkspaceView={setWorkspaceView}
            onToggleLesson={(lessonId) => void handleToggleLesson(lessonId)}
            onUpdateStatus={(problemId, status) =>
              void handleSaveProgress({ problem_id: problemId, status })
            }
            onOpenProblem={handleOpenProblem}
            onOpenCheatSheet={handleOpenCheatSheet}
          />
        </main>
      </div>

      {/* Focused Full-Screen Problem & Pattern View */}
      {activeProblem && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#F8FAFC] text-xs text-slate-500 dark:bg-[#090D16] dark:text-slate-400">
              Loading Problem Studio...
            </div>
          }
        >
          <ProblemStudio
            userId={userId}
            problem={activeProblem}
            progress={progress[activeProblem.problem_id]}
            initialTab={studioInitialTab}
            launchSeq={studioLaunchSeq}
            hasPrev={activeStudioIndex > 0}
            hasNext={activeStudioIndex >= 0 && activeStudioIndex < studioList.length - 1}
            escapeEnabled={!cheatSheetOpen}
            onPrevProblem={() => {
              if (activeStudioIndex > 0) {
                const prevProb = studioList[activeStudioIndex - 1];
                setSelectedTopic(prevProb.week_number);
                setActiveProblemId(prevProb.problem_id);
              }
            }}
            onNextProblem={() => {
              if (activeStudioIndex >= 0 && activeStudioIndex < studioList.length - 1) {
                const nextProb = studioList[activeStudioIndex + 1];
                setSelectedTopic(nextProb.week_number);
                setActiveProblemId(nextProb.problem_id);
              }
            }}
            onSelectProblem={handleOpenProblem}
            onBack={() => setActiveProblemId(null)}
            onOpenCheatSheet={handleOpenCheatSheet}
            onSaveProgress={handleSaveProgress}
            onProgressUpdated={(updated) =>
              setProgress((prev) => ({ ...prev, [updated.problem_id]: updated }))
            }
          />
        </Suspense>
      )}

      <CheatSheetDrawer
        open={cheatSheetOpen}
        initialSheetId={cheatSheetId}
        onClose={() => setCheatSheetOpen(false)}
      />
    </div>
  );
}

'use client';

import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { Code2, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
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
import { CheatSheetDrawer } from './CheatSheetDrawer';
import { RoadmapView } from './RoadmapView';

const ProblemStudio = lazy(() =>
  import('./ProblemStudio').then((m) => ({ default: m.ProblemStudio }))
);

const LESSON_STORAGE_KEY = 'dsa_lesson_progress_v1';

export function DsaWorkspace() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [weeks, setWeeks] = useState<WeekCurriculum[]>([]);
  const [problems, setProblems] = useState<ProblemRecord[]>([]);
  const [progress, setProgress] = useState<Record<string, UserProblemProgress>>({});
  const [lessonProgress, setLessonProgress] = useState<Record<string, boolean>>({});

  const [selectedTopic, setSelectedTopic] = useState<number>(1);
  const [workspaceView, setWorkspaceView] = useState<'problems' | 'lessons'>('problems');

  // Global cross-topic & deep-link filters
  const [top100Only, setTop100Only] = useState(false);
  const [unsolvedOnly, setUnsolvedOnly] = useState(false);
  const [quotaFilter, setQuotaFilter] = useState<'core' | 'stretch' | null>(null);
  const [difficultyFilter, setDifficultyFilter] = useState<'Easy' | 'Medium' | 'Hard' | null>(null);
  const [sheetFilter, setSheetFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [activeProblemId, setActiveProblemId] = useState<string | null>(null);
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [cheatSheetId, setCheatSheetId] = useState<'week-1' | 'week-6' | 'week-12'>('week-1');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dbWarning, setDbWarning] = useState<string | null>(null);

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
          const cached = window.localStorage.getItem(LESSON_STORAGE_KEY);
          if (cached) {
            resolvedLessons = JSON.parse(cached) as Record<string, boolean>;
          }
        } catch {
          // ignore localStorage read errors
        }
      }
      setLessonProgress(resolvedLessons);

      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const targetProblemId = params.get('problemId') ?? params.get('problem');
        const filter = params.get('filter');
        const targetWeek = Number(params.get('week'));

        if (filter === 'top_100') {
          setTop100Only(true);
        } else if (filter === 'unsolved') {
          setUnsolvedOnly(true);
        }

        if (!Number.isNaN(targetWeek) && targetWeek >= 1 && targetWeek <= 12) {
          setSelectedTopic(targetWeek);
        }

        if (targetProblemId) {
          const found = probs.problems.find((p) => p.problem_id === targetProblemId);
          if (found) {
            setSelectedTopic(found.week_number);
            setActiveProblemId(found.problem_id);
          }
        }
      }

      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load workspace');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCheatSheetOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const resetAllFilters = useCallback(() => {
    setTop100Only(false);
    setUnsolvedOnly(false);
    setQuotaFilter(null);
    setDifficultyFilter(null);
    setSheetFilter(null);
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

  const isGlobalFilterActive = Boolean(
    top100Only || quotaFilter || difficultyFilter || sheetFilter || searchQuery.trim()
  );

  const displayedProblems = useMemo(() => {
    const sourceList = isGlobalFilterActive
      ? problems
      : problems.filter((p) => p.week_number === selectedTopic);

    return sourceList.filter((p) => {
      const st = progress[p.problem_id]?.status ?? 'unsolved';
      if (top100Only && !p.is_last_minute_100) return false;
      if (unsolvedOnly && st !== 'unsolved') return false;
      if (quotaFilter === 'core' && !p.is_must_do) return false;
      if (quotaFilter === 'stretch' && p.is_must_do) return false;
      if (difficultyFilter && p.difficulty !== difficultyFilter) return false;
      if (sheetFilter && !(p.sheet_sources ?? []).includes(sheetFilter)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const topicName = (topicThemeMap.get(p.week_number) ?? '').toLowerCase();
        const hit =
          p.title.toLowerCase().includes(q) ||
          p.pattern_tag.toLowerCase().includes(q) ||
          p.pattern_trigger.toLowerCase().includes(q) ||
          topicName.includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [
    isGlobalFilterActive,
    problems,
    progress,
    selectedTopic,
    top100Only,
    unsolvedOnly,
    quotaFilter,
    difficultyFilter,
    sheetFilter,
    searchQuery,
    topicThemeMap,
  ]);

  const studioList = displayedProblems.some((p) => p.problem_id === activeProblemId)
    ? displayedProblems
    : problems;

  const activeStudioIndex = useMemo(
    () => studioList.findIndex((p) => p.problem_id === activeProblemId),
    [studioList, activeProblemId]
  );
  const activeProblem = activeStudioIndex >= 0 ? studioList[activeStudioIndex] : null;

  const handleOpenProblem = (problemId: string) => {
    const target = problems.find((p) => p.problem_id === problemId);
    if (target) setSelectedTopic(target.week_number);
    setActiveProblemId(problemId);
  };

  const handleSaveProgress = async (payload: {
    problem_id: string;
    status: ProblemStatus;
  }) => {
    const res = await updateProblemProgress(payload);
    setProgress((prev) => ({ ...prev, [payload.problem_id]: res.updated }));
  };

  const handleToggleLesson = async (lessonId: string) => {
    const nextCompleted = !lessonProgress[lessonId];
    setLessonProgress((prev) => {
      const updated = { ...prev, [lessonId]: nextCompleted };
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(LESSON_STORAGE_KEY, JSON.stringify(updated));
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

  const handleOpenCheatSheet = (id: 'week-1' | 'week-6' | 'week-12') => {
    setCheatSheetId(id);
    setCheatSheetOpen(true);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm text-slate-500 dark:bg-[#090D16] dark:text-slate-400">
        Loading DSA Pattern Roadmap...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#F8FAFC] p-6 text-center dark:bg-[#090D16]">
        <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
        <button
          onClick={() => void loadAll()}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 dark:bg-[#090D16] dark:text-slate-100">
      {/* Redesigned Track Sub-Header */}
      <div className="border-b border-slate-200/90 bg-white dark:border-white/10 dark:bg-[#0F1624]">
        <div className="mx-auto flex max-w-[1560px] flex-wrap items-center justify-between gap-4 px-5 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              title={sidebarOpen ? 'Collapse Topics' : 'Expand Topics'}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
              {sidebarOpen ? (
                <PanelLeftClose className="h-4 w-4" />
              ) : (
                <PanelLeftOpen className="h-4 w-4" />
              )}
            </button>

            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs dark:bg-indigo-500">
              <Code2 className="h-4 w-4" />
            </div>

            <div>
              <h1 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base dark:text-white">
                Track 01: 12-Week DSA Mastery
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Problem &amp; Pattern Blueprints • Direct LeetCode Execution
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2.5 sm:flex">
              <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all"
                  style={{ width: `${masteryPct}%` }}
                />
              </div>
              <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums dark:text-slate-300">
                {masteryPct}%
              </span>
            </div>

            <span
              title={`${globalMasteredCount} mastered independently`}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 tabular-nums dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
            >
              {globalMasteredCount} / {problems.length} Solved
            </span>
          </div>
        </div>
      </div>

      {dbWarning && (
        <div className="mx-auto mt-3 max-w-[1560px] px-5">
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200">
            {dbWarning}
          </div>
        </div>
      )}

      {/* 2-Zone Shell: Curriculum Sidebar + Focused Problem List */}
      <div className="mx-auto flex max-w-[1560px]">
        {sidebarOpen && (
          <aside className="sticky top-[52px] hidden h-[calc(100vh-52px)] w-64 shrink-0 overflow-y-auto border-r border-slate-200/80 bg-white px-3 py-4 md:block dark:border-white/10 dark:bg-[#0F1624]/80">
            <p className="mb-2.5 px-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              12-Week Topics
            </p>

            <nav className="space-y-1">
              {weeks.map((w) => {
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
                        ? 'bg-indigo-50 font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                        : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                          isSelected
                            ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/25 dark:text-indigo-200'
                            : 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400'
                        }`}
                      >
                        W{String(w.week_number).padStart(2, '0')}
                      </span>
                      <span className="truncate">{w.theme}</span>
                    </div>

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
            </nav>
          </aside>
        )}

        <main className="min-w-0 flex-1 p-5">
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
            quotaFilter={quotaFilter}
            difficultyFilter={difficultyFilter}
            sheetFilter={sheetFilter}
            searchQuery={searchQuery}
            onToggleTop100={() => setTop100Only((v) => !v)}
            onChangeQuota={setQuotaFilter}
            onChangeDifficulty={setDifficultyFilter}
            onChangeSheet={setSheetFilter}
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
        <div className="fixed inset-0 z-50 flex h-screen w-screen flex-col bg-[#F8FAFC] dark:bg-[#090D16]">
          <Suspense
            fallback={
              <div className="flex flex-1 items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                Loading Problem &amp; Pattern...
              </div>
            }
          >
            <ProblemStudio
              problem={activeProblem}
              progress={progress[activeProblem.problem_id]}
              hasPrev={activeStudioIndex > 0}
              hasNext={activeStudioIndex >= 0 && activeStudioIndex < studioList.length - 1}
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
              onBack={() => setActiveProblemId(null)}
              onOpenCheatSheet={handleOpenCheatSheet}
              onSaveProgress={handleSaveProgress}
            />
          </Suspense>
        </div>
      )}

      <CheatSheetDrawer
        open={cheatSheetOpen}
        initialSheetId={cheatSheetId}
        onClose={() => setCheatSheetOpen(false)}
      />
    </div>
  );
}

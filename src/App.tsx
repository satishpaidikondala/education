import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { Code2, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import type {
  MentorDoubtSnapshot,
  ProblemRecord,
  ProblemStatus,
  SupportedLanguage,
  UserProblemProgress,
  WeekCurriculum,
} from '@shared/types';
import {
  fetchCurriculum,
  fetchMentorQueue,
  fetchProblems,
  fetchProgress,
  resolveMentorDoubt,
  updateProblemProgress,
  upvoteMentorDoubt,
} from './api';
import { CheatSheetDrawer } from './components/CheatSheetDrawer';
import { RoadmapView } from './components/RoadmapView';
import type { StudioSection } from './components/ProblemStudio';

const ProblemStudio = lazy(() =>
  import('./components/ProblemStudio').then((m) => ({ default: m.ProblemStudio }))
);

export function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [weeks, setWeeks] = useState<WeekCurriculum[]>([]);
  const [problems, setProblems] = useState<ProblemRecord[]>([]);
  const [progress, setProgress] = useState<Record<string, UserProblemProgress>>({});
  const [mentorDoubts, setMentorDoubts] = useState<MentorDoubtSnapshot[]>([]);

  const [selectedTopic, setSelectedTopic] = useState<number>(1);

  // Global cross-topic filters
  const [top100Only, setTop100Only] = useState(false);
  const [difficultyFilter, setDifficultyFilter] = useState<'Easy' | 'Medium' | 'Hard' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [activeProblemId, setActiveProblemId] = useState<string | null>(null);
  const [studioInitialSection, setStudioInitialSection] = useState<StudioSection>('code');
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [cheatSheetId, setCheatSheetId] = useState<'week-1' | 'week-6' | 'week-12'>('week-1');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const [curr, probs, prog, mentor] = await Promise.all([
        fetchCurriculum(),
        fetchProblems(),
        fetchProgress(),
        fetchMentorQueue(),
      ]);
      setWeeks(curr.weeks);
      setProblems(probs.problems);
      setProgress(prog.progress);
      setMentorDoubts(mentor.doubts);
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
    setDifficultyFilter(null);
    setSearchQuery('');
  }, []);

  const handleSelectTopic = (topic: number) => {
    resetAllFilters();
    setSelectedTopic(topic);
  };

  const topicThemeMap = useMemo(() => {
    const map = new Map<number, string>();
    for (const w of weeks) map.set(w.week_number, w.theme);
    return map;
  }, [weeks]);

  const topicStats = useMemo(() => {
    const map = new Map<number, { solved: number; total: number }>();
    for (const w of weeks) {
      map.set(w.week_number, { solved: 0, total: 0 });
    }
    for (const p of problems) {
      const s = map.get(p.week_number);
      if (!s) continue;
      s.total++;
      const st = progress[p.problem_id]?.status ?? 'unsolved';
      if (st === 'solved_independently' || st === 'solved_with_hint') s.solved++;
    }
    return map;
  }, [weeks, problems, progress]);

  const globalSolvedCount = useMemo(() => {
    let solved = 0;
    for (const p of problems) {
      const st = progress[p.problem_id]?.status ?? 'unsolved';
      if (st === 'solved_independently' || st === 'solved_with_hint') solved++;
    }
    return solved;
  }, [problems, progress]);

  const isGlobalFilterActive = Boolean(top100Only || difficultyFilter || searchQuery.trim());

  const displayedProblems = useMemo(() => {
    const sourceList = isGlobalFilterActive
      ? problems
      : problems.filter((p) => p.week_number === selectedTopic);

    return sourceList.filter((p) => {
      if (top100Only && !p.is_last_minute_100) return false;
      if (difficultyFilter && p.difficulty !== difficultyFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const topicName = (topicThemeMap.get(p.week_number) ?? '').toLowerCase();
        const hit =
          p.title.toLowerCase().includes(q) ||
          p.pattern_tag.toLowerCase().includes(q) ||
          topicName.includes(q) ||
          p.company_tags.some((c) => c.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [
    isGlobalFilterActive,
    problems,
    selectedTopic,
    top100Only,
    difficultyFilter,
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

  const handleOpenProblem = (problemId: string, initialSection: StudioSection = 'code') => {
    const target = problems.find((p) => p.problem_id === problemId);
    if (target) setSelectedTopic(target.week_number);
    setStudioInitialSection(initialSection);
    setActiveProblemId(problemId);
  };

  const handleSaveProgress = async (payload: {
    problem_id: string;
    status: ProblemStatus;
    hints_used?: number;
    time_taken_sec?: number;
    language?: SupportedLanguage;
    code?: string;
  }) => {
    const res = await updateProblemProgress(payload);
    setProgress((prev) => ({ ...prev, [payload.problem_id]: res.updated }));
  };

  const handleOpenCheatSheet = (id: 'week-1' | 'week-6' | 'week-12') => {
    setCheatSheetId(id);
    setCheatSheetOpen(true);
  };

  const handleUpvoteDoubt = async (id: string) => {
    const res = await upvoteMentorDoubt(id);
    setMentorDoubts((prev) => prev.map((d) => (d.id === id ? res.snapshot : d)));
  };

  const handleResolveDoubt = async (id: string, reply: string) => {
    const res = await resolveMentorDoubt(id, reply);
    setMentorDoubts((prev) => prev.map((d) => (d.id === id ? res.snapshot : d)));
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading DSA Study Planner...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 p-6 text-center">
        <p className="text-sm text-rose-600">{error}</p>
        <button
          onClick={() => void loadAll()}
          className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Zone A: Minimal App Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1560px] items-center justify-between px-5 py-2.5">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen((v) => !v)}
              title={sidebarOpen ? 'Collapse Topics' : 'Expand Topics'}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              {sidebarOpen ? (
                <PanelLeftClose className="h-4 w-4" />
              ) : (
                <PanelLeftOpen className="h-4 w-4" />
              )}
            </button>

            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Code2 className="h-4 w-4" />
            </div>

            <div>
              <h1 className="text-sm font-bold tracking-tight text-slate-900">
                DSA Study Planner
              </h1>
              <p className="text-[11px] text-slate-500">
                Algorithmic Patterns &amp; Placement Practice
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 tabular-nums">
              {globalSolvedCount} / {problems.length} Solved
            </span>
          </div>
        </div>
      </header>

      {/* Zone B & C: Clean 2-Zone Shell (Left Curriculum Sidebar + Full-Width Workspace) */}
      <div className="mx-auto flex max-w-[1560px]">
        {/* Noise-Free Left Curriculum Sidebar */}
        {sidebarOpen && (
          <aside className="sticky top-[53px] hidden h-[calc(100vh-53px)] w-60 shrink-0 overflow-y-auto border-r border-slate-200/80 bg-white px-3 py-4 md:block">
            <p className="mb-2 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Topics
            </p>

            <nav className="space-y-0.5">
              {weeks.map((w) => {
                const st = topicStats.get(w.week_number) ?? {
                  solved: 0,
                  total: 15,
                };
                const isSelected = !isGlobalFilterActive && w.week_number === selectedTopic;
                const allSolved = st.total > 0 && st.solved === st.total;

                return (
                  <button
                    key={w.week_number}
                    onClick={() => handleSelectTopic(w.week_number)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                      isSelected
                        ? 'bg-blue-50/90 font-semibold text-blue-700'
                        : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span className="line-clamp-1">{w.theme}</span>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {isSelected && (
                        <span className="text-[11px] font-medium text-blue-500 tabular-nums">
                          {st.solved}/{st.total}
                        </span>
                      )}
                      {allSolved && (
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
            topicThemeMap={topicThemeMap}
            selectedTopic={selectedTopic}
            studioOpen={Boolean(activeProblem)}
            isGlobalFilterActive={isGlobalFilterActive}
            top100Only={top100Only}
            difficultyFilter={difficultyFilter}
            searchQuery={searchQuery}
            onToggleTop100={() => setTop100Only((v) => !v)}
            onChangeDifficulty={setDifficultyFilter}
            onChangeSearch={setSearchQuery}
            onResetFilters={resetAllFilters}
            onSelectTopic={handleSelectTopic}
            onOpenProblem={handleOpenProblem}
            onOpenCheatSheet={handleOpenCheatSheet}
          />
        </main>
      </div>

      {/* Full-Screen 100vw x 100vh Problem Studio */}
      {activeProblem && (
        <div className="fixed inset-0 z-50 flex h-screen w-screen flex-col bg-white">
          <Suspense
            fallback={
              <div className="flex flex-1 items-center justify-center text-xs text-slate-500">
                Loading Problem Studio...
              </div>
            }
          >
            <ProblemStudio
              problem={activeProblem}
              progress={progress[activeProblem.problem_id]}
              mentorDoubts={mentorDoubts}
              initialSection={studioInitialSection}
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
              onUpvoteDoubt={handleUpvoteDoubt}
              onResolveDoubt={handleResolveDoubt}
              onDoubtFlagged={async () => {
                const [prog, mentor] = await Promise.all([fetchProgress(), fetchMentorQueue()]);
                setProgress(prog.progress);
                setMentorDoubts(mentor.doubts);
              }}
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

export default App;

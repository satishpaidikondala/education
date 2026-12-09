import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarClock,
  Code2,
  Flame,
  Layers,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import type {
  MentorDoubtSnapshot,
  ProblemRecord,
  ProblemStatus,
  StudentDashboardSummary,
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
  type SpacedRepetitionItem,
} from './api';
import { CheatSheetDrawer } from './components/CheatSheetDrawer';
import { DashboardAndRevisionView } from './components/DashboardAndRevisionView';
import { RoadmapView } from './components/RoadmapView';
import type { StudioTab } from './components/ProblemStudio';

const ProblemStudio = lazy(() =>
  import('./components/ProblemStudio').then((m) => ({ default: m.ProblemStudio }))
);

type TopNav = 'roadmap' | 'mastery' | 'revision' | 'mentor';

export function App() {
  const [nav, setNav] = useState<TopNav>('roadmap');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [weeks, setWeeks] = useState<WeekCurriculum[]>([]);
  const [problems, setProblems] = useState<ProblemRecord[]>([]);
  const [progress, setProgress] = useState<Record<string, UserProblemProgress>>({});
  const [summary, setSummary] = useState<StudentDashboardSummary | null>(null);
  const [spacedRepetition, setSpacedRepetition] = useState<SpacedRepetitionItem[]>([]);
  const [mentorDoubts, setMentorDoubts] = useState<MentorDoubtSnapshot[]>([]);

  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [activeProblemId, setActiveProblemId] = useState<string | null>(null);
  const [studioInitialTab, setStudioInitialTab] = useState<StudioTab>('code');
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
      setSummary(prog.summary);
      setSpacedRepetition(prog.spaced_repetition);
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

  const topicStats = useMemo(() => {
    const map = new Map<
      number,
      { solved: number; total: number; hasHintGap: boolean }
    >();
    for (const w of weeks) {
      map.set(w.week_number, { solved: 0, total: 0, hasHintGap: false });
    }
    for (const p of problems) {
      const s = map.get(p.week_number);
      if (!s) continue;
      s.total++;
      const st = progress[p.problem_id]?.status ?? 'unsolved';
      if (st === 'solved_independently') s.solved++;
      if (st === 'solved_with_hint' || st === 'needs_revision') {
        s.hasHintGap = true;
      }
    }
    return map;
  }, [weeks, problems, progress]);

  const activeProblemIndex = useMemo(
    () => problems.findIndex((p) => p.problem_id === activeProblemId),
    [problems, activeProblemId]
  );
  const activeProblem = activeProblemIndex >= 0 ? problems[activeProblemIndex] : null;

  const handleOpenProblem = (problemId: string, initialTab: StudioTab = 'code') => {
    setStudioInitialTab(initialTab);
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
    setSummary(res.summary);
    setSpacedRepetition(res.spaced_repetition);
  };

  const handleOpenCheatSheet = (id: 'week-1' | 'week-6' | 'week-12') => {
    setCheatSheetId(id);
    setCheatSheetOpen(true);
  };

  const handleResolveDoubt = async (id: string, reply: string) => {
    const res = await resolveMentorDoubt(id, reply);
    setMentorDoubts((prev) => prev.map((d) => (d.id === id ? res.snapshot : d)));
    setSummary(res.summary);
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
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Clean White & Blue Sticky Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen((v) => !v)}
              title={sidebarOpen ? 'Collapse Curriculum Sidebar' : 'Expand Curriculum Sidebar'}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              {sidebarOpen ? (
                <PanelLeftClose className="h-4 w-4" />
              ) : (
                <PanelLeftOpen className="h-4 w-4" />
              )}
            </button>

            <button
              onClick={() => {
                setActiveProblemId(null);
                setNav('roadmap');
              }}
              className="flex items-center gap-3 text-left"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
                <Code2 className="h-5 w-5" />
              </div>
              <div>
                <span className="text-base font-bold tracking-tight text-blue-600">
                  DSA Study Planner
                </span>
                <p className="text-xs text-slate-500">Algorithmic Patterns &amp; Practice</p>
              </div>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <nav className="flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1">
              {(
                [
                  { id: 'roadmap', label: 'Roadmap', icon: Layers },
                  { id: 'mastery', label: 'Mastery', icon: BarChart3 },
                  {
                    id: 'revision',
                    label: 'Revision',
                    badge: summary?.due_revisions_count ?? 0,
                    icon: CalendarClock,
                  },
                  {
                    id: 'mentor',
                    label: 'Mentor Queue',
                    badge: summary?.flagged_doubts_count ?? 0,
                    icon: MessageSquare,
                  },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = nav === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setNav(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-white text-blue-600 shadow-xs ring-1 ring-slate-200/80'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                    {'badge' in item && item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold tabular-nums ${
                          active ? 'bg-blue-50 text-blue-700' : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <button
              onClick={() => handleOpenCheatSheet('week-1')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700"
            >
              <BookOpen className="h-3.5 w-3.5 text-blue-600" />
              Cheat Sheets
            </button>

            {summary && (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 tabular-nums">
                <Flame className="h-3.5 w-3.5 text-blue-600" />
                {summary.streak_days}d Streak
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Body Shell: Sticky Left Curriculum Sidebar + Main Workspace */}
      <div className="mx-auto flex max-w-[1600px]">
        {sidebarOpen && (
          <aside className="sticky top-[61px] hidden h-[calc(100vh-61px)] w-72 shrink-0 overflow-y-auto border-r border-slate-200 bg-white p-3.5 md:block">
            <div className="mb-3 flex items-center justify-between px-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Curriculum Topics
              </span>
              <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                {problems.length} Problems
              </span>
            </div>

            <div className="space-y-1.5">
              {weeks.map((w) => {
                const st = topicStats.get(w.week_number) ?? {
                  solved: 0,
                  total: 15,
                  hasHintGap: false,
                };
                const isSelected = nav === 'roadmap' && w.week_number === selectedWeek;
                const pct = st.total > 0 ? Math.round((st.solved / st.total) * 100) : 0;

                return (
                  <button
                    key={w.week_number}
                    onClick={() => {
                      setSelectedWeek(w.week_number);
                      setNav('roadmap');
                    }}
                    className={`w-full rounded-xl border p-2.5 text-left transition ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/70 shadow-2xs'
                        : 'border-transparent bg-slate-50/70 hover:border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`font-bold tabular-nums ${
                            isSelected ? 'text-blue-600' : 'text-slate-400'
                          }`}
                        >
                          {String(w.week_number).padStart(2, '0')}
                        </span>
                        {st.hasHintGap && (
                          <span
                            title="Contains hint-assisted or bookmarked problems due for review"
                            className="h-1.5 w-1.5 rounded-full bg-amber-500"
                          />
                        )}
                      </div>
                      <span className="font-mono text-slate-500 tabular-nums">
                        {st.solved}/{st.total}
                      </span>
                    </div>

                    <p
                      className={`mt-1 line-clamp-1 text-xs font-semibold ${
                        isSelected ? 'text-slate-900' : 'text-slate-700'
                      }`}
                    >
                      {w.theme}
                    </p>

                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                      <div
                        className={`h-full rounded-full transition-all ${
                          pct > 0 ? 'bg-blue-600' : 'bg-transparent'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        )}

        {/* Main Workspace Area */}
        <main className="min-w-0 flex-1 p-5">
          {nav === 'roadmap' ? (
            <RoadmapView
              weeks={weeks}
              problems={problems}
              progress={progress}
              spacedRepetition={spacedRepetition}
              selectedWeek={selectedWeek}
              onSelectWeek={setSelectedWeek}
              onOpenProblem={handleOpenProblem}
              onOpenCheatSheet={handleOpenCheatSheet}
              onUpdateStatus={(problem_id, status) =>
                void handleSaveProgress({ problem_id, status })
              }
            />
          ) : summary ? (
            <DashboardAndRevisionView
              mode={nav}
              summary={summary}
              spacedRepetition={spacedRepetition}
              mentorDoubts={mentorDoubts}
              onOpenProblem={handleOpenProblem}
              onResolveDoubt={handleResolveDoubt}
            />
          ) : null}
        </main>
      </div>

      {/* Slide-Over 5-Tab Problem Studio Drawer */}
      {activeProblem && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs">
          <div className="h-full w-full max-w-5xl overflow-y-auto bg-slate-50 p-4 shadow-2xl sm:p-5">
            <Suspense
              fallback={
                <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-xs text-slate-500">
                  Loading Problem Studio...
                </div>
              }
            >
              <ProblemStudio
                problem={activeProblem}
                progress={progress[activeProblem.problem_id]}
                initialTab={studioInitialTab}
                hasPrev={activeProblemIndex > 0}
                hasNext={activeProblemIndex >= 0 && activeProblemIndex < problems.length - 1}
                onPrevProblem={() => {
                  if (activeProblemIndex > 0) {
                    setActiveProblemId(problems[activeProblemIndex - 1].problem_id);
                  }
                }}
                onNextProblem={() => {
                  if (activeProblemIndex < problems.length - 1) {
                    setActiveProblemId(problems[activeProblemIndex + 1].problem_id);
                  }
                }}
                onBack={() => setActiveProblemId(null)}
                onOpenCheatSheet={handleOpenCheatSheet}
                onSaveProgress={handleSaveProgress}
                onDoubtFlagged={async () => {
                  const [prog, mentor] = await Promise.all([fetchProgress(), fetchMentorQueue()]);
                  setProgress(prog.progress);
                  setSummary(prog.summary);
                  setSpacedRepetition(prog.spaced_repetition);
                  setMentorDoubts(mentor.doubts);
                }}
              />
            </Suspense>
          </div>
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

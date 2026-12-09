import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarClock,
  Code2,
  Flame,
  Layers,
  MessageSquareCode,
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
import { ProblemStudio } from './components/ProblemStudio';
import { RoadmapView } from './components/RoadmapView';

type TopNav = 'roadmap' | 'mastery' | 'revision' | 'mentor';

export function App() {
  const [nav, setNav] = useState<TopNav>('roadmap');
  const [weeks, setWeeks] = useState<WeekCurriculum[]>([]);
  const [problems, setProblems] = useState<ProblemRecord[]>([]);
  const [progress, setProgress] = useState<Record<string, UserProblemProgress>>({});
  const [summary, setSummary] = useState<StudentDashboardSummary | null>(null);
  const [spacedRepetition, setSpacedRepetition] = useState<SpacedRepetitionItem[]>([]);
  const [mentorDoubts, setMentorDoubts] = useState<MentorDoubtSnapshot[]>([]);

  const [selectedWeek, setSelectedWeek] = useState<number>(3);
  const [activeProblemId, setActiveProblemId] = useState<string | null>(null);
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
      setError(err instanceof Error ? err.message : 'Failed to initialize workspace');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const activeProblem = useMemo(
    () => problems.find((p) => p.problem_id === activeProblemId) ?? null,
    [problems, activeProblemId]
  );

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
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm text-slate-400">
        Loading Track 01: DSA Curriculum &amp; Study Planner...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-950 p-6 text-center">
        <p className="text-sm text-rose-300">{error}</p>
        <button
          onClick={() => void loadAll()}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Persistent Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/25">
              <Code2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-tight text-slate-100">
                  Track 01: DSA Curriculum &amp; Study Planner
                </span>
                <span className="hidden rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 sm:inline">
                  12 Weeks • 180 Problems
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                80/20 Placement Mastery • Pattern-First • Spaced Repetition • Weekend Mentor Loop
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!activeProblem && (
              <nav className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 p-1">
                {(
                  [
                    { id: 'roadmap', label: '12-Week Roadmap', icon: Layers },
                    { id: 'mastery', label: 'Pattern Mastery', icon: BarChart3 },
                    {
                      id: 'revision',
                      label: `Spaced Rep (${summary?.due_revisions_count ?? 0})`,
                      icon: CalendarClock,
                    },
                    {
                      id: 'mentor',
                      label: `Mentor Queue (${summary?.flagged_doubts_count ?? 0})`,
                      icon: MessageSquareCode,
                    },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setNav(item.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        nav === item.id
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            )}

            <button
              onClick={() => handleOpenCheatSheet('week-1')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              <BookOpen className="h-3.5 w-3.5 text-indigo-400" />
              Cheat Sheets
            </button>

            {summary && (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-300">
                <Flame className="h-3.5 w-3.5" />
                {summary.streak_days}d Streak
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeProblem ? (
          <ProblemStudio
            problem={activeProblem}
            progress={progress[activeProblem.problem_id]}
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
        ) : nav === 'roadmap' ? (
          <RoadmapView
            weeks={weeks}
            problems={problems}
            progress={progress}
            selectedWeek={selectedWeek}
            onSelectWeek={setSelectedWeek}
            onOpenProblem={(id) => setActiveProblemId(id)}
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
            onOpenProblem={(id) => setActiveProblemId(id)}
            onResolveDoubt={handleResolveDoubt}
          />
        ) : null}
      </main>

      <CheatSheetDrawer
        open={cheatSheetOpen}
        initialSheetId={cheatSheetId}
        onClose={() => setCheatSheetOpen(false)}
      />
    </div>
  );
}

export default App;

import Link from 'next/link';
import { ArrowRight, Code2, Flame, RotateCcw, Target } from 'lucide-react';
import type { StudentDashboardData } from '@/lib/queries/student-dashboard';

interface DailyGoalBannerProps {
  profile: StudentDashboardData['profile'];
  dueRevisionsCount: number;
  lastActiveProblem: StudentDashboardData['last_active_problem'];
  totalSolvedCount: number;
  firstProblemId: string;
}

export function DailyGoalBanner({
  profile,
  dueRevisionsCount,
  lastActiveProblem,
  totalSolvedCount,
  firstProblemId,
}: DailyGoalBannerProps) {
  const resumeHref = lastActiveProblem
    ? `/tracks/dsa?problemId=${encodeURIComponent(lastActiveProblem.problem_id)}`
    : `/tracks/dsa?problemId=${encodeURIComponent(firstProblemId)}`;

  const resumeLabel = lastActiveProblem
    ? `Resume: ${lastActiveProblem.title}`
    : totalSolvedCount === 0
      ? 'Start Week 1: Complexity & Foundations'
      : 'Continue Track 01: DSA';

  const dailyPct = Math.min(
    100,
    Math.round((profile.solved_today / Math.max(1, profile.daily_problem_target)) * 100)
  );

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              Daily Execution Hub
            </span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              Target: {profile.target_role}
            </span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Welcome back, {profile.first_name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 tabular-nums">
              <Target className="h-3.5 w-3.5 text-blue-600" />
              <span>
                Daily Target: {profile.solved_today} / {profile.daily_problem_target} Solved
              </span>
              <span className="h-1.5 w-12 overflow-hidden rounded-full bg-slate-200">
                <span
                  className="block h-full rounded-full bg-blue-600"
                  style={{ width: `${dailyPct}%` }}
                />
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 tabular-nums">
              <Flame className="h-3.5 w-3.5 text-amber-500" />
              Streak: {profile.daily_streak} {profile.daily_streak === 1 ? 'Day' : 'Days'}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {dueRevisionsCount > 0 && (
            <Link
              href="/tracks/dsa?filter=due_revision"
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 tabular-nums"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear Due Revisions ({dueRevisionsCount})
            </Link>
          )}

          <Link
            href={resumeHref}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
          >
            <Code2 className="h-4 w-4" />
            {resumeLabel}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

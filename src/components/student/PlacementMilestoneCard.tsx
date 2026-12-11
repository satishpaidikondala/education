import Link from 'next/link';
import { ArrowRight, Briefcase, FolderGit2, Lock, Unlock } from 'lucide-react';
import type { StudentDashboardData } from '@/lib/queries/student-dashboard';

interface PlacementMilestoneCardProps {
  stats: StudentDashboardData['dsa_stats'];
  capstonesVerified: number;
}

export function PlacementMilestoneCard({
  stats,
  capstonesVerified,
}: PlacementMilestoneCardProps) {
  const unlockProgressPct = Math.min(100, Math.round((stats.independent_pct / 75) * 100));

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Briefcase className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-bold text-slate-900">Placement Unlock Milestone</h2>
        </div>
        {stats.job_board_unlocked ? (
          <Unlock className="h-4 w-4 text-emerald-600" />
        ) : (
          <Lock className="h-4 w-4 text-slate-400" />
        )}
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700 tabular-nums">
          <span>Job Board Unlock</span>
          <span>
            {stats.independent_pct}% / 75% ({stats.solved_independent}/
            {stats.milestone_target_count})
          </span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all ${
              stats.job_board_unlocked ? 'bg-emerald-500' : 'bg-blue-600'
            }`}
            style={{ width: `${unlockProgressPct}%` }}
          />
        </div>
        <p className="mt-2 text-[11px] text-slate-500">
          {stats.job_board_unlocked
            ? '75% milestone achieved — active product & referral listings unlocked.'
            : `Solve ${Math.max(0, stats.milestone_target_count - stats.solved_independent)} more problems independently to unlock active job applications.`}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs">
        <span className="flex items-center gap-2 font-semibold text-slate-700">
          <FolderGit2 className="h-4 w-4 text-indigo-600" />
          Capstones Verified
        </span>
        <span className="font-bold text-slate-900 tabular-nums">{capstonesVerified} / 1</span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Link
          href="/projects"
          className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Capstones
          <ArrowRight className="h-3 w-3" />
        </Link>
        <Link
          href="/career"
          className="inline-flex items-center justify-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
        >
          Career &amp; Jobs
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </section>
  );
}

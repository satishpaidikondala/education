import Link from 'next/link';
import { ArrowRight, Layers, Rocket, ShieldCheck } from 'lucide-react';
import type { RoleTracksSummary } from '@/lib/queries/role-tracks';

export function Track05RoleReadinessCard({
  summary,
}: {
  summary: RoleTracksSummary;
}) {
  const pct =
    summary.totalMilestones > 0
      ? Math.round((summary.completedMilestones / summary.totalMilestones) * 100)
      : 0;

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Rocket className="h-4.5 w-4.5 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900">
            Track 05: Role Capstone
          </h2>
        </div>
        <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700 tabular-nums">
          {summary.completedMilestones}/{summary.totalMilestones} Weeks
        </span>
      </div>

      <p className="mt-1 text-xs font-medium text-slate-500">
        Matched Role: <strong className="text-slate-700">{summary.preferredTitle}</strong>
      </p>

      <div className="mt-3">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 tabular-nums">
          <span>8-Week Vertical Slice Progress</span>
          <span>{pct}%</span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-600 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-[11px] font-semibold">
        {summary.verifiedCapstonesCount > 0 ? (
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            {summary.verifiedCapstonesCount} Role Capstone Verified
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-slate-600">
            <Layers className="h-3.5 w-3.5" />
            GitHub + Live Demo Verification Pending
          </span>
        )}
      </div>

      <Link
        href={`/tracks/${summary.preferredSlug}`}
        className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
      >
        Open Specialization Lab
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </section>
  );
}

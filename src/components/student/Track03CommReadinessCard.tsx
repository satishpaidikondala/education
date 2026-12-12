import Link from 'next/link';
import { ArrowRight, Mic, ShieldCheck, Trophy } from 'lucide-react';
import type { Track03SummaryStats } from '@/lib/queries/comm';

export function Track03CommReadinessCard({
  stats,
}: {
  stats: Track03SummaryStats;
}) {
  const gsePct = Math.min(100, Math.round((stats.latestGse / 90) * 100));

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Mic className="h-4.5 w-4.5 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900">
            Track 03: English &amp; Versant Readiness
          </h2>
        </div>
        <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700 tabular-nums">
          CEFR {stats.latestCefr} • GSE {stats.latestGse}
        </span>
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 tabular-nums">
          <span>Corporate GSE Target (59+ / B1+-B2)</span>
          <span>{stats.latestGse} / 90</span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-600 transition-all"
            style={{ width: `${gsePct}%` }}
          />
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] font-semibold tabular-nums">
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-700">
          Avg Pace: <span className="font-bold text-slate-900">{stats.avgWpm} WPM</span>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-700">
          Drills Solved: <span className="font-bold text-emerald-700">{stats.drillsSolvedCount}/{stats.totalDrills}</span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
        <span
          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 ${
            stats.corporateCutoffCleared
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-amber-50 text-amber-800'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {stats.corporateCutoffCleared ? 'GSE 59+ Cutoff Cleared' : 'Target GSE >= 59'}
        </span>
        {stats.efSetVerified && (
          <span className="rounded-md bg-blue-50 px-2 py-0.5 text-blue-700">
            EF SET Verified
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href="/tracks/communication"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          Open Voice Lab
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>

        <Link
          href="/tracks/communication/versant/versant-mock-1"
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Trophy className="h-3.5 w-3.5 text-blue-600" />
          Versant
        </Link>
      </div>
    </section>
  );
}

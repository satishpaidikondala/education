import Link from 'next/link';
import { ArrowRight, Calculator, Clock, RotateCcw, Trophy } from 'lucide-react';
import type { Track02SummaryStats } from '@/lib/queries/aptitude';

export function Track02SpeedReadinessCard({
  stats,
}: {
  stats: Track02SummaryStats;
}) {
  const pct =
    stats.totalQuestions > 0
      ? Math.round((stats.fastAccurateCount / stats.totalQuestions) * 100)
      : 0;

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Calculator className="h-4.5 w-4.5 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900">
            Track 02: Aptitude Speed Readiness
          </h2>
        </div>
        <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700 tabular-nums">
          {stats.accuracyPct}% @ {stats.avgTimeSec}s
        </span>
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 tabular-nums">
          <span>Fast &amp; Accurate Mastery</span>
          <span>
            {stats.fastAccurateCount} / {stats.totalQuestions} ({pct}%)
          </span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-600 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] font-semibold tabular-nums">
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-700">
          Slow Accurate: <span className="font-bold text-amber-700">{stats.slowAccurateCount}</span>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-700">
          Gaps / Silly:{' '}
          <span className="font-bold text-rose-700">
            {stats.conceptGapCount + stats.sillyMistakeCount}
          </span>
        </div>
      </div>

      {stats.weakestTopic && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-900">
          <Clock className="h-3.5 w-3.5 shrink-0 text-amber-600" />
          <span>
            Slowest focus: <strong>{stats.weakestTopic.topic}</strong> ({stats.weakestTopic.accuracyPct}% @{' '}
            {stats.weakestTopic.avgTimeSec}s)
          </span>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href="/tracks/aptitude"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          Open Speed Lab
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>

        {stats.dueRevisionsCount > 0 ? (
          <Link
            href="/tracks/aptitude?filter=due_revision"
            className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 tabular-nums"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Due ({stats.dueRevisionsCount})
          </Link>
        ) : (
          <Link
            href="/tracks/aptitude/simulator/tcs-nqt"
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Trophy className="h-3.5 w-3.5 text-blue-600" />
            Mock
          </Link>
        )}
      </div>
    </section>
  );
}

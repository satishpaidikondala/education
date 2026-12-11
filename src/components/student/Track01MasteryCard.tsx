import Link from 'next/link';
import { AlertCircle, ArrowRight, Code2 } from 'lucide-react';
import type { StudentDashboardData } from '@/lib/queries/student-dashboard';

interface Track01MasteryCardProps {
  stats: StudentDashboardData['dsa_stats'];
  weakestPattern: StudentDashboardData['weakest_pattern'];
}

export function Track01MasteryCard({ stats, weakestPattern }: Track01MasteryCardProps) {
  const totalSolvedLike = stats.solved_independent + stats.solved_with_hint;
  const totalPct = ((totalSolvedLike / Math.max(1, stats.total_problems)) * 100).toFixed(1);
  const independentWidth = Math.round(
    (stats.solved_independent / Math.max(1, stats.total_problems)) * 100
  );
  const hintWidth = Math.round(
    (stats.solved_with_hint / Math.max(1, stats.total_problems)) * 100
  );

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Code2 className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900">Track 01: DSA Mastery</h2>
        </div>
        <span className="text-xs font-bold text-slate-700 tabular-nums">
          {totalSolvedLike} / {stats.total_problems} ({totalPct}%)
        </span>
      </div>

      {/* Dual-Segment Mastery Bar */}
      <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100">
        <div className="flex h-full w-full">
          <div
            className="bg-emerald-500 transition-all"
            style={{ width: `${independentWidth}%` }}
            title={`Independent Mastery: ${stats.solved_independent}`}
          />
          <div
            className="bg-amber-400 transition-all"
            style={{ width: `${hintWidth}%` }}
            title={`Hint-Assisted: ${stats.solved_with_hint}`}
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-slate-600 tabular-nums">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Mastered ({stats.solved_independent})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          With Hint ({stats.solved_with_hint})
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4 text-xs tabular-nums">
        <div className="rounded-xl bg-slate-50 px-3 py-2">
          <div className="text-[11px] text-slate-500">Core {stats.core_total}</div>
          <div className="mt-0.5 font-bold text-slate-900">
            {stats.core_solved} / {stats.core_total}
          </div>
        </div>
        <div className="rounded-xl bg-slate-50 px-3 py-2">
          <div className="text-[11px] text-slate-500">Stretch {stats.stretch_total}</div>
          <div className="mt-0.5 font-bold text-slate-900">
            {stats.stretch_solved} / {stats.stretch_total}
          </div>
        </div>
      </div>

      {weakestPattern && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                Focus Area: {weakestPattern.pattern_tag} ({weakestPattern.independent_solved}/
                {weakestPattern.total} independent)
              </p>
              <Link
                href={`/tracks/dsa?week=${weakestPattern.week_number}&filter=unsolved`}
                className="mt-1 inline-flex items-center gap-1 font-semibold text-amber-800 hover:underline"
              >
                Practice Remaining Unsolved
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

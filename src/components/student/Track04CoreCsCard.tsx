import Link from 'next/link';
import { ArrowRight, Database, RotateCcw, Terminal } from 'lucide-react';
import type { CoreCsSummaryStats } from '@/lib/queries/core-cs';

export function Track04CoreCsCard({ stats }: { stats: CoreCsSummaryStats }) {
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Database className="h-4.5 w-4.5 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900">
            Track 04: Core CS, SQL &amp; Git
          </h2>
        </div>
        <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700 tabular-nums">
          {stats.masteredCount}/{stats.totalProblems} Mastered
        </span>
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 tabular-nums">
          <span>6-Domain Engineering Mastery</span>
          <span>{stats.masteredPct}%</span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-600 transition-all"
            style={{ width: `${stats.masteredPct}%` }}
          />
        </div>
      </div>

      {stats.weakestDomain && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-700">
          <Terminal className="h-3.5 w-3.5 shrink-0 text-blue-600" />
          <span>
            Next Domain: <strong>{stats.weakestDomain.domain}</strong> (
            {stats.weakestDomain.mastered}/{stats.weakestDomain.total} mastered)
          </span>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href="/tracks/core-cs"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          Open SQL &amp; CS Studio
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>

        {stats.dueRevisionsCount > 0 && (
          <Link
            href="/tracks/core-cs"
            className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 tabular-nums"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Due ({stats.dueRevisionsCount})
          </Link>
        )}
      </div>
    </section>
  );
}

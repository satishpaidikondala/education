import { AlertCircle } from 'lucide-react';
import type { BottleneckProblemRow } from '@/lib/admin/loadAdminPageData';

export function BottleneckProblemsTable({
  problems,
}: {
  problems: BottleneckProblemRow[];
}) {
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <AlertCircle className="h-4 w-4 text-amber-600" />
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Top Curriculum Bottleneck Problems
          </h2>
          <p className="text-[11px] text-slate-500">
            Ranked by highest average hints revealed and failed attempts so editors can sharpen
            pattern triggers.
          </p>
        </div>
      </div>

      {problems.length === 0 ? (
        <p className="mt-4 text-xs text-slate-500">
          Not enough student attempt telemetry collected yet.
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-2 pr-3">Problem</th>
                <th className="py-2 pr-3">Pattern</th>
                <th className="py-2 pr-3">Avg Hints</th>
                <th className="py-2 pr-3">Avg Attempts</th>
                <th className="py-2 text-right">Independent Solves</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {problems.map((row) => (
                <tr key={row.id}>
                  <td className="py-2.5 pr-3">
                    <span className="font-bold text-slate-900">{row.title}</span>{' '}
                    <span className="text-[11px] text-slate-400">(W{row.week_number})</span>
                  </td>
                  <td className="py-2.5 pr-3">
                    <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                      {row.pattern_tag}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 font-semibold text-amber-700">
                    {row.avg_hints_used}
                  </td>
                  <td className="py-2.5 pr-3 text-slate-700">{row.avg_attempts}</td>
                  <td className="py-2.5 text-right text-emerald-700 font-semibold">
                    {row.independent_solves} / {row.total_attempters}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

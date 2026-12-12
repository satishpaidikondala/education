'use client';

import type { DiChartConfig } from '@/modules/aptitude/types';

export function DiChartBlock({ config }: { config: DiChartConfig }) {
  const maxBar =
    config.bars && config.bars.length > 0
      ? Math.max(...config.bars.map((b) => b.value), 1)
      : 1;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-4">
      <h4 className="text-xs font-bold uppercase tracking-wide text-slate-700">
        {config.title}
      </h4>
      <p className="mt-1 text-xs text-slate-600">{config.passage}</p>

      {config.tableHeaders && config.tableRows && (
        <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-100/80 text-[11px] font-semibold text-slate-700">
              <tr>
                {config.tableHeaders.map((header) => (
                  <th key={header} className="px-3 py-2">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800 tabular-nums">
              {config.tableRows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-50/70">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-3 py-2 ${cIdx === 0 ? 'font-semibold text-slate-900' : ''}`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {config.bars && config.bars.length > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-4">
          {config.bars.map((bar) => {
            const pct = Math.max(12, Math.round((bar.value / maxBar) * 100));
            return (
              <div key={bar.label} className="flex flex-col justify-end gap-1.5">
                <div className="flex h-24 items-end rounded-md bg-slate-50 p-1.5">
                  <div
                    className="w-full rounded-sm bg-blue-600 transition-all"
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-semibold tabular-nums">
                  <span className="text-slate-600">{bar.label}</span>
                  <span className="text-slate-900">
                    {bar.value} {bar.unit ?? ''}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

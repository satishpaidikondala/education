import { CalendarDays } from 'lucide-react';
import type { DashboardHeatmapCell } from '@/lib/queries/student-dashboard';

interface ConsistencyHeatmapProps {
  cells: DashboardHeatmapCell[];
  solvedLast30Days: number;
}

function cellColorClass(count: number): string {
  if (count <= 0) return 'bg-slate-100';
  if (count === 1) return 'bg-emerald-200';
  if (count === 2) return 'bg-emerald-400';
  return 'bg-emerald-600';
}

export function ConsistencyHeatmap({ cells, solvedLast30Days }: ConsistencyHeatmapProps) {
  // Group 84 days into 12 vertical week columns (7 rows each)
  const columns: DashboardHeatmapCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    columns.push(cells.slice(i, i + 7));
  }

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-emerald-600" />
          <h2 className="text-sm font-bold text-slate-900">12-Week Solving Consistency Heatmap</h2>
        </div>
        <span className="text-xs font-semibold text-slate-600 tabular-nums">
          {solvedLast30Days} problems in last 30 days
        </span>
      </div>

      <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1">
        {columns.map((col, colIdx) => (
          <div key={colIdx} className="grid grid-rows-7 gap-1.5">
            {col.map((cell) => (
              <div
                key={cell.date}
                title={`${cell.date}: ${cell.count} solved`}
                className={`h-3.5 w-3.5 rounded-xs ${cellColorClass(cell.count)}`}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-end gap-1.5 text-[10px] text-slate-400">
        <span>Less</span>
        <span className="h-2.5 w-2.5 rounded-xs bg-slate-100" />
        <span className="h-2.5 w-2.5 rounded-xs bg-emerald-200" />
        <span className="h-2.5 w-2.5 rounded-xs bg-emerald-400" />
        <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" />
        <span>More</span>
      </div>
    </section>
  );
}

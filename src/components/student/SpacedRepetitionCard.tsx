import Link from 'next/link';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import type { DashboardRevisionItem } from '@/lib/queries/student-dashboard';

interface SpacedRepetitionCardProps {
  dueRevisions: DashboardRevisionItem[];
  dueCount: number;
  nextUpcomingDue: string | null;
}

const STAGE_LABEL: Record<number, string> = {
  1: 'Stage 1 (3d)',
  2: 'Stage 2 (7d)',
  3: 'Stage 3 (21d)',
};

export function SpacedRepetitionCard({
  dueRevisions,
  dueCount,
  nextUpcomingDue,
}: SpacedRepetitionCardProps) {
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2">
          <RotateCcw className="h-4 w-4 text-amber-600" />
          <h2 className="text-sm font-bold text-slate-900">
            Today&apos;s Spaced-Repetition Queue
          </h2>
        </div>
        <span className="rounded-md bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 tabular-nums">
          {dueCount} Due
        </span>
      </div>

      {dueRevisions.length === 0 ? (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-dashed border-emerald-200 bg-emerald-50/60 p-4 text-xs text-emerald-900">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              All due reviews cleared.{' '}
              {nextUpcomingDue
                ? `Next scheduled revision due on ${new Date(nextUpcomingDue).toLocaleDateString()}.`
                : 'Hint-assisted problems automatically enter a 3d → 7d → 21d solo review cycle.'}
            </span>
          </div>
        </div>
      ) : (
        <div className="mt-2 divide-y divide-slate-100">
          {dueRevisions.map((item) => {
            const stageText = STAGE_LABEL[item.revision_stage] ?? 'Stage 1 (3d)';
            return (
              <div
                key={item.problem_id}
                className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">{item.title}</span>
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                        item.difficulty === 'Easy'
                          ? 'bg-emerald-50 text-emerald-700'
                          : item.difficulty === 'Medium'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {item.difficulty}
                    </span>
                    <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                      {item.pattern_tag}
                    </span>
                    <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                      {stageText}
                    </span>
                  </div>
                </div>

                <Link
                  href={`/tracks/dsa?problemId=${encodeURIComponent(item.problem_id)}&mode=revision`}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-700"
                >
                  Re-solve Solo
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

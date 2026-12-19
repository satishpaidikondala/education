import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, Clock } from 'lucide-react';
import type { CrossTrackDueItem } from '@/lib/queries/cross-track-summary';

interface SpacedRepetitionQueueCardProps {
  items: CrossTrackDueItem[];
}

const TRACK_BADGE_LABELS: Record<CrossTrackDueItem['track_id'], string> = {
  '01': 'DSA',
  '02': 'Aptitude',
  '03': 'English',
  '04': 'Core CS',
};
const TRACK_BADGE_STYLES: Record<CrossTrackDueItem['track_id'], string> = {
  '01': 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-400/25',
  '02': 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-400/25',
  '03': 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/25',
  '04': 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/25',
};

export function SpacedRepetitionQueueCard({ items }: SpacedRepetitionQueueCardProps) {
  return (
    <section className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-white/10 dark:bg-[#0F1624] dark:shadow-none">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">
              Spaced Repetition Queue
            </p>
            <h2 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
              Due for Revision Today
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 tabular-nums dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-300">
            <Clock className="h-3.5 w-3.5" />
            {items.length} due
          </span>
        </div>

        {items.length === 0 ? (
          <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-400/25 dark:bg-emerald-500/10">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              All caught up across modules
            </div>
            <p className="mt-1 text-xs leading-relaxed text-emerald-700/90 dark:text-emerald-200/80">
              No spaced-repetition items are overdue today. Push your daily target by solving a new Core pattern problem.
            </p>
          </div>
        ) : (
          <ul className="mt-4 space-y-2">
            {items.slice(0, 4).map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  prefetch={false}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5 transition hover:border-blue-300 hover:bg-blue-50/40 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-indigo-400/40 dark:hover:bg-white/[0.06]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${TRACK_BADGE_STYLES[item.track_id]}`}
                      >
                        {TRACK_BADGE_LABELS[item.track_id]}
                      </span>
                      <span className="truncate text-xs font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {item.subtitle}
                    </p>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition group-hover:text-blue-600 dark:group-hover:text-indigo-400" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500 dark:border-white/10 dark:text-slate-400">
        <span>3d → 7d → 14d/21d solo mastery intervals</span>
        <Link
          href="/tracks/dsa?filter=unsolved"
          prefetch={false}
          className="font-semibold text-blue-600 hover:text-blue-700 dark:text-indigo-400 dark:hover:text-indigo-300"
        >
          Open DSA Queue
        </Link>
      </div>
    </section>
  );
}

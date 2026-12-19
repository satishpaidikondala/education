import Link from 'next/link';
import {
  ArrowRight,
  Calculator,
  Code2,
  Database,
  Mic,
  Rocket,
} from 'lucide-react';
import type { MultiTrackSummaryCard } from '@/lib/queries/cross-track-summary';

interface MultiTrackReadinessGridProps {
  cards: MultiTrackSummaryCard[];
}

const TRACK_ICON: Record<MultiTrackSummaryCard['track_id'], typeof Code2> = {
  '01': Code2,
  '02': Calculator,
  '03': Mic,
  '04': Database,
  '05': Rocket,
};

const TRACK_ACCENT: Record<MultiTrackSummaryCard['track_id'], string> = {
  '01': 'bg-indigo-600 text-white dark:bg-indigo-500',
  '02': 'bg-blue-600 text-white dark:bg-blue-500',
  '03': 'bg-emerald-600 text-white dark:bg-emerald-500',
  '04': 'bg-amber-600 text-white dark:bg-amber-500',
  '05': 'bg-violet-600 text-white dark:bg-violet-500',
};

export function MultiTrackReadinessGrid({ cards }: MultiTrackReadinessGridProps) {
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-white/10 dark:bg-[#0F1624] dark:shadow-none">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Core Readiness Modules
          </p>
          <h2 className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
            Skill Readiness Matrix
          </h2>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Jump straight into any study module
        </span>
      </div>

      <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((card) => {
          const Icon = TRACK_ICON[card.track_id];
          return (
            <Link
              key={card.track_id}
              href={card.href}
              prefetch={false}
              className="group flex flex-col justify-between rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 transition hover:border-blue-300 hover:bg-white hover:shadow-xs dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-indigo-400/40 dark:hover:bg-white/[0.06]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-lg ${TRACK_ACCENT[card.track_id]}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  {card.due_count > 0 ? (
                    <span className="rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 tabular-nums dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-300">
                      {card.due_count} due
                    </span>
                  ) : (
                    <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                      {card.progress_pct}%
                    </span>
                  )}
                </div>

                <h3 className="mt-3 truncate text-sm font-bold text-slate-900 dark:text-white">
                  {card.title}
                </h3>
                <p className="mt-0.5 text-xs font-semibold text-blue-700 tabular-nums dark:text-indigo-300">
                  {card.metric_label}
                </p>

                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all dark:bg-indigo-500"
                    style={{ width: `${Math.min(100, Math.max(0, card.progress_pct))}%` }}
                  />
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="truncate">{card.highlight_text}</span>
                <ArrowRight className="h-3 w-3 shrink-0 transition group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-indigo-400" />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

'use client';

import { useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2, Flame, Target } from 'lucide-react';
import type { PaceTier } from '@/lib/diagnostic/questions';

export interface OnboardingCompletionResult {
  diagnostic_score: number;
  diagnostic_breakdown: {
    logic: number;
    complexity: number;
    core_cs: number;
  };
  pace_tier: PaceTier;
  daily_problem_target: number;
  estimated_timeline: string;
  recommended_focus: string;
  redirect_to: string;
}

const PACE_LABELS: Record<PaceTier, { title: string; badgeClass: string }> = {
  foundation: {
    title: 'Steady Builder (Foundation)',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  standard: {
    title: 'Standard Placement Ready',
    badgeClass: 'border-blue-200 bg-blue-50 text-blue-700',
  },
  accelerated: {
    title: 'Fast-Track Product',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
};

export function Step3PlanSummary({ result }: { result: OnboardingCompletionResult }) {
  const router = useRouter();
  const tierMeta = PACE_LABELS[result.pace_tier];

  return (
    <div className="space-y-6 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Study Plan Activated
          </span>
          <h2 className="mt-2.5 text-xl font-bold text-slate-900">
            Your Track 01 Placement Roadmap Is Ready
          </h2>
        </div>

        <span className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${tierMeta.badgeClass}`}>
          {tierMeta.title}
        </span>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Baseline Score
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {result.diagnostic_score} / 12
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <span>Daily Target</span>
            <Target className="h-3.5 w-3.5 text-blue-600" />
          </div>
          <div className="mt-1 text-2xl font-bold text-blue-600 tabular-nums">
            {result.daily_problem_target} problems / day
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <span>Est. Track 01</span>
            <Flame className="h-3.5 w-3.5 text-amber-500" />
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900">{result.estimated_timeline}</div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Diagnostic Breakdown
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {[
            { label: 'Programming Logic', score: result.diagnostic_breakdown.logic },
            { label: 'Complexity & DS', score: result.diagnostic_breakdown.complexity },
            { label: 'Core CS & Edge Cases', score: result.diagnostic_breakdown.core_cs },
          ].map((cat) => (
            <div key={cat.label} className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="text-xs font-semibold text-slate-700">{cat.label}</div>
              <div className="mt-1 font-mono text-sm font-bold text-blue-600 tabular-nums">
                {cat.score} / 4
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-xs leading-relaxed text-slate-800">
        <span className="font-bold text-blue-800">Recommended Focus: </span>
        {result.recommended_focus}
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={() => {
            router.push(result.redirect_to || '/dashboard');
            router.refresh();
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
        >
          Launch Student Dashboard
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

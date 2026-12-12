'use client';

import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Clock, RotateCcw, Trophy, XCircle } from 'lucide-react';
import type { TwoPassSummaryMetrics } from '@/lib/aptitude/quadrant-classifier';
import type { SectionalScoreEntry } from '@/modules/aptitude/types';

export interface MockScorecardData {
  sessionId: string;
  companyName: string;
  totalScore: number;
  totalQuestions: number;
  totalPct: number;
  sectionalScores: Record<string, SectionalScoreEntry>;
  twoPassMetrics: TwoPassSummaryMetrics;
  weakTopics: Array<{ topic: string; accuracyPct: number }>;
}

export function MockScorecardReport({
  report,
  onRetake,
}: {
  report: MockScorecardData;
  onRetake: () => void;
}) {
  const sections = Object.values(report.sectionalScores);
  const allSectionsPassed = sections.every((s) => s.passed);
  const quad = report.twoPassMetrics.quadrantBreakdown;
  const quadTotal = Math.max(
    1,
    quad.fast_accurate + quad.slow_accurate + quad.silly_mistake + quad.concept_gap
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-5 py-6">
      {/* Header Summary Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-md px-2.5 py-0.5 text-xs font-bold ${
                  allSectionsPassed
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {allSectionsPassed ? 'Cleared All Sectional Cutoffs' : 'Sectional Cutoff Missed'}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                {report.companyName}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">
              Mock Scorecard: {report.totalScore}/{report.totalQuestions} ({report.totalPct}%)
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Missed &amp; slow answers have been added to your 3d/7d/14d Track 02 spaced-repetition queue.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onRetake}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              New Mock Run
            </button>
            <Link
              href="/tracks/aptitude?filter=due_revision"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Review Queued Weak Drills
            </Link>
          </div>
        </div>

        {/* Two-Pass Telemetry Strip */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Pass-1 Average Pace
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xl font-bold text-slate-900 tabular-nums">
              <Clock className="h-4 w-4 text-blue-600" />
              {report.twoPassMetrics.pass1AvgSec}s / Q
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Pass-2 Recovery Rate
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xl font-bold text-slate-900 tabular-nums">
              <Trophy className="h-4 w-4 text-amber-600" />
              {report.twoPassMetrics.pass2RecoveryPct}%
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Time Sunk Over 90s/Q
            </p>
            <p className="mt-1 text-xl font-bold text-rose-700 tabular-nums">
              {report.twoPassMetrics.timeLostOver90Sec}s lost
            </p>
          </div>
        </div>
      </div>

      {/* Sectional Cutoff Breakdown */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <h2 className="text-sm font-bold text-slate-900">Sectional Cutoff Breakdown</h2>
        <div className="mt-3 divide-y divide-slate-100">
          {sections.map((sec) => (
            <div
              key={sec.sectionId}
              className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
            >
              <div className="flex items-center gap-2.5">
                {sec.passed ? (
                  <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />
                ) : (
                  <XCircle className="h-4.5 w-4.5 text-rose-600" />
                )}
                <div>
                  <p className="font-bold text-slate-900">{sec.label}</p>
                  <p className="text-slate-500 tabular-nums">
                    Cutoff: {sec.cutoff} • Avg Pace: {sec.avgTimeSec}s/Q
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-bold text-slate-900 tabular-nums">
                  {sec.score} / {sec.total}
                </span>
                <span
                  className={`rounded-lg px-2.5 py-1 font-bold ${
                    sec.passed
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {sec.passed ? 'CLEARED' : 'MISSED'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4-Quadrant Breakdown + Weak Topics */}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h2 className="text-sm font-bold text-slate-900">4-Quadrant Speed Distribution</h2>
          <div className="mt-3 space-y-2.5 text-xs">
            {[
              { label: 'Fast & Accurate', count: quad.fast_accurate, bar: 'bg-emerald-500' },
              { label: 'Slow & Accurate', count: quad.slow_accurate, bar: 'bg-amber-500' },
              { label: 'Silly Mistakes (<25s)', count: quad.silly_mistake, bar: 'bg-orange-500' },
              { label: 'Concept Gaps', count: quad.concept_gap, bar: 'bg-rose-500' },
            ].map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between font-semibold text-slate-700 tabular-nums">
                  <span>{row.label}</span>
                  <span>{row.count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${row.bar}`}
                    style={{ width: `${Math.round((row.count / quadTotal) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h2 className="text-sm font-bold text-slate-900">Priority Revision Topics</h2>
          {report.weakTopics.length === 0 ? (
            <p className="mt-3 text-xs text-emerald-700">
              100% accuracy across all tested topics in this mock run!
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {report.weakTopics.map((wt) => (
                <div
                  key={wt.topic}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs"
                >
                  <span className="font-semibold text-slate-800">{wt.topic}</span>
                  <span className="font-bold text-rose-700 tabular-nums">
                    {wt.accuracyPct}% accuracy
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

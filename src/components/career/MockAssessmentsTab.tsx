import Link from 'next/link';
import { Award, Clock, Play, ShieldAlert } from 'lucide-react';
import type { MockAssessmentSpec } from '@/modules/career/catalog';
import type { StoredMockAttempt } from '@/modules/career/localStore';

interface MockAssessmentsTabProps {
  mockTests: MockAssessmentSpec[];
  attempts: StoredMockAttempt[];
}

export function MockAssessmentsTab({ mockTests, attempts }: MockAssessmentsTabProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <div>
          <span className="font-bold">Strict Placement Exam Guardrails:</span> Each 75-minute mock
          runs full-screen with 10 Core MCQs + 2 DSA problems, hints/editorials disabled, and
          automatic submission when time expires.
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {mockTests.map((mock) => (
          <div
            key={mock.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
          >
            <div>
              <span className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                {mock.target_tier}
              </span>
              <h3 className="mt-2.5 text-sm font-bold text-slate-900">{mock.title}</h3>
              <p className="mt-1.5 text-xs text-slate-500">
                {mock.mcq_questions.length} Core MCQs + {mock.coding_problem_ids.length} Judge0
                Coding Problems
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 tabular-nums">
                <Clock className="h-3.5 w-3.5" />
                {mock.duration_minutes} mins
              </span>

              <Link
                href={`/career/mock/${encodeURIComponent(mock.id)}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
              >
                <Play className="h-3 w-3 fill-current" />
                Start Mock
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Past Scorecards */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Award className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-bold text-slate-900">Past Attempt Scorecards</h3>
        </div>

        {attempts.length === 0 ? (
          <p className="mt-4 text-xs text-slate-500">
            No completed mock assessments yet. Launch a 75-minute mock above to benchmark your
            placement readiness.
          </p>
        ) : (
          <div className="mt-2 divide-y divide-slate-100">
            {attempts.map((att) => (
              <div
                key={att.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900">{att.title}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                    Submitted {new Date(att.submitted_at).toLocaleString()} • Time:{' '}
                    {Math.round(att.time_taken_sec / 60)}m
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 tabular-nums">
                  <span className="rounded-md bg-slate-100 px-2.5 py-1 font-semibold text-slate-700">
                    MCQs: {att.mcq_score}/{att.mcq_total}
                  </span>
                  <span className="rounded-md bg-blue-50 px-2.5 py-1 font-semibold text-blue-700">
                    Coding: {att.coding_score}/{att.coding_total}
                  </span>
                  <span
                    className={`rounded-md px-2.5 py-1 font-bold ${
                      att.total_percentage >= 70
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {att.total_percentage}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Lock, Search, Unlock } from 'lucide-react';
import type { CareerEligibility, GatedJobOutput } from '@/lib/career/eligibility';
import type { JobApplicationStatus } from '@/modules/career/localStore';

interface GatedJobBoardTabProps {
  eligibility: CareerEligibility;
  jobs: GatedJobOutput[];
  initialApplications: Record<string, JobApplicationStatus>;
}

export function GatedJobBoardTab({
  eligibility,
  jobs,
  initialApplications,
}: GatedJobBoardTabProps) {
  const [applications, setApplications] =
    useState<Record<string, JobApplicationStatus>>(initialApplications);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter(
      (j) =>
        j.company_name.toLowerCase().includes(q) ||
        j.role_title.toLowerCase().includes(q) ||
        j.location.toLowerCase().includes(q) ||
        j.required_stack.some((s) => s.toLowerCase().includes(q))
    );
  }, [jobs, searchQuery]);

  const handleStatusChange = async (jobId: string, status: JobApplicationStatus) => {
    setApplications((prev) => ({ ...prev, [jobId]: status }));
    await fetch(`/api/career/jobs/${encodeURIComponent(jobId)}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
  };

  return (
    <div className="space-y-5">
      {/* Gate Milestone Banner */}
      {!eligibility.unlocked ? (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/80 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <h3 className="text-sm font-bold text-amber-950">
                Job Board Locked ({eligibility.current_completion_pct}% /{' '}
                {eligibility.required_completion_pct}% Independent Mastery)
              </h3>
              <p className="mt-0.5 text-xs text-amber-900">
                Solve <strong>{eligibility.problems_remaining}</strong> more problems independently
                in Track 01 to unlock employer names and direct referral apply URLs.
              </p>
            </div>
          </div>

          <Link
            href="/tracks/dsa"
            className="shrink-0 rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-amber-700"
          >
            Continue Track 01 →
          </Link>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900">
          <span className="inline-flex items-center gap-2 font-bold">
            <Unlock className="h-4 w-4 text-emerald-600" />
            Milestone Achieved ({eligibility.current_completion_pct}% Independent Mastery) — Full
            Referral Board Unlocked
          </span>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter by role, tech stack, location..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
        />
      </div>

      {/* Job Cards */}
      <div className="space-y-3">
        {filteredJobs.map((job) => {
          const trackedStatus = applications[job.id] ?? 'saved';
          return (
            <div
              key={job.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-sm font-bold ${
                      job.is_locked ? 'select-none text-slate-400 blur-[2px]' : 'text-slate-900'
                    }`}
                  >
                    {job.company_name}
                  </span>
                  <span className="text-xs font-semibold text-slate-700">{job.role_title}</span>
                  <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                    {job.ctc_lpa_range}
                  </span>
                  <span className="text-xs text-slate-400">{job.location}</span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {job.required_stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                    >
                      {tech}
                    </span>
                  ))}
                  {job.deadline && (
                    <span className="text-[11px] text-slate-400">
                      • Deadline: {job.deadline}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                {job.is_locked || !job.apply_url ? (
                  <span className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-500">
                    <Lock className="h-3.5 w-3.5" />
                    Unlocks at {job.min_completion_pct}%
                  </span>
                ) : (
                  <>
                    <select
                      value={trackedStatus}
                      onChange={(e) =>
                        void handleStatusChange(job.id, e.target.value as JobApplicationStatus)
                      }
                      className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      <option value="saved">Saved</option>
                      <option value="applied">Applied</option>
                      <option value="interviewing">Interviewing</option>
                      <option value="rejected">Rejected</option>
                      <option value="offer">Offer</option>
                    </select>

                    <a
                      href={job.apply_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                    >
                      Apply
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

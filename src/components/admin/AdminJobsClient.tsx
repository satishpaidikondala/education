'use client';

import { useState } from 'react';
import { Archive, CheckCircle2, Clock, Plus } from 'lucide-react';
import type { MockAssessmentSpec } from '@/modules/career/catalog';
import { JobListingForm } from './JobListingForm';

export interface AdminJobRow {
  id: string;
  company_name: string;
  role_title: string;
  required_stack: string[];
  ctc_lpa_range: string;
  location: string;
  apply_url: string;
  min_completion_pct: number;
  deadline?: string | null;
  is_active: boolean;
}

export function AdminJobsClient({
  initialJobs,
  initialMocks,
}: {
  initialJobs: AdminJobRow[];
  initialMocks: MockAssessmentSpec[];
}) {
  const [tab, setTab] = useState<'jobs' | 'mocks'>('jobs');
  const [jobs, setJobs] = useState<AdminJobRow[]>(initialJobs);
  const [mocks, setMocks] = useState<MockAssessmentSpec[]>(initialMocks);
  const [showJobForm, setShowJobForm] = useState(false);

  const [mockTitle, setMockTitle] = useState('');
  const [mockTier, setMockTier] = useState('Product SDE-1');
  const [mockDuration, setMockDuration] = useState(75);
  const [mockProb1, setMockProb1] = useState('dsa-fnd-01');
  const [mockProb2, setMockProb2] = useState('dsa-arr-01');
  const [savingMock, setSavingMock] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const toggleJobActive = async (job: AdminJobRow) => {
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/jobs/${encodeURIComponent(job.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !job.is_active }),
      });
      const data = (await res.json()) as { error?: string; job?: AdminJobRow };
      if (!res.ok || !data.job) {
        throw new Error(data.error ?? 'Failed to update job.');
      }
      setJobs((prev) => prev.map((j) => (j.id === job.id ? data.job! : j)));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update job.');
    }
  };

  const handleArchiveExpired = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      const res = await fetch('/api/admin/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'archive_expired' }),
      });
      const data = (await res.json()) as { error?: string; archived_count?: number };
      if (!res.ok) {
        throw new Error(data.error ?? 'Failed to archive expired jobs.');
      }
      setInfoMsg(`Archived ${data.archived_count ?? 0} expired job listing(s).`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to archive expired jobs.');
    }
  };

  const handleCreateMock = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMock(true);
    setErrorMsg(null);
    try {
      const baseMcqs = initialMocks[0]?.mcq_questions ?? [];
      const res = await fetch('/api/admin/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'mock',
          title: mockTitle,
          target_tier: mockTier,
          duration_minutes: mockDuration,
          mcq_questions: baseMcqs,
          coding_problem_ids: [mockProb1.trim(), mockProb2.trim()],
        }),
      });
      const data = (await res.json()) as { error?: string; mock?: MockAssessmentSpec };
      if (!res.ok || !data.mock) {
        throw new Error(data.error ?? 'Failed to publish mock assessment.');
      }
      setMocks((prev) => [data.mock!, ...prev]);
      setMockTitle('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to publish mock.');
    } finally {
      setSavingMock(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
        <div>
          <h1 className="text-lg font-bold text-slate-900">
            Job Board &amp; Placement Mocks CMS
          </h1>
          <p className="text-xs text-slate-500">
            Manage 75%-gated job openings, archive expired drives, and assemble 75-minute mocks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setTab('jobs')}
              className={`rounded-lg px-3 py-1.5 font-semibold ${
                tab === 'jobs' ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Job Listings ({jobs.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('mocks')}
              className={`rounded-lg px-3 py-1.5 font-semibold ${
                tab === 'mocks' ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Mock Assessments ({mocks.length})
            </button>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
          {errorMsg}
        </div>
      )}
      {infoMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {infoMsg}
        </div>
      )}

      {tab === 'jobs' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => void handleArchiveExpired()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Clock className="h-3.5 w-3.5 text-amber-600" />
              Archive Expired Listings
            </button>
            <button
              type="button"
              onClick={() => setShowJobForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-3.5 w-3.5" />
              {showJobForm ? 'Close Form' : 'Publish Job Listing'}
            </button>
          </div>

          {showJobForm && (
            <JobListingForm
              onCancel={() => setShowJobForm(false)}
              onPublished={(job) => {
                setJobs((prev) => [job, ...prev]);
                setShowJobForm(false);
              }}
            />
          )}

          <div className="space-y-3">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">{job.company_name}</span>
                    <span className="text-xs font-semibold text-slate-700">{job.role_title}</span>
                    <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700 tabular-nums">
                      Gate: {job.min_completion_pct}%
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold ${
                        job.is_active
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {job.is_active ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <Archive className="h-3 w-3" />
                      )}
                      {job.is_active ? 'Active' : 'Archived'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {job.ctc_lpa_range} • {job.location} •{' '}
                    {job.deadline ? `Deadline ${job.deadline}` : 'No deadline'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void toggleJobActive(job)}
                  className="shrink-0 rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {job.is_active ? 'Archive' : 'Activate'}
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <form
            onSubmit={handleCreateMock}
            className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-xs shadow-2xs sm:grid-cols-5"
          >
            <input
              type="text"
              required
              value={mockTitle}
              onChange={(e) => setMockTitle(e.target.value)}
              placeholder="Mock Assessment Title"
              className="rounded-xl border border-slate-200 px-3 py-2 sm:col-span-2"
            />
            <input
              type="text"
              required
              value={mockTier}
              onChange={(e) => setMockTier(e.target.value)}
              placeholder="Target Tier"
              className="rounded-xl border border-slate-200 px-3 py-2"
            />
            <input
              type="text"
              required
              value={mockProb1}
              onChange={(e) => setMockProb1(e.target.value)}
              placeholder="DSA ID 1"
              className="rounded-xl border border-slate-200 px-3 py-2 font-mono"
            />
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={mockProb2}
                onChange={(e) => setMockProb2(e.target.value)}
                placeholder="DSA ID 2"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono"
              />
              <input
                type="number"
                min={10}
                max={180}
                value={mockDuration}
                onChange={(e) => setMockDuration(Number(e.target.value))}
                className="w-20 rounded-xl border border-slate-200 px-2 py-2"
              />
            </div>
            <div className="flex justify-end sm:col-span-5">
              <button
                type="submit"
                disabled={savingMock}
                className="rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {savingMock ? 'Publishing...' : 'Add Mock Assessment'}
              </button>
            </div>
          </form>

          <div className="space-y-2.5">
            {mocks.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 text-xs shadow-2xs"
              >
                <div>
                  <span className="font-bold text-slate-900">{m.title}</span>{' '}
                  <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                    {m.target_tier}
                  </span>
                  <p className="mt-1 text-slate-500 tabular-nums">
                    {m.duration_minutes}m • {m.mcq_questions.length} MCQs • Coding:{' '}
                    {m.coding_problem_ids.join(', ')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  GitPullRequest,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { RoleCapstoneAuditReport } from '@/lib/role-tracks/repo-auditor';
import type {
  RoleMilestone,
  RoleTrackDefinition,
  UserRoleCapstoneSubmission,
  UserRoleMilestoneProgress,
} from '@/modules/role-tracks/types';

export function Tab3MilestoneAndRepoAuditor({
  track,
  milestone,
  progress,
  capstoneSubmission,
  hintsUsed,
  onMilestoneUpdated,
  onCapstoneVerified,
}: {
  track: RoleTrackDefinition;
  milestone: RoleMilestone;
  progress?: UserRoleMilestoneProgress;
  capstoneSubmission: UserRoleCapstoneSubmission | null;
  hintsUsed: number;
  onMilestoneUpdated: (updated: UserRoleMilestoneProgress) => void;
  onCapstoneVerified: (sub: UserRoleCapstoneSubmission) => void;
}) {
  const [checkedIds, setCheckedIds] = useState<string[]>(
    progress?.completed_checklist_ids ?? []
  );
  const [savingMilestone, setSavingMilestone] = useState(false);

  // Capstone Auditor fields
  const [briefId, setBriefId] = useState(
    capstoneSubmission?.brief_id ?? track.capstone_briefs[0]?.brief_id ?? ''
  );
  const [githubRepoUrl, setGithubRepoUrl] = useState(
    capstoneSubmission?.github_repo_url ?? ''
  );
  const [liveDemoUrl, setLiveDemoUrl] = useState(
    capstoneSubmission?.live_demo_url ?? ''
  );
  const [selfChecked, setSelfChecked] = useState(
    capstoneSubmission?.self_checklist_completed ?? false
  );
  const [verifying, setVerifying] = useState(false);
  const [auditReport, setAuditReport] = useState<RoleCapstoneAuditReport | null>(
    capstoneSubmission?.audit_report ?? null
  );
  const [auditError, setAuditError] = useState<string | null>(null);

  const toggleChecklist = async (id: string) => {
    const next = checkedIds.includes(id)
      ? checkedIds.filter((c) => c !== id)
      : [...checkedIds, id];
    setCheckedIds(next);
    setSavingMilestone(true);
    try {
      const resp = await fetch('/api/v1/role-tracks/milestone/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          milestoneId: milestone.milestone_id,
          completedChecklistIds: next,
          hintsUsed,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.progress) {
        onMilestoneUpdated(data.progress as UserRoleMilestoneProgress);
      }
    } finally {
      setSavingMilestone(false);
    }
  };

  const handleMarkMilestoneComplete = async () => {
    const allIds = milestone.acceptance_checklist.map((c) => c.id);
    setCheckedIds(allIds);
    setSavingMilestone(true);
    try {
      const resp = await fetch('/api/v1/role-tracks/milestone/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          milestoneId: milestone.milestone_id,
          completedChecklistIds: allIds,
          hintsUsed,
          markCompleted: true,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.progress) {
        onMilestoneUpdated(data.progress as UserRoleMilestoneProgress);
      }
    } finally {
      setSavingMilestone(false);
    }
  };

  const handleVerifyCapstone = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    setAuditError(null);
    try {
      const resp = await fetch('/api/v1/role-tracks/capstone/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trackId: track.track_id,
          briefId,
          githubRepoUrl,
          liveDemoUrl,
          selfChecklistCompleted: selfChecked,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error ?? 'Audit failed');
      setAuditReport(data.report as RoleCapstoneAuditReport);
      if (data.submission) {
        onCapstoneVerified(data.submission as UserRoleCapstoneSubmission);
      }
    } catch (err) {
      setAuditError(err instanceof Error ? err.message : 'Verification error');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5 p-6">
      {/* Acceptance Checklist for current week */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Week {milestone.week_number} Engineering Acceptance Checklist
            </h3>
            <p className="text-xs text-slate-500">
              Verify each milestone engineering gate locally before moving to the next slice.
            </p>
          </div>
          <button
            type="button"
            disabled={savingMilestone}
            onClick={() => void handleMarkMilestoneComplete()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {progress?.status === 'completed' ? 'Week Completed' : 'Mark Week Completed'}
          </button>
        </div>

        <div className="mt-4 space-y-2">
          {milestone.acceptance_checklist.map((item) => {
            const checked = checkedIds.includes(item.id);
            return (
              <label
                key={item.id}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-xs font-semibold transition ${
                  checked
                    ? 'border-emerald-300 bg-emerald-50/70 text-emerald-900'
                    : 'border-slate-200 bg-slate-50/60 text-slate-800 hover:bg-slate-100/70'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => void toggleChecklist(item.id)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                <span>{item.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Automated GitHub + Live URL Verifier */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GitPullRequest className="h-4.5 w-4.5 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Automated GitHub &amp; Live Deployment Auditor
            </h3>
          </div>
          {capstoneSubmission?.verification_status === 'verified' && (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              Capstone Verified
            </span>
          )}
        </div>

        <p className="mt-1 text-xs text-slate-500">
          Runs 5 automated checks: public repo, &ge;8 commits, README &amp; secret hygiene, stack artifacts (`Dockerfile`/CI/manifests), and HTTP 200 live probe.
        </p>

        <form onSubmit={(e) => void handleVerifyCapstone(e)} className="mt-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <select
              value={briefId}
              onChange={(e) => setBriefId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
            >
              {track.capstone_briefs.map((b) => (
                <option key={b.brief_id} value={b.brief_id}>
                  {b.title}
                </option>
              ))}
            </select>

            <input
              type="url"
              required
              value={githubRepoUrl}
              onChange={(e) => setGithubRepoUrl(e.target.value)}
              placeholder="https://github.com/username/capstone-repo"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
            />

            <input
              type="url"
              required
              value={liveDemoUrl}
              onChange={(e) => setLiveDemoUrl(e.target.value)}
              placeholder="https://your-live-demo.vercel.app"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={selfChecked}
              onChange={(e) => setSelfChecked(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            I confirm my demo layer ({track.demo_layer_requirement}) works cleanly in incognito.
          </label>

          {auditError && (
            <p className="text-xs font-semibold text-rose-600">{auditError}</p>
          )}

          <button
            type="submit"
            disabled={verifying}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            {verifying ? 'Auditing GitHub & Live Endpoint...' : 'Run 5-Point Capstone Audit'}
          </button>
        </form>

        {auditReport && (
          <div className="mt-4 space-y-2">
            {auditReport.checks.map((chk) => (
              <div
                key={chk.id}
                className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs ${
                  chk.passed
                    ? 'border-emerald-200 bg-emerald-50/60 text-emerald-900'
                    : 'border-rose-200 bg-rose-50/60 text-rose-900'
                }`}
              >
                {chk.passed ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                )}
                <div>
                  <p className="font-bold">{chk.label}</p>
                  <p className="opacity-90">{chk.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

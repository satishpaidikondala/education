'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCode2,
  GitBranch,
  Globe,
  ListChecks,
  ShieldCheck,
} from 'lucide-react';
import type { CapstoneAuditReport, CapstoneSubmissionStatus } from '@/lib/github/auditor';
import type { CapstoneBriefItem } from '@/modules/placement/catalog';
import type { StoredCapstoneSubmission } from '@/modules/placement/localSubmissions';
import { AuditReportCard } from './AuditReportCard';
import { EngineeringChecklist } from './EngineeringChecklist';

interface ProjectWorkspaceShellProps {
  brief: CapstoneBriefItem;
  initialSubmission: StoredCapstoneSubmission | null;
}

export function ProjectWorkspaceShell({ brief, initialSubmission }: ProjectWorkspaceShellProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'specs' | 'milestones' | 'submit'>('specs');
  const [repoUrl, setRepoUrl] = useState(initialSubmission?.github_repo_url ?? '');
  const [liveUrl, setLiveUrl] = useState(initialSubmission?.live_demo_url ?? '');
  const [status, setStatus] = useState<CapstoneSubmissionStatus>(
    initialSubmission?.status ?? 'in_progress'
  );
  const [repoVerified, setRepoVerified] = useState<boolean>(
    initialSubmission?.repo_verified ?? false
  );
  const [auditReport, setAuditReport] = useState<CapstoneAuditReport | null>(
    initialSubmission?.audit_report ?? null
  );
  const [checklistIds, setChecklistIds] = useState<string[]>(
    initialSubmission?.checklist_completed ?? []
  );
  const [auditing, setAuditing] = useState(false);
  const [savingChecklist, setSavingChecklist] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRunAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuditing(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/projects/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brief_id: brief.id,
          github_repo_url: repoUrl,
          live_demo_url: liveUrl,
          checklist_completed: checklistIds,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        status?: CapstoneSubmissionStatus;
        repo_verified?: boolean;
        audit_report?: CapstoneAuditReport;
      };
      if (!res.ok) {
        throw new Error(data.error ?? 'Automated audit failed.');
      }

      if (data.status) setStatus(data.status);
      setRepoVerified(Boolean(data.repo_verified));
      if (data.audit_report) setAuditReport(data.audit_report);
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to run automated audit.');
    } finally {
      setAuditing(false);
    }
  };

  const handleToggleChecklist = async (itemId: string) => {
    const nextIds = checklistIds.includes(itemId)
      ? checklistIds.filter((x) => x !== itemId)
      : [...checklistIds, itemId];
    setChecklistIds(nextIds);
    setSavingChecklist(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/projects/checklist', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brief_id: brief.id,
          checklist_completed: nextIds,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        status?: CapstoneSubmissionStatus;
      };
      if (!res.ok) {
        throw new Error(data.error ?? 'Failed to save checklist.');
      }
      if (data.status) setStatus(data.status);
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update checklist.');
    } finally {
      setSavingChecklist(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-5 py-7">
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Capstone Briefs
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
              {brief.target_role}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              <Clock className="h-3 w-3" />~{brief.estimated_hours}h
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-[11px] font-semibold ${
                status === 'verified'
                  ? 'bg-emerald-50 text-emerald-700'
                  : status === 'audit_passed'
                    ? 'bg-blue-50 text-blue-700'
                    : status === 'audit_failed'
                      ? 'bg-rose-50 text-rose-700'
                      : 'bg-amber-50 text-amber-800'
              }`}
            >
              {status === 'verified' && <ShieldCheck className="h-3 w-3" />}
              {status.replace('_', ' ').toUpperCase()}
            </span>
          </div>
        </div>

        <h1 className="mt-3 text-xl font-bold text-slate-900">{brief.title}</h1>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{brief.summary}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {brief.tech_stack.map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700"
            >
              {tech}
            </span>
          ))}
        </div>

        {/* 3-Tab Switcher */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {[
            { id: 'specs' as const, label: '1. Problem & Technical Specs', icon: FileCode2 },
            { id: 'milestones' as const, label: '2. Milestones & Standards', icon: ListChecks },
            { id: 'submit' as const, label: '3. Submit & Automated Audit', icon: ShieldCheck },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === id
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Problem Statement & Technical Specs */}
      {activeTab === 'specs' && (
        <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Architecture &amp; Spec Scope</h2>
            <p className="mt-1 text-xs text-slate-600">{brief.requirements_md}</p>
          </div>

          <pre className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50/70 p-4 font-sans text-xs leading-relaxed text-slate-800">
            {brief.specs_md}
          </pre>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setActiveTab('milestones')}
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Next: View Build Milestones →
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: Milestones & Engineering Standards */}
      {activeTab === 'milestones' && (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {brief.milestones.map((m) => (
              <div
                key={m.step}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs"
              >
                <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                  Milestone {m.step}
                </span>
                <h3 className="mt-2 text-sm font-bold text-slate-900">{m.title}</h3>
                <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600">
                  {m.tasks.map((task) => (
                    <li key={task} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                      <span>{task}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5 text-xs text-indigo-950">
            <h3 className="font-bold">Automated Audit Minimum Requirements</h3>
            <p className="mt-1 leading-relaxed">
              Before submitting, ensure your repository is Public, has at least{' '}
              <strong>5 non-merge commits</strong>, includes a detailed{' '}
              <strong>README.md (&ge; 500 chars)</strong>, tracks a <strong>.gitignore</strong>{' '}
              with zero committed <code>.env</code> files, and exposes a healthy public URL (when
              required).
            </p>
          </div>
        </div>
      )}

      {/* Tab 3: Submit & Automated Audit */}
      {activeTab === 'submit' && (
        <div className="space-y-5">
          <form
            onSubmit={handleRunAudit}
            className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs"
          >
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Submit Repository &amp; Deployment URLs
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Editing either URL resets verified state until the automated GitHub + HTTP audit
                passes again.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <GitBranch className="h-3.5 w-3.5 text-slate-500" />
                  Public GitHub Repository URL *
                </label>
                <input
                  type="url"
                  required
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="https://github.com/username/capstone-project"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <Globe className="h-3.5 w-3.5 text-slate-500" />
                  Live Deployment / Swagger URL {brief.requires_live_url ? '*' : '(Optional)'}
                </label>
                <input
                  type="url"
                  required={brief.requires_live_url}
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://your-app.onrender.com/docs"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                {errorMsg}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
              {repoUrl ? (
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                >
                  Open Repository
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <span className="text-[11px] text-slate-400">
                  Supports .git, trailing slashes, and branch subpaths
                </span>
              )}

              <button
                type="submit"
                disabled={auditing}
                className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                {auditing ? 'Running 5 GitHub Checks...' : 'Run Automated Audit'}
              </button>
            </div>
          </form>

          <AuditReportCard report={auditReport} />

          <EngineeringChecklist
            items={brief.checklist_items}
            completedIds={checklistIds}
            auditPassed={repoVerified}
            saving={savingChecklist}
            onToggleItem={(itemId) => void handleToggleChecklist(itemId)}
          />
        </div>
      )}
    </div>
  );
}

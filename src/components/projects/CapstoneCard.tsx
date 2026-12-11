import Link from 'next/link';
import { ArrowRight, Clock, ShieldCheck } from 'lucide-react';
import type { CapstoneBriefItem } from '@/modules/placement/catalog';
import type { StoredCapstoneSubmission } from '@/modules/placement/localSubmissions';

interface CapstoneCardProps {
  brief: CapstoneBriefItem;
  submission?: StoredCapstoneSubmission;
  isRoleRecommended: boolean;
}

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  verified: { label: 'Verified', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  audit_passed: {
    label: 'Audit Passed',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  audit_failed: {
    label: 'Fix Required',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  in_progress: {
    label: 'In Progress',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
  },
};

export function CapstoneCard({ brief, submission, isRoleRecommended }: CapstoneCardProps) {
  const statusInfo = submission ? STATUS_BADGE[submission.status] : null;
  const checklistDone = submission?.checklist_completed.length ?? 0;

  return (
    <div
      className={`flex flex-col justify-between rounded-2xl border bg-white p-6 shadow-2xs transition hover:border-blue-300 ${
        isRoleRecommended ? 'border-blue-300 ring-1 ring-blue-100' : 'border-slate-200/90'
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
            {brief.target_role}
          </span>

          <div className="flex flex-wrap items-center gap-1.5">
            {isRoleRecommended && (
              <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                Recommended
              </span>
            )}
            {statusInfo && (
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${statusInfo.className}`}
              >
                {submission?.status === 'verified' && <ShieldCheck className="h-3 w-3" />}
                {statusInfo.label}
              </span>
            )}
            <span
              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                brief.difficulty === 'Advanced'
                  ? 'bg-rose-50 text-rose-700'
                  : 'bg-amber-50 text-amber-800'
              }`}
            >
              {brief.difficulty}
            </span>
          </div>
        </div>

        <h2 className="mt-3 text-base font-bold text-slate-900">{brief.title}</h2>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{brief.summary}</p>

        {brief.tech_stack.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {brief.tech_stack.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600"
              >
                {tech}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
        <div className="flex items-center gap-3 text-slate-500 tabular-nums">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            ~{brief.estimated_hours}h
          </span>
          <span>
            Checklist {checklistDone}/{brief.checklist_items.length}
          </span>
        </div>

        <Link
          href={`/projects/${encodeURIComponent(brief.slug)}`}
          className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
        >
          Open Brief
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

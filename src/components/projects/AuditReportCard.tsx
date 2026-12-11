import { CheckCircle2, Clock, GitBranch, XCircle } from 'lucide-react';
import type { CapstoneAuditReport } from '@/lib/github/auditor';

export function AuditReportCard({ report }: { report: CapstoneAuditReport | null }) {
  if (!report) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
        Submit your GitHub repository URL and run the automated audit to view all 5 verification
        checks here.
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Automated Audit Report</h3>
          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500 tabular-nums">
            <GitBranch className="h-3 w-3" />
            Branch: {report.default_branch} • {report.commit_count} commits • README{' '}
            {report.readme_chars} chars
            {report.primary_language ? ` • ${report.primary_language}` : ''}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
          <Clock className="h-3 w-3" />
          {new Date(report.checked_at).toLocaleString()}
        </span>
      </div>

      <div className="space-y-2">
        {report.checks.map((chk) => (
          <div
            key={chk.id}
            className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
              chk.passed
                ? 'border-emerald-200 bg-emerald-50/50 text-emerald-950'
                : 'border-rose-200 bg-rose-50/60 text-rose-950'
            }`}
          >
            {chk.passed ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            )}
            <div>
              <p className="font-bold">{chk.label}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed opacity-90">{chk.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

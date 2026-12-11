'use client';

import { useMemo, useState } from 'react';
import { FolderGit2, ShieldCheck } from 'lucide-react';
import type { CapstoneBriefItem } from '@/modules/placement/catalog';
import type { StoredCapstoneSubmission } from '@/modules/placement/localSubmissions';
import { CapstoneCard } from './CapstoneCard';
import { CapstoneFilterBar } from './CapstoneFilterBar';

interface ProjectsCatalogClientProps {
  briefs: CapstoneBriefItem[];
  targetRole: string | null;
  submissions: Record<string, StoredCapstoneSubmission>;
}

export function ProjectsCatalogClient({
  briefs,
  targetRole,
  submissions,
}: ProjectsCatalogClientProps) {
  const roles = useMemo(
    () => Array.from(new Set(briefs.map((b) => b.target_role))),
    [briefs]
  );

  const defaultRole =
    targetRole && roles.some((r) => r.toLowerCase() === targetRole.toLowerCase())
      ? roles.find((r) => r.toLowerCase() === targetRole.toLowerCase())!
      : 'All Roles';

  const [roleFilter, setRoleFilter] = useState<string>(defaultRole);
  const [difficultyFilter, setDifficultyFilter] = useState<
    'All' | 'Beginner' | 'Intermediate' | 'Advanced'
  >('All');
  const [statusFilter, setStatusFilter] = useState<
    'All' | 'not_started' | 'audit_passed' | 'verified'
  >('All');

  const verifiedCount = useMemo(
    () => Object.values(submissions).filter((s) => s.status === 'verified').length,
    [submissions]
  );

  const filteredBriefs = useMemo(() => {
    return briefs.filter((b) => {
      if (roleFilter !== 'All Roles' && b.target_role !== roleFilter) return false;
      if (difficultyFilter !== 'All' && b.difficulty !== difficultyFilter) return false;
      const sub = submissions[b.id];
      if (statusFilter === 'not_started' && sub) return false;
      if (statusFilter === 'audit_passed' && sub?.status !== 'audit_passed') return false;
      if (statusFilter === 'verified' && sub?.status !== 'verified') return false;
      return true;
    });
  }, [briefs, roleFilter, difficultyFilter, statusFilter, submissions]);

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-5 py-7">
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <FolderGit2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Capstone Projects &amp; Portfolio Verification
              </h1>
              <p className="text-xs text-slate-500">
                Build production capstones tailored to your target role, run the 5-point GitHub
                auditor, and unlock Verified status.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {targetRole && (
              <span className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                Target: {targetRole}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 tabular-nums">
              <ShieldCheck className="h-3.5 w-3.5" />
              {verifiedCount} Verified
            </span>
          </div>
        </div>
      </div>

      <CapstoneFilterBar
        roles={roles}
        roleFilter={roleFilter}
        difficultyFilter={difficultyFilter}
        statusFilter={statusFilter}
        onChangeRole={setRoleFilter}
        onChangeDifficulty={setDifficultyFilter}
        onChangeStatus={setStatusFilter}
      />

      {filteredBriefs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
          No capstones match the selected filters. Switch to &ldquo;All Roles&rdquo; to browse the
          full catalog.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredBriefs.map((brief) => (
            <CapstoneCard
              key={brief.id}
              brief={brief}
              submission={submissions[brief.id]}
              isRoleRecommended={Boolean(
                targetRole && brief.target_role.toLowerCase() === targetRole.toLowerCase()
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}

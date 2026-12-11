'use client';

import { useMemo, useState } from 'react';
import { Search, Shield, UserCheck, UserX } from 'lucide-react';
import type { AdminUserRow } from '@/lib/admin/users';

interface UserManagementTableProps {
  currentAdminId: string;
  initialUsers: AdminUserRow[];
  initialError?: string | null;
}

export function UserManagementTable({
  currentAdminId,
  initialUsers,
  initialError = null,
}: UserManagementTableProps) {
  const [users, setUsers] = useState<AdminUserRow[]>(initialUsers);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'student' | 'admin'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [onboardingFilter, setOnboardingFilter] = useState<'all' | 'completed' | 'pending'>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialError);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (statusFilter === 'active' && !u.is_active) return false;
      if (statusFilter === 'suspended' && u.is_active) return false;
      if (onboardingFilter === 'completed' && !u.onboarding_completed) return false;
      if (onboardingFilter === 'pending' && u.onboarding_completed) return false;
      if (!q) return true;
      return (
        u.full_name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.college_name ?? '').toLowerCase().includes(q)
      );
    });
  }, [users, searchQuery, roleFilter, statusFilter, onboardingFilter]);

  const patchUser = async (
    userId: string,
    payload: { is_active?: boolean; role?: 'student' | 'admin' }
  ) => {
    setBusyId(userId);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        error?: string;
        updated?: { id: string; is_active: boolean; role: 'student' | 'admin' };
      };
      if (!res.ok || !data.updated) {
        throw new Error(data.error ?? 'Failed to update user.');
      }
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId
            ? { ...u, is_active: data.updated!.is_active, role: data.updated!.role }
            : u
        )
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update user.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900">User &amp; Role Governance</h1>
            <p className="text-xs text-slate-500">
              Search accounts, audit onboarding &amp; DSA progress, suspend users, or promote
              admins.
            </p>
          </div>

          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, email, college..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3 text-xs">
          <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {(['all', 'student', 'admin'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`rounded-md px-2.5 py-1 font-semibold capitalize ${
                  roleFilter === r ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-600'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {(['all', 'active', 'suspended'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`rounded-md px-2.5 py-1 font-semibold capitalize ${
                  statusFilter === s ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-600'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {(['all', 'completed', 'pending'] as const).map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => setOnboardingFilter(o)}
                className={`rounded-md px-2.5 py-1 font-semibold capitalize ${
                  onboardingFilter === o
                    ? 'bg-white text-indigo-700 shadow-2xs'
                    : 'text-slate-600'
                }`}
              >
                Onboarding: {o}
              </button>
            ))}
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
          {errorMsg}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">College &amp; Role</th>
              <th className="px-4 py-3">Diagnostic</th>
              <th className="px-4 py-3">Track 01</th>
              <th className="px-4 py-3">Capstones</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 tabular-nums">
            {filteredUsers.map((u) => {
              const isSelf = u.id === currentAdminId;
              const nextRole = u.role === 'admin' ? 'student' : 'admin';

              return (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900">{u.full_name}</div>
                    <div className="text-[11px] text-slate-500">{u.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-slate-800">
                      {u.college_name ? `${u.college_name} (${u.graduation_year})` : '—'}
                    </div>
                    <div className="text-[11px] text-slate-500">{u.target_role ?? '—'}</div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-800">
                    {u.diagnostic_score ?? 0}/12
                  </td>
                  <td className="px-4 py-3 font-semibold text-blue-700">{u.solved_count}/180</td>
                  <td className="px-4 py-3 font-semibold text-indigo-700">
                    {u.capstones_verified} verified
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          u.role === 'admin'
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {u.role}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                          u.is_active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {u.is_active ? 'Active' : 'Suspended'}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {isSelf ? (
                      <span className="text-[11px] font-semibold text-slate-400">You</span>
                    ) : (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() => void patchUser(u.id, { role: nextRole })}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                          <Shield className="h-3 w-3 text-indigo-600" />
                          {u.role === 'admin' ? 'Revoke Admin' : 'Make Admin'}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() => void patchUser(u.id, { is_active: !u.is_active })}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold disabled:opacity-50 ${
                            u.is_active
                              ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {u.is_active ? (
                            <>
                              <UserX className="h-3 w-3" />
                              Suspend
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3 w-3" />
                              Activate
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

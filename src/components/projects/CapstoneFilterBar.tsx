'use client';

interface CapstoneFilterBarProps {
  roles: string[];
  roleFilter: string;
  difficultyFilter: 'All' | 'Beginner' | 'Intermediate' | 'Advanced';
  statusFilter: 'All' | 'not_started' | 'audit_passed' | 'verified';
  onChangeRole: (role: string) => void;
  onChangeDifficulty: (diff: 'All' | 'Beginner' | 'Intermediate' | 'Advanced') => void;
  onChangeStatus: (st: 'All' | 'not_started' | 'audit_passed' | 'verified') => void;
}

export function CapstoneFilterBar({
  roles,
  roleFilter,
  difficultyFilter,
  statusFilter,
  onChangeRole,
  onChangeDifficulty,
  onChangeStatus,
}: CapstoneFilterBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
      <div className="flex flex-wrap items-center gap-1.5">
        {['All Roles', ...roles].map((role) => {
          const active = roleFilter === role;
          return (
            <button
              key={role}
              type="button"
              onClick={() => onChangeRole(role)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                active
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {role}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={difficultyFilter}
          onChange={(e) =>
            onChangeDifficulty(
              e.target.value as 'All' | 'Beginner' | 'Intermediate' | 'Advanced'
            )
          }
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
        >
          <option value="All">All Difficulties</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) =>
            onChangeStatus(
              e.target.value as 'All' | 'not_started' | 'audit_passed' | 'verified'
            )
          }
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
        >
          <option value="All">All Statuses</option>
          <option value="not_started">Not Started</option>
          <option value="audit_passed">Audit Passed</option>
          <option value="verified">Verified</option>
        </select>
      </div>
    </div>
  );
}

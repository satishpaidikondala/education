import type { AdminDashboardStats } from '@/lib/admin/loadAdminPageData';

export function PlatformKpiGrid({ stats }: { stats: AdminDashboardStats }) {
  const onboardingPct =
    stats.studentsCount > 0 ? Math.round((stats.onboardedCount / stats.studentsCount) * 100) : 0;

  const cards = [
    {
      label: 'Total Students',
      value: String(stats.studentsCount),
      sub: `+${stats.newStudents7d} in last 7d`,
      accent: 'text-slate-900',
    },
    {
      label: 'Onboarding Rate',
      value: `${onboardingPct}%`,
      sub: `${stats.onboardedCount} / ${stats.studentsCount} calibrated`,
      accent: 'text-blue-600',
    },
    {
      label: 'Daily Active Solvers (IST)',
      value: String(stats.dailyActiveSolvers),
      sub: 'Updated Track 01 today',
      accent: 'text-emerald-600',
    },
    {
      label: 'Avg Track 01 Mastery',
      value: `${stats.avgDsaMastered} / 180`,
      sub: 'Independent solves / student',
      accent: 'text-indigo-600',
    },
    {
      label: 'Job-Board Unlocked',
      value: String(stats.jobBoardUnlockedStudents),
      sub: '>= 75% mastery (135+ solved)',
      accent: 'text-amber-600',
    },
  ];

  return (
    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((c) => (
        <div
          key={c.label}
          className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs"
        >
          <p className="text-[11px] font-semibold text-slate-500">{c.label}</p>
          <p className={`mt-1 text-2xl font-bold tabular-nums ${c.accent}`}>{c.value}</p>
          <p className="mt-1 text-[11px] text-slate-500 tabular-nums">{c.sub}</p>
        </div>
      ))}
    </div>
  );
}

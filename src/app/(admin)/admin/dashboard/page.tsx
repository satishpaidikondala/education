import { AlertTriangle, BarChart3 } from 'lucide-react';
import { BottleneckProblemsTable } from '@/components/admin/BottleneckProblemsTable';
import { PlatformKpiGrid } from '@/components/admin/PlatformKpiGrid';
import { loadAdminDashboardStats } from '@/lib/admin/loadAdminPageData';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const stats = await loadAdminDashboardStats();
  const maxRoleCount = Math.max(1, ...stats.roleDistribution.map((r) => r.student_count));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Platform Telemetry Overview</h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Student onboarding funnel, Track 01 mastery velocity, and curriculum bottlenecks.
        </p>
      </div>

      {stats.isDemoMode ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <div>
            <span className="font-semibold">Demo Admin Mode Active (No Supabase Keys Required).</span>{' '}
            Telemetry summarizes local demo data. Add Supabase keys in{' '}
            <code className="font-mono">.env.local</code> for live database persistence.
          </div>
        </div>
      ) : (
        !stats.serviceRoleConfigured && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <span className="font-semibold">
                `SUPABASE_SERVICE_ROLE_KEY` not detected.
              </span>{' '}
              Add it to `.env.local` to sync Auth `app_metadata.role` during admin promotions.
            </div>
          </div>
        )
      )}

      {stats.loadError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {stats.loadError}
        </div>
      )}

      <PlatformKpiGrid stats={stats} />

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <BottleneckProblemsTable problems={stats.bottleneckProblems} />
        </div>

        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs lg:col-span-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <BarChart3 className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Target Role Distribution</h2>
          </div>

          {stats.roleDistribution.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500">No student role profiles recorded yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {stats.roleDistribution.map((r) => (
                <div key={r.target_role} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between font-semibold text-slate-700 tabular-nums">
                    <span>{r.target_role}</span>
                    <span>{r.student_count}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${Math.round((r.student_count / maxRoleCount) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

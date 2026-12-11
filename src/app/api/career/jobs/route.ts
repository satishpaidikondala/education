import { NextResponse } from 'next/server';
import { evaluateCareerEligibility, filterAndRedactJobs } from '@/lib/career/eligibility';
import { getRawJobsFromDbOrCatalog } from '@/lib/queries/career';
import { getStudentDashboardData, toIstDateKey } from '@/lib/queries/student-dashboard';
import { resolveApiSession } from '@/lib/supabase/api-auth';

export async function GET() {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const dashboard = await getStudentDashboardData();
  const eligibility = evaluateCareerEligibility({
    solvedIndependent: dashboard?.dsa_stats.solved_independent ?? 0,
    totalProblems: dashboard?.dsa_stats.total_problems ?? 180,
    requiredPct: 75,
  });

  const rawJobs = await getRawJobsFromDbOrCatalog();
  const todayIst = toIstDateKey(new Date());
  const gatedJobs = filterAndRedactJobs({
    jobs: rawJobs,
    eligibility,
    todayIstDateKey: todayIst,
  });

  return NextResponse.json({
    ...eligibility,
    jobs: gatedJobs,
  });
}

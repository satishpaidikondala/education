import { redirect } from 'next/navigation';
import { getDemoSessionFromCookies } from '@/lib/auth/demo-server';
import { toIstDateKey } from '@/lib/queries/student-dashboard';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';
import {
  fetchAdminUsersDirectory,
  hasServiceRoleKey,
  resolveAdminDbClient,
  type AdminUserRow,
} from '@/lib/admin/users';
import { ALL_PROBLEMS } from '@/modules/dsa/data/problems';
import { getAllProgress, getDashboardSummary } from '@/modules/dsa/store';
import { loadLocalCapstoneSubmissions } from '@/modules/placement/localSubmissions';
import type { SupabaseClient } from '@supabase/supabase-js';

export interface AdminAuthContext {
  userId: string;
  email: string;
  supabase: SupabaseClient | null;
  adminDb: SupabaseClient | null;
  serviceRoleConfigured: boolean;
  isDemoMode: boolean;
}

export interface BottleneckProblemRow {
  id: string;
  week_number: number;
  title: string;
  difficulty: string;
  pattern_tag: string;
  total_attempters: number;
  avg_hints_used: number;
  avg_attempts: number;
  independent_solves: number;
}

export interface RoleDistributionRow {
  target_role: string;
  student_count: number;
}

export interface AdminDashboardStats {
  totalUsers: number;
  studentsCount: number;
  newStudents7d: number;
  onboardedCount: number;
  dailyActiveSolvers: number;
  activeCount: number;
  suspendedCount: number;
  avgDsaMastered: number;
  jobBoardUnlockedStudents: number;
  bottleneckProblems: BottleneckProblemRow[];
  roleDistribution: RoleDistributionRow[];
  users: AdminUserRow[];
  serviceRoleConfigured: boolean;
  isDemoMode: boolean;
  loadError: string | null;
}

export const DEMO_ADMIN_USERS: AdminUserRow[] = [
  {
    id: 'stu_1042',
    full_name: 'Aarav Demo Student',
    email: 'student@demo.local',
    role: 'student',
    onboarding_completed: true,
    is_active: true,
    last_active_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    college_name: 'NIT Demo Campus',
    graduation_year: 2026,
    skill_level: 'intermediate',
    target_role: 'SDE-1 (Product / Core)',
    diagnostic_score: 9,
    daily_problem_target: 3,
    solved_count: 14,
    capstones_verified: 0,
  },
  {
    id: 'demo-student-new',
    full_name: 'New Demo Student',
    email: 'newstudent@demo.local',
    role: 'student',
    onboarding_completed: false,
    is_active: true,
    last_active_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    college_name: 'Demo Engineering College',
    graduation_year: 2026,
    skill_level: 'beginner',
    target_role: 'Full-Stack Web',
    diagnostic_score: 0,
    daily_problem_target: 2,
    solved_count: 0,
    capstones_verified: 0,
  },
  {
    id: 'demo-admin-001',
    full_name: 'Demo Admin',
    email: 'admin@demo.local',
    role: 'admin',
    onboarding_completed: true,
    is_active: true,
    last_active_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    college_name: 'PlacementPrep HQ',
    graduation_year: 2024,
    skill_level: 'advanced',
    target_role: 'Platform Admin',
    diagnostic_score: 12,
    daily_problem_target: 4,
    solved_count: 240,
    capstones_verified: 1,
  },
];

export async function requireAdminPageContext(): Promise<AdminAuthContext> {
  if (!getSupabaseEnv().isConfigured) {
    const demo = await getDemoSessionFromCookies();
    if (!demo) {
      redirect('/login?redirectTo=/admin/dashboard');
    }
    if (demo.role !== 'admin') {
      redirect('/dashboard');
    }
    return {
      userId: demo.userId,
      email: demo.email,
      supabase: null,
      adminDb: null,
      serviceRoleConfigured: false,
      isDemoMode: true,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, is_active')
    .eq('id', user.id)
    .maybeSingle();

  if (profile?.is_active === false) {
    redirect('/login?error=account_suspended');
  }

  const isAdmin = user.app_metadata?.role === 'admin' || profile?.role === 'admin';
  if (!isAdmin) {
    redirect('/dashboard');
  }

  return {
    userId: user.id,
    email: user.email ?? 'admin',
    supabase,
    adminDb: resolveAdminDbClient(supabase),
    serviceRoleConfigured: hasServiceRoleKey(),
    isDemoMode: false,
  };
}

export async function loadAdminDashboardStats(): Promise<AdminDashboardStats> {
  const ctx = await requireAdminPageContext();

  if (!ctx.supabase || !ctx.adminDb) {
    const localSummary = getDashboardSummary();
    const localProgress = getAllProgress();
    const verifiedCapstones = Object.values(loadLocalCapstoneSubmissions()).filter(
      (s) => s.status === 'verified'
    ).length;

    const demoUsers = DEMO_ADMIN_USERS.map((u) =>
      u.id === 'stu_1042'
        ? {
            ...u,
            solved_count: localSummary.total_solved_core + localSummary.total_solved_stretch,
            capstones_verified: verifiedCapstones,
          }
        : u
    );

    const students = demoUsers.filter((u) => u.role === 'student');
    const onboardedCount = students.filter((u) => u.onboarding_completed).length;
    const avgDsaMastered =
      students.length > 0
        ? Math.round((students.reduce((acc, u) => acc + u.solved_count, 0) / students.length) * 10) /
          10
        : 0;

    const bottleneckProblems: BottleneckProblemRow[] = ALL_PROBLEMS.filter(
      (p) => Boolean(localProgress[p.problem_id])
    )
      .map((p) => {
        const rec = localProgress[p.problem_id];
        return {
          id: p.problem_id,
          week_number: p.week_number,
          title: p.title,
          difficulty: p.difficulty,
          pattern_tag: p.pattern_tag,
          total_attempters: 1,
          avg_hints_used: rec.hints_used,
          avg_attempts: rec.attempts_count ?? 1,
          independent_solves: rec.status === 'solved_independently' ? 1 : 0,
        };
      })
      .sort((a, b) => b.avg_hints_used - a.avg_hints_used)
      .slice(0, 10);

    return {
      totalUsers: demoUsers.length,
      studentsCount: students.length,
      newStudents7d: students.length,
      onboardedCount,
      dailyActiveSolvers: localSummary.streak_days > 0 ? 1 : 0,
      activeCount: demoUsers.length,
      suspendedCount: 0,
      avgDsaMastered,
      jobBoardUnlockedStudents: students.filter(
        (s) => s.solved_count >= Math.ceil((ALL_PROBLEMS.length || 240) * 0.75)
      ).length,
      bottleneckProblems,
      roleDistribution: [
        { target_role: 'SDE-1 (Product / Core)', student_count: 1 },
        { target_role: 'Full-Stack Web', student_count: 1 },
      ],
      users: demoUsers,
      serviceRoleConfigured: false,
      isDemoMode: true,
      loadError: null,
    };
  }

  const directory = await fetchAdminUsersDirectory(ctx.supabase);
  const students = directory.users.filter((u) => u.role === 'student');
  const onboardedCount = students.filter((u) => u.onboarding_completed).length;
  const activeCount = directory.users.filter((u) => u.is_active).length;
  const suspendedCount = directory.users.filter((u) => !u.is_active).length;

  const sevenDaysAgoIso = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const newStudents7d = students.filter((u) => u.created_at >= sevenDaysAgoIso).length;

  const todayIst = toIstDateKey(new Date());
  const dailyActiveSolvers = students.filter(
    (u) => toIstDateKey(u.last_active_at) === todayIst
  ).length;

  const avgDsaMastered =
    students.length > 0
      ? Math.round((students.reduce((acc, u) => acc + u.solved_count, 0) / students.length) * 10) /
        10
      : 0;

  const roleMap = new Map<string, number>();
  for (const s of students) {
    if (!s.target_role) continue;
    roleMap.set(s.target_role, (roleMap.get(s.target_role) ?? 0) + 1);
  }
  const roleDistribution = Array.from(roleMap.entries())
    .map(([target_role, student_count]) => ({ target_role, student_count }))
    .sort((a, b) => b.student_count - a.student_count);

  const { data: rpcData } = await ctx.adminDb.rpc('get_admin_platform_overview');
  const rpcObj = (rpcData ?? null) as {
    bottleneck_problems?: BottleneckProblemRow[];
    kpis?: {
      daily_active_solvers?: number;
      job_board_unlocked_students?: number;
      avg_dsa_mastered?: number;
    };
    role_distribution?: RoleDistributionRow[];
  } | null;

  return {
    totalUsers: directory.users.length,
    studentsCount: students.length,
    newStudents7d,
    onboardedCount,
    dailyActiveSolvers: rpcObj?.kpis?.daily_active_solvers ?? dailyActiveSolvers,
    activeCount,
    suspendedCount,
    avgDsaMastered: rpcObj?.kpis?.avg_dsa_mastered ?? avgDsaMastered,
    jobBoardUnlockedStudents:
      rpcObj?.kpis?.job_board_unlocked_students ??
      students.filter(
        (s) => s.solved_count >= Math.ceil((ALL_PROBLEMS.length || 240) * 0.75)
      ).length,
    bottleneckProblems: rpcObj?.bottleneck_problems ?? [],
    roleDistribution: rpcObj?.role_distribution ?? roleDistribution,
    users: directory.users,
    serviceRoleConfigured: ctx.serviceRoleConfigured,
    isDemoMode: false,
    loadError: directory.error ?? null,
  };
}

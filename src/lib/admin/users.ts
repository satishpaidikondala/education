import type { SupabaseClient } from '@supabase/supabase-js';
import { createAdminClient } from '@/lib/supabase/admin';

export interface AdminUserRow {
  id: string;
  full_name: string;
  email: string;
  role: 'student' | 'admin';
  onboarding_completed: boolean;
  is_active: boolean;
  last_active_at: string;
  created_at: string;
  college_name: string | null;
  graduation_year: number | null;
  skill_level: string | null;
  target_role: string | null;
  diagnostic_score: number | null;
  daily_problem_target: number | null;
  solved_count: number;
  capstones_verified: number;
}

interface ProfileQueryRow {
  id: string;
  full_name: string;
  email: string;
  role: 'student' | 'admin';
  onboarding_completed: boolean;
  is_active: boolean;
  last_active_at: string;
  created_at: string;
}

interface StudentProfileQueryRow {
  user_id: string;
  college_name: string;
  graduation_year: number;
  skill_level: string;
  target_role: string;
  diagnostic_score: number;
  daily_problem_target: number;
}

export function hasServiceRoleKey(): boolean {
  return Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
}

/**
 * Returns the service-role client when configured, otherwise falls back to
 * the caller's authenticated SSR Supabase client (covered by admin RLS).
 */
export function resolveAdminDbClient(fallbackClient: SupabaseClient): SupabaseClient {
  if (hasServiceRoleKey()) {
    return createAdminClient();
  }
  return fallbackClient;
}

export async function fetchAdminUsersDirectory(
  fallbackClient: SupabaseClient
): Promise<{ users: AdminUserRow[]; serviceRoleConfigured: boolean; error?: string }> {
  const serviceRoleConfigured = hasServiceRoleKey();
  const db = resolveAdminDbClient(fallbackClient);

  const { data: profilesData, error: profilesError } = await db
    .from('profiles')
    .select('id, full_name, email, role, onboarding_completed, is_active, last_active_at, created_at')
    .order('created_at', { ascending: false })
    .limit(200);

  if (profilesError) {
    return {
      users: [],
      serviceRoleConfigured,
      error: profilesError.message,
    };
  }

  const profiles = (profilesData ?? []) as ProfileQueryRow[];
  const [{ data: studentData }, { data: progressData }, { data: capstoneData }] = await Promise.all([
    db
      .from('student_profiles')
      .select(
        'user_id, college_name, graduation_year, skill_level, target_role, diagnostic_score, daily_problem_target'
      ),
    db
      .from('user_dsa_progress')
      .select('user_id, status')
      .in('status', ['solved', 'solved_independently', 'with_hint', 'solved_with_hint']),
    db
      .from('user_capstone_submissions')
      .select('user_id, status, repo_verified'),
  ]);

  const studentById = new Map<string, StudentProfileQueryRow>();
  for (const row of (studentData ?? []) as StudentProfileQueryRow[]) {
    studentById.set(row.user_id, row);
  }

  const solvedCountById = new Map<string, number>();
  for (const row of (progressData ?? []) as Array<{ user_id: string }>) {
    solvedCountById.set(row.user_id, (solvedCountById.get(row.user_id) ?? 0) + 1);
  }

  const capstonesById = new Map<string, number>();
  for (const row of (capstoneData ?? []) as Array<{
    user_id: string;
    status?: string;
    repo_verified?: boolean;
  }>) {
    if (row.status === 'verified' || (!row.status && row.repo_verified)) {
      capstonesById.set(row.user_id, (capstonesById.get(row.user_id) ?? 0) + 1);
    }
  }

  const users: AdminUserRow[] = profiles.map((p) => {
    const sp = studentById.get(p.id);
    return {
      id: p.id,
      full_name: p.full_name,
      email: p.email,
      role: p.role,
      onboarding_completed: p.onboarding_completed,
      is_active: p.is_active,
      last_active_at: p.last_active_at,
      created_at: p.created_at,
      college_name: sp?.college_name ?? null,
      graduation_year: sp?.graduation_year ?? null,
      skill_level: sp?.skill_level ?? null,
      target_role: sp?.target_role ?? null,
      diagnostic_score: sp?.diagnostic_score ?? null,
      daily_problem_target: sp?.daily_problem_target ?? null,
      solved_count: solvedCountById.get(p.id) ?? 0,
      capstones_verified: capstonesById.get(p.id) ?? 0,
    };
  });

  return { users, serviceRoleConfigured };
}

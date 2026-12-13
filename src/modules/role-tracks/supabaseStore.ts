import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  UserRoleCapstoneSubmission,
  UserRoleMilestoneProgress,
} from './types';

export async function getSupabaseRoleProgress(
  supabase: SupabaseClient,
  userId: string
): Promise<{
  milestoneProgress: Record<string, UserRoleMilestoneProgress>;
  capstoneSubmissions: Record<string, UserRoleCapstoneSubmission>;
}> {
  const [mRes, cRes] = await Promise.all([
    supabase
      .from('user_role_milestone_progress')
      .select('*')
      .eq('user_id', userId),
    supabase
      .from('user_role_capstone_submissions')
      .select('*')
      .eq('user_id', userId),
  ]);

  const milestoneProgress: Record<string, UserRoleMilestoneProgress> = {};
  for (const row of mRes.data ?? []) {
    const mid = String(row.milestone_id);
    milestoneProgress[mid] = {
      milestone_id: mid,
      status: row.status,
      completed_checklist_ids: Array.isArray(row.completed_checklist_ids)
        ? row.completed_checklist_ids
        : [],
      hints_used: Number(row.hints_used ?? 0),
      personal_notes: row.personal_notes ?? '',
      updated_at: row.updated_at ?? new Date().toISOString(),
    };
  }

  const capstoneSubmissions: Record<string, UserRoleCapstoneSubmission> = {};
  for (const row of cRes.data ?? []) {
    const tid = String(row.track_id);
    capstoneSubmissions[tid] = {
      submission_id: String(row.submission_id),
      track_id: tid,
      brief_id: row.brief_id,
      github_repo_url: row.github_repo_url,
      live_demo_url: row.live_demo_url,
      verification_status: row.verification_status,
      audit_report: row.audit_report ?? null,
      self_checklist_completed: Boolean(row.self_checklist_completed),
      verified_at: row.verified_at ?? null,
      updated_at: row.updated_at ?? new Date().toISOString(),
    };
  }

  return { milestoneProgress, capstoneSubmissions };
}

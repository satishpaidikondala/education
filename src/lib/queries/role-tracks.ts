import { getDemoSessionFromCookies } from '@/lib/auth/demo-server';
import type { RoleTrackSlug } from '@/lib/role-tracks/repo-auditor';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';
import { ROLE_MILESTONES } from '@/modules/role-tracks/data/milestones';
import {
  ROLE_TRACK_BY_SLUG,
  ROLE_TRACKS,
} from '@/modules/role-tracks/data/tracks';
import { loadLocalRoleTracksDb } from '@/modules/role-tracks/store';
import { getSupabaseRoleProgress } from '@/modules/role-tracks/supabaseStore';
import type {
  RoleMilestone,
  RoleTrackDefinition,
  UserRoleCapstoneSubmission,
  UserRoleMilestoneProgress,
} from '@/modules/role-tracks/types';

export interface RoleTracksSummary {
  preferredSlug: RoleTrackSlug;
  preferredTitle: string;
  completedMilestones: number;
  totalMilestones: number;
  verifiedCapstonesCount: number;
}

export interface RoleTrackWorkspaceBundle {
  allTracks: RoleTrackDefinition[];
  track: RoleTrackDefinition;
  milestones: RoleMilestone[];
  milestoneProgress: Record<string, UserRoleMilestoneProgress>;
  capstoneSubmission: UserRoleCapstoneSubmission | null;
}

export function mapTargetRoleToSlug(targetRole?: string | null): RoleTrackSlug {
  const norm = (targetRole ?? '').toLowerCase();
  if (norm.includes('java') || norm.includes('spring')) return 'java-springboot';
  if (norm.includes('python') || norm.includes('ai') || norm.includes('genai')) {
    return 'python-genai';
  }
  if (norm.includes('cloud') || norm.includes('devops') || norm.includes('sre')) {
    return 'cloud-devops';
  }
  if (norm.includes('data') || norm.includes('analyst')) return 'data-analytics';
  return 'fullstack-ai';
}

export async function getRoleTrackWorkspaceData(
  roleSlug: RoleTrackSlug
): Promise<RoleTrackWorkspaceBundle | null> {
  const track = ROLE_TRACK_BY_SLUG.get(roleSlug);
  if (!track) return null;

  if (!getSupabaseEnv().isConfigured) {
    const demo = await getDemoSessionFromCookies();
    if (!demo) return null;
    const db = loadLocalRoleTracksDb();
    const merged = [...ROLE_MILESTONES];
    for (const custom of db.custom_milestones) {
      const idx = merged.findIndex((m) => m.milestone_id === custom.milestone_id);
      if (idx >= 0) merged[idx] = custom;
      else merged.push(custom);
    }

    const milestones = merged
      .filter((m) => m.track_id === track.track_id)
      .sort((a, b) => a.week_number - b.week_number);

    return {
      allTracks: ROLE_TRACKS,
      track,
      milestones,
      milestoneProgress: db.milestone_progress,
      capstoneSubmission: db.capstone_submissions[track.track_id] ?? null,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { milestoneProgress, capstoneSubmissions } = await getSupabaseRoleProgress(
    supabase,
    user.id
  );
  const milestones = ROLE_MILESTONES.filter(
    (m) => m.track_id === track.track_id
  ).sort((a, b) => a.week_number - b.week_number);

  return {
    allTracks: ROLE_TRACKS,
    track,
    milestones,
    milestoneProgress,
    capstoneSubmission: capstoneSubmissions[track.track_id] ?? null,
  };
}

export async function getRoleTracksDashboardSummary(
  targetRole?: string | null
): Promise<RoleTracksSummary | null> {
  const preferredSlug = mapTargetRoleToSlug(targetRole);
  const track = ROLE_TRACK_BY_SLUG.get(preferredSlug) ?? ROLE_TRACKS[0]!;
  const trackMilestones = ROLE_MILESTONES.filter(
    (m) => m.track_id === track.track_id
  );

  if (!getSupabaseEnv().isConfigured) {
    const demo = await getDemoSessionFromCookies();
    if (!demo) return null;
    const db = loadLocalRoleTracksDb();
    const completedMilestones = trackMilestones.filter(
      (m) => db.milestone_progress[m.milestone_id]?.status === 'completed'
    ).length;
    const verifiedCapstonesCount = Object.values(db.capstone_submissions).filter(
      (c) => c.verification_status === 'verified'
    ).length;

    return {
      preferredSlug,
      preferredTitle: track.title,
      completedMilestones,
      totalMilestones: trackMilestones.length,
      verifiedCapstonesCount,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { milestoneProgress, capstoneSubmissions } = await getSupabaseRoleProgress(
    supabase,
    user.id
  );
  const completedMilestones = trackMilestones.filter(
    (m) => milestoneProgress[m.milestone_id]?.status === 'completed'
  ).length;
  const verifiedCapstonesCount = Object.values(capstoneSubmissions).filter(
    (c) => c.verification_status === 'verified'
  ).length;

  return {
    preferredSlug,
    preferredTitle: track.title,
    completedMilestones,
    totalMilestones: trackMilestones.length,
    verifiedCapstonesCount,
  };
}

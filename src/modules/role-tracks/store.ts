import fs from 'node:fs';
import path from 'node:path';
import type {
  RoleMilestone,
  UserRoleCapstoneSubmission,
  UserRoleMilestoneProgress,
} from './types';

export interface RoleTracksLocalDb {
  milestone_progress: Record<string, UserRoleMilestoneProgress>;
  capstone_submissions: Record<string, UserRoleCapstoneSubmission>; // keyed by track_id
  custom_milestones: RoleMilestone[];
}

const ROLE_TRACKS_DB_PATH = path.resolve(process.cwd(), 'data', 'role-tracks.json');

export function loadLocalRoleTracksDb(): RoleTracksLocalDb {
  try {
    if (!fs.existsSync(ROLE_TRACKS_DB_PATH)) {
      return {
        milestone_progress: {},
        capstone_submissions: {},
        custom_milestones: [],
      };
    }
    const raw = fs.readFileSync(ROLE_TRACKS_DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<RoleTracksLocalDb>;
    return {
      milestone_progress: parsed.milestone_progress ?? {},
      capstone_submissions: parsed.capstone_submissions ?? {},
      custom_milestones: Array.isArray(parsed.custom_milestones)
        ? parsed.custom_milestones
        : [],
    };
  } catch {
    return {
      milestone_progress: {},
      capstone_submissions: {},
      custom_milestones: [],
    };
  }
}

export function saveLocalRoleTracksDb(next: RoleTracksLocalDb): void {
  const dir = path.dirname(ROLE_TRACKS_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(ROLE_TRACKS_DB_PATH, JSON.stringify(next, null, 2), 'utf8');
}

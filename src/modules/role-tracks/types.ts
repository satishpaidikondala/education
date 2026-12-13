import type {
  RoleCapstoneAuditReport,
  RoleTrackSlug,
} from '../../lib/role-tracks/repo-auditor';

export type MilestoneType = 'micro_lab' | 'feature_build' | 'capstone_audit';

export interface CapstoneBriefItem {
  brief_id: string;
  title: string;
  summary: string;
  key_requirements: string[];
  demo_expectation: string;
}

export interface RoleTrackDefinition {
  track_id: string;
  role_slug: RoleTrackSlug;
  badge: string;
  title: string;
  target_roles: string[];
  salary_band: string;
  core_stack: string[];
  demo_layer_requirement: string;
  duration_weeks: number;
  rollout_wave: 1 | 2;
  capstone_briefs: CapstoneBriefItem[];
}

export interface RoleMilestone {
  milestone_id: string;
  track_id: string;
  week_number: number;
  title: string;
  milestone_type: MilestoneType;
  interview_pitch: string;
  architecture_mermaid: string;
  api_or_schema_spec: {
    tables?: string[];
    endpoints?: Array<{ method: string; path: string; auth: string; summary: string }>;
  };
  walkthrough_diff: {
    tutorial_clone: string;
    production_ready: string;
  };
  acceptance_checklist: Array<{ id: string; label: string }>;
  hints: [string, string, string];
  grill_questions: string[];
  company_tags: string[];
}

export interface UserRoleMilestoneProgress {
  milestone_id: string;
  status: 'pending' | 'in_progress' | 'completed';
  completed_checklist_ids: string[];
  hints_used: number;
  personal_notes: string;
  updated_at: string;
}

export interface UserRoleCapstoneSubmission {
  submission_id: string;
  track_id: string;
  brief_id: string;
  github_repo_url: string;
  live_demo_url: string;
  verification_status: 'pending' | 'verified' | 'needs_fixes';
  audit_report: RoleCapstoneAuditReport | null;
  self_checklist_completed: boolean;
  verified_at: string | null;
  updated_at: string;
}

import {
  evaluateCareerEligibility,
  filterAndRedactJobs,
  type CareerEligibility,
  type GatedJobOutput,
  type RawJobRow,
} from '@/lib/career/eligibility';
import { getStudentDashboardData, toIstDateKey } from '@/lib/queries/student-dashboard';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';
import {
  PLACEMENT_MOCK_TESTS,
  type MockAssessmentSpec,
} from '@/modules/career/catalog';
import {
  loadLocalCareerDb,
  type HrStarDraft,
  type JobApplicationStatus,
  type StoredMockAttempt,
} from '@/modules/career/localStore';
import { PROBLEM_MAP } from '@/modules/dsa/data/problems';
import { DEFAULT_JOB_LISTINGS } from '@/modules/placement/catalog';
import type { ProblemRecord } from '@/shared/types';

export interface CareerHubData {
  eligibility: CareerEligibility;
  checklistCompleted: string[];
  hrStarDrafts: Record<string, HrStarDraft>;
  mockTests: MockAssessmentSpec[];
  mockAttempts: StoredMockAttempt[];
  jobs: GatedJobOutput[];
  jobApplications: Record<string, JobApplicationStatus>;
}

export async function getRawJobsFromDbOrCatalog(): Promise<RawJobRow[]> {
  const fallback: RawJobRow[] = DEFAULT_JOB_LISTINGS.map((j) => ({
    ...j,
    target_role: null,
  }));

  if (!getSupabaseEnv().isConfigured) {
    return fallback;
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('job_listings')
    .select(
      'id, company_name, role_title, target_role, required_stack, ctc_lpa_range, location, apply_url, min_completion_pct, deadline'
    )
    .eq('is_active', true)
    .order('min_completion_pct', { ascending: true });

  if (!data || data.length === 0) {
    return fallback;
  }

  return data.map((j: Record<string, unknown>) => ({
    id: String(j.id),
    company_name: String(j.company_name),
    role_title: String(j.role_title),
    target_role: j.target_role ? String(j.target_role) : null,
    required_stack: Array.isArray(j.required_stack)
      ? j.required_stack.map((s) => String(s))
      : [],
    ctc_lpa_range: String(j.ctc_lpa_range ?? ''),
    location: String(j.location ?? ''),
    apply_url: String(j.apply_url ?? ''),
    min_completion_pct: Number(j.min_completion_pct ?? 75),
    deadline: j.deadline ? String(j.deadline) : null,
  }));
}

export async function getCareerHubData(): Promise<CareerHubData> {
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

  if (!getSupabaseEnv().isConfigured) {
    const local = loadLocalCareerDb();
    const jobApps: Record<string, JobApplicationStatus> = {};
    for (const [jid, val] of Object.entries(local.job_applications)) {
      jobApps[jid] = val.status;
    }
    return {
      eligibility,
      checklistCompleted: local.checklist_completed,
      hrStarDrafts: local.hr_star_drafts,
      mockTests: PLACEMENT_MOCK_TESTS,
      mockAttempts: local.mock_attempts,
      jobs: gatedJobs,
      jobApplications: jobApps,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      eligibility,
      checklistCompleted: [],
      hrStarDrafts: {},
      mockTests: PLACEMENT_MOCK_TESTS,
      mockAttempts: [],
      jobs: gatedJobs,
      jobApplications: {},
    };
  }

  const [{ data: readinessRow }, { data: attemptRows }, { data: appRows }] = await Promise.all([
    supabase
      .from('user_career_readiness')
      .select('checklist_completed, hr_star_drafts')
      .eq('user_id', user.id)
      .maybeSingle(),
    supabase
      .from('user_mock_attempts')
      .select('*')
      .eq('user_id', user.id)
      .order('submitted_at', { ascending: false })
      .limit(20),
    supabase.from('user_job_applications').select('job_id, status').eq('user_id', user.id),
  ]);

  const jobApplications: Record<string, JobApplicationStatus> = {};
  for (const row of (appRows ?? []) as Array<{ job_id: string; status: JobApplicationStatus }>) {
    jobApplications[row.job_id] = row.status;
  }

  const mockById = new Map(PLACEMENT_MOCK_TESTS.map((m) => [m.id, m.title]));
  const mockAttempts: StoredMockAttempt[] = (
    (attemptRows ?? []) as Array<Record<string, unknown>>
  ).map((r) => ({
    id: String(r.id),
    mock_id: String(r.mock_id),
    title: mockById.get(String(r.mock_id)) ?? String(r.mock_id),
    submitted_at: String(r.submitted_at ?? r.started_at ?? new Date().toISOString()),
    time_taken_sec: Number(r.time_taken_sec ?? 0),
    mcq_score: Number(r.mcq_score ?? 0),
    mcq_total: Number(r.mcq_total ?? 10),
    coding_score: Number(r.coding_score ?? 0),
    coding_total: Number(r.coding_total ?? 2),
    total_percentage: Number(r.total_percentage ?? 0),
    detailed_report:
      (r.detailed_report as StoredMockAttempt['detailed_report']) ?? {
        mcq_results: [],
        coding_results: [],
      },
  }));

  return {
    eligibility,
    checklistCompleted: Array.isArray(readinessRow?.checklist_completed)
      ? readinessRow.checklist_completed.map((x: unknown) => String(x))
      : [],
    hrStarDrafts: (readinessRow?.hr_star_drafts as Record<string, HrStarDraft> | null) ?? {},
    mockTests: PLACEMENT_MOCK_TESTS,
    mockAttempts,
    jobs: gatedJobs,
    jobApplications,
  };
}

export function getMockTestWithProblems(mockId: string): {
  mock: MockAssessmentSpec;
  codingProblems: ProblemRecord[];
} | null {
  const mock = PLACEMENT_MOCK_TESTS.find((m) => m.id === mockId);
  if (!mock) return null;
  const codingProblems = mock.coding_problem_ids
    .map((pid) => PROBLEM_MAP.get(pid))
    .filter((p): p is ProblemRecord => Boolean(p));

  return { mock, codingProblems };
}

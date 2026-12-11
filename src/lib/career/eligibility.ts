export interface CareerEligibility {
  unlocked: boolean;
  current_completion_pct: number;
  required_completion_pct: number;
  solved_independent: number;
  total_problems: number;
  problems_remaining: number;
}

export interface RawJobRow {
  id: string;
  company_name: string;
  role_title: string;
  target_role?: string | null;
  required_stack: string[];
  ctc_lpa_range: string;
  location: string;
  apply_url: string;
  min_completion_pct: number;
  deadline?: string | null;
}

export interface GatedJobOutput {
  id: string;
  company_name: string;
  role_title: string;
  target_role?: string | null;
  required_stack: string[];
  ctc_lpa_range: string;
  location: string;
  apply_url: string | null;
  min_completion_pct: number;
  deadline: string | null;
  is_locked: boolean;
}

export function evaluateCareerEligibility(params: {
  solvedIndependent: number;
  totalProblems?: number;
  requiredPct?: number;
}): CareerEligibility {
  const total = Math.max(1, params.totalProblems ?? 180);
  const requiredPct = params.requiredPct ?? 75;
  const solved = Math.max(0, params.solvedIndependent);
  const pct = Math.round((solved / total) * 1000) / 10;
  const requiredCount = Math.ceil((requiredPct / 100) * total);
  const unlocked = solved >= requiredCount;

  return {
    unlocked,
    current_completion_pct: pct,
    required_completion_pct: requiredPct,
    solved_independent: solved,
    total_problems: total,
    problems_remaining: Math.max(0, requiredCount - solved),
  };
}

/**
 * Filters out expired drives relative to today's IST date (`YYYY-MM-DD`)
 * and strips sensitive apply_url + employer names whenever the student is below
 * the server-enforced unlock threshold.
 */
export function filterAndRedactJobs(params: {
  jobs: RawJobRow[];
  eligibility: CareerEligibility;
  todayIstDateKey: string;
}): GatedJobOutput[] {
  const { jobs, eligibility, todayIstDateKey } = params;

  return jobs
    .filter((job) => {
      if (!job.deadline) return true;
      return job.deadline >= todayIstDateKey;
    })
    .map((job) => {
      const threshold = Math.max(eligibility.required_completion_pct, job.min_completion_pct);
      const canAccess = eligibility.unlocked && eligibility.current_completion_pct >= threshold;

      if (!canAccess) {
        return {
          id: job.id,
          company_name: 'Verified Hiring Partner',
          role_title: job.role_title,
          target_role: job.target_role ?? null,
          required_stack: job.required_stack,
          ctc_lpa_range: job.ctc_lpa_range,
          location: job.location,
          apply_url: null,
          min_completion_pct: threshold,
          deadline: job.deadline ?? null,
          is_locked: true,
        };
      }

      return {
        id: job.id,
        company_name: job.company_name,
        role_title: job.role_title,
        target_role: job.target_role ?? null,
        required_stack: job.required_stack,
        ctc_lpa_range: job.ctc_lpa_range,
        location: job.location,
        apply_url: job.apply_url,
        min_completion_pct: threshold,
        deadline: job.deadline ?? null,
        is_locked: false,
      };
    });
}

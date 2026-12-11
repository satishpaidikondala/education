import fs from 'node:fs';
import path from 'node:path';

export interface HrStarDraft {
  s: string;
  t: string;
  a: string;
  r: string;
  updated_at?: string;
}

export interface StoredMockAttempt {
  id: string;
  mock_id: string;
  title: string;
  submitted_at: string;
  time_taken_sec: number;
  mcq_score: number;
  mcq_total: number;
  coding_score: number;
  coding_total: number;
  total_percentage: number;
  detailed_report: {
    mcq_results: Array<{ id: string; selected: number | null; correct: number; passed: boolean }>;
    coding_results: Array<{
      problem_id: string;
      title: string;
      passed: boolean;
      passed_count: number;
      total_count: number;
      status: string;
    }>;
  };
}

export type JobApplicationStatus = 'saved' | 'applied' | 'interviewing' | 'rejected' | 'offer';

interface CareerLocalDb {
  checklist_completed: string[];
  hr_star_drafts: Record<string, HrStarDraft>;
  mock_attempts: StoredMockAttempt[];
  job_applications: Record<string, { status: JobApplicationStatus; updated_at: string }>;
}

const CAREER_DB_PATH = path.resolve(process.cwd(), 'data', 'career.json');

const EMPTY_DB: CareerLocalDb = {
  checklist_completed: [],
  hr_star_drafts: {},
  mock_attempts: [],
  job_applications: {},
};

export function loadLocalCareerDb(): CareerLocalDb {
  try {
    if (!fs.existsSync(CAREER_DB_PATH)) {
      return { ...EMPTY_DB, hr_star_drafts: {}, mock_attempts: [], job_applications: {} };
    }
    const raw = fs.readFileSync(CAREER_DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<CareerLocalDb>;
    return {
      checklist_completed: Array.isArray(parsed.checklist_completed)
        ? parsed.checklist_completed
        : [],
      hr_star_drafts: parsed.hr_star_drafts ?? {},
      mock_attempts: Array.isArray(parsed.mock_attempts) ? parsed.mock_attempts : [],
      job_applications: parsed.job_applications ?? {},
    };
  } catch {
    return { ...EMPTY_DB, hr_star_drafts: {}, mock_attempts: [], job_applications: {} };
  }
}

export function saveLocalCareerDb(next: CareerLocalDb): void {
  const dir = path.dirname(CAREER_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(CAREER_DB_PATH, JSON.stringify(next, null, 2), 'utf8');
}

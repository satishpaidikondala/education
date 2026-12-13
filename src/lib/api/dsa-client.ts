import type {
  CheatSheet,
  ExecuteCodeResponse,
  MentorDoubtSnapshot,
  ProblemRecord,
  ProblemStatus,
  StudentDashboardSummary,
  SupportedLanguage,
  UserProblemProgress,
  WeekCurriculum,
} from '@shared/types';

export interface SpacedRepetitionItem {
  problem_id: string;
  title: string;
  week_number: number;
  pattern_tag: string;
  difficulty: string;
  progress: UserProblemProgress;
  is_due_now: boolean;
}

export async function fetchCurriculum(): Promise<{
  weeks: WeekCurriculum[];
  cheat_sheets: Array<{ id: 'week-1' | 'week-6' | 'week-12'; week_number: number; title: string; subtitle: string }>;
}> {
  const res = await fetch('/api/curriculum');
  if (!res.ok) throw new Error('Failed to load curriculum');
  return res.json();
}

export async function fetchProblems(): Promise<{ total: number; problems: ProblemRecord[] }> {
  const res = await fetch('/api/problems');
  if (!res.ok) throw new Error('Failed to load problems');
  return res.json();
}

export async function fetchProgress(): Promise<{
  progress: Record<string, UserProblemProgress>;
  lesson_progress?: Record<string, boolean>;
  summary: StudentDashboardSummary;
  spaced_repetition: SpacedRepetitionItem[];
  db_warning?: string;
}> {
  const res = await fetch('/api/progress');
  if (!res.ok) throw new Error('Failed to load progress');
  return res.json();
}

export async function updateLessonProgress(
  lesson_id: string,
  completed: boolean
): Promise<{ lesson_progress: Record<string, boolean> }> {
  const res = await fetch('/api/progress', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lesson_id, completed }),
  });
  if (!res.ok) throw new Error('Failed to save lesson progress');
  return res.json();
}

export async function updateProblemProgress(payload: {
  problem_id: string;
  status: ProblemStatus;
  hints_used?: number;
  time_taken_sec?: number;
  language?: SupportedLanguage;
  code?: string;
}): Promise<{
  updated: UserProblemProgress;
  summary: StudentDashboardSummary;
  spaced_repetition: SpacedRepetitionItem[];
}> {
  const res = await fetch('/api/progress', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to update progress');
  return res.json();
}

export async function executeCode(payload: {
  problem_id: string;
  language: SupportedLanguage;
  code: string;
  mode: 'run' | 'submit';
  hints_used?: number;
  time_taken_sec?: number;
}): Promise<
  ExecuteCodeResponse & {
    first_failed_case_index?: number;
    updated?: UserProblemProgress;
  }
> {
  const endpoint = payload.mode === 'submit' ? '/api/dsa/submit' : '/api/dsa/execute';
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error || 'Execution failed');
  }
  return res.json();
}

export async function patchDsaDraft(payload: {
  problem_id: string;
  language?: SupportedLanguage;
  code?: string;
  personal_notes?: string;
  hints_used?: number;
  last_error_tag?: string;
}): Promise<{ updated: UserProblemProgress }> {
  const res = await fetch('/api/dsa/progress', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error || 'Failed to save draft');
  }
  return res.json();
}

export async function fetchCheatSheet(id: 'week-1' | 'week-6' | 'week-12'): Promise<CheatSheet> {
  const res = await fetch(`/api/cheatsheets/${id}`);
  if (!res.ok) throw new Error('Failed to load cheat sheet');
  return res.json();
}

export async function fetchMentorQueue(): Promise<{ doubts: MentorDoubtSnapshot[] }> {
  const res = await fetch('/api/mentor/queue');
  if (!res.ok) throw new Error('Failed to load mentor queue');
  return res.json();
}

export async function flagForMentor(payload: {
  problem_id: string;
  language: SupportedLanguage;
  code_snapshot: string;
  failing_test_case?: string;
  error_output?: string;
  error_tag?: string;
  student_note: string;
}): Promise<{ snapshot: MentorDoubtSnapshot; summary: StudentDashboardSummary }> {
  const res = await fetch('/api/mentor/flag', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to flag doubt for class');
  return res.json();
}

export async function upvoteMentorDoubt(
  id: string
): Promise<{ snapshot: MentorDoubtSnapshot }> {
  const res = await fetch(`/api/mentor/upvote/${id}`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error('Failed to upvote mentor issue');
  return res.json();
}

export async function resolveMentorDoubt(
  id: string,
  mentor_reply: string
): Promise<{ snapshot: MentorDoubtSnapshot; summary: StudentDashboardSummary }> {
  const res = await fetch(`/api/mentor/resolve/${id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mentor_reply }),
  });
  if (!res.ok) throw new Error('Failed to resolve mentor doubt');
  return res.json();
}

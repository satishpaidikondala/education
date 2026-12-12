import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  UserAptitudeAttempt,
  UserAptitudeMock,
  UserAptitudeProgress,
} from './types.js';
import { APTITUDE_QUESTION_MAP } from './data/questions.js';

export async function getSupabaseAptitudeProgress(
  supabase: SupabaseClient,
  userId: string
): Promise<Record<string, UserAptitudeProgress>> {
  const { data, error } = await supabase
    .from('user_aptitude_progress')
    .select(
      'question_id, latest_quadrant, best_time_sec, last_time_sec, attempts_count, revision_stage, next_revision_due, marked_for_pass2, personal_notes, last_attempted_at'
    )
    .eq('user_id', userId);

  if (error || !data) return {};

  const byCode = new Map(
    Array.from(APTITUDE_QUESTION_MAP.values()).map((q) => [q.question_code, q.id])
  );

  // Map UUID rows back to question_code / id cleanly if joined or stored
  const result: Record<string, UserAptitudeProgress> = {};
  for (const row of data) {
    const qId = String(row.question_id);
    const resolvedId = byCode.get(qId) ?? qId;
    result[resolvedId] = {
      question_id: resolvedId,
      latest_quadrant: row.latest_quadrant,
      best_time_sec: row.best_time_sec ?? null,
      last_time_sec: row.last_time_sec ?? null,
      attempts_count: row.attempts_count ?? 1,
      revision_stage: row.revision_stage ?? 0,
      next_revision_due: row.next_revision_due ?? null,
      marked_for_pass2: Boolean(row.marked_for_pass2),
      personal_notes: row.personal_notes ?? '',
      last_attempted_at: row.last_attempted_at ?? new Date().toISOString(),
    };
  }
  return result;
}

export async function getSupabaseAptitudeMocks(
  supabase: SupabaseClient,
  userId: string
): Promise<UserAptitudeMock[]> {
  const { data, error } = await supabase
    .from('user_aptitude_mocks')
    .select('*')
    .eq('user_id', userId)
    .order('started_at', { ascending: false })
    .limit(20);

  if (error || !data) return [];

  return data.map((row) => ({
    session_id: String(row.session_id),
    company_slug: row.company_slug,
    status: row.status,
    question_ids: [],
    sectional_scores: row.sectional_scores ?? null,
    two_pass_metrics: row.two_pass_metrics ?? null,
    total_score: row.total_score !== null ? Number(row.total_score) : null,
    started_at: row.started_at,
    completed_at: row.completed_at ?? null,
  }));
}

export async function getSupabaseAptitudeAttempts(
  supabase: SupabaseClient,
  userId: string
): Promise<UserAptitudeAttempt[]> {
  const { data, error } = await supabase
    .from('user_aptitude_attempts')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(200);

  if (error || !data) return [];

  return data.map((row) => ({
    attempt_id: String(row.attempt_id),
    question_id: String(row.question_id),
    mock_session_id: row.mock_session_id ? String(row.mock_session_id) : null,
    user_response: row.user_response,
    is_correct: Boolean(row.is_correct),
    time_taken_sec: Number(row.time_taken_sec),
    pass_number: row.pass_number === 2 ? 2 : 1,
    used_calculator: Boolean(row.used_calculator),
    performance_quadrant: row.performance_quadrant,
    created_at: row.created_at,
  }));
}

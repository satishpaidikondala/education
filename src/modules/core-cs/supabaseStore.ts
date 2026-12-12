import type { SupabaseClient } from '@supabase/supabase-js';
import type { UserCoreCsProgress } from './types.js';

export async function getSupabaseCoreCsProgress(
  supabase: SupabaseClient,
  userId: string
): Promise<Record<string, UserCoreCsProgress>> {
  const { data, error } = await supabase
    .from('user_core_cs_progress')
    .select('*')
    .eq('user_id', userId);

  if (error || !data) return {};

  const map: Record<string, UserCoreCsProgress> = {};
  for (const row of data) {
    const problemId = String(row.problem_id);
    map[problemId] = {
      problem_id: problemId,
      status: row.status,
      dialect_or_lang_used: row.dialect_or_lang_used ?? null,
      hints_used: Number(row.hints_used ?? 0),
      attempts_count: Number(row.attempts_count ?? 0),
      revision_stage: Number(row.revision_stage ?? 0),
      submitted_code_or_query: row.submitted_code_or_query ?? '',
      last_execution_meta: (row.last_execution_meta as Record<string, unknown>) ?? {},
      passed_edge_cases: Boolean(row.passed_edge_cases),
      personal_notes: row.personal_notes ?? '',
      last_attempted_at: row.last_attempted_at ?? new Date().toISOString(),
      next_revision_due: row.next_revision_due ?? null,
    };
  }
  return map;
}

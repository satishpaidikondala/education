import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  CefrBenchmarkRecord,
  CommAttemptRecord,
  CommSrEntry,
} from './types.js';

export async function getSupabaseCommAttempts(
  supabase: SupabaseClient,
  userId: string
): Promise<CommAttemptRecord[]> {
  const { data, error } = await supabase
    .from('user_comm_attempts')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error || !data) return [];

  return data.map((row) => ({
    id: String(row.id),
    prompt_id: String(row.prompt_id),
    audio_url: row.audio_url ?? null,
    status: row.status,
    raw_transcript: row.raw_transcript ?? '',
    corrected_transcript: row.corrected_transcript ?? '',
    transcript_fixes: Array.isArray(row.transcript_fixes) ? row.transcript_fixes : [],
    four_pillar_scores: row.four_pillar_scores ?? {
      fluencyPace: 70,
      grammarPrecision: 70,
      pronunciationClarity: 70,
      corporateVocabulary: 70,
    },
    wpm_pace: Number(row.wpm_pace ?? 0),
    silent_pauses_count: Number(row.silent_pauses_count ?? 0),
    filler_words_detected: row.filler_words_detected ?? {},
    estimated_cefr: row.estimated_cefr ?? 'B1',
    estimated_gse: Number(row.estimated_gse ?? 50),
    created_at: row.created_at,
  }));
}

export async function getSupabaseCommBenchmarks(
  supabase: SupabaseClient,
  userId: string
): Promise<CefrBenchmarkRecord[]> {
  const { data, error } = await supabase
    .from('user_cefr_benchmarks')
    .select('*')
    .eq('user_id', userId)
    .order('completed_at', { ascending: false })
    .limit(20);

  if (error || !data) return [];

  return data.map((row) => ({
    id: String(row.id),
    benchmark_type: row.benchmark_type,
    title: row.title,
    speaking_gse: row.speaking_gse ?? null,
    listening_gse: row.listening_gse ?? null,
    reading_gse: row.reading_gse ?? null,
    writing_gse: row.writing_gse ?? null,
    overall_gse: Number(row.overall_gse),
    estimated_cefr: row.estimated_cefr,
    typing_wpm: row.typing_wpm ?? null,
    typing_accuracy_pct: row.typing_accuracy_pct ?? null,
    external_efset_cert_url: row.external_efset_cert_url ?? null,
    section_breakdown: row.section_breakdown ?? null,
    completed_at: row.completed_at,
  }));
}

export async function getSupabaseCommSrQueue(
  supabase: SupabaseClient,
  userId: string
): Promise<Record<string, CommSrEntry>> {
  const { data, error } = await supabase
    .from('user_comm_sr_queue')
    .select('*')
    .eq('user_id', userId);

  if (error || !data) return {};

  const map: Record<string, CommSrEntry> = {};
  for (const row of data) {
    map[String(row.rule_tag)] = {
      rule_tag: String(row.rule_tag),
      consecutive_correct: Number(row.consecutive_correct ?? 0),
      revision_stage: Number(row.revision_stage ?? 1),
      next_revision_due: row.next_revision_due ?? null,
      last_practiced_at: row.last_practiced_at ?? new Date().toISOString(),
    };
  }
  return map;
}

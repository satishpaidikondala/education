import type {
  CefrLevel,
  FourPillarScores,
  TranscriptFix,
} from '../../lib/comm/speech-evaluator.js';
import type { VersantPartId } from '../../lib/comm/versant-engine.js';

export type PromptMode =
  | 'unstop'
  | 'versant_part_a'
  | 'versant_part_b'
  | 'versant_part_c'
  | 'versant_part_e'
  | 'versant_part_f';

export type CommFramework = 'STAR' | 'PREP' | 'DIRECT';
export type CommSkillType = 'grammar' | 'vocabulary' | 'reading' | 'listening';

export interface CommWeek {
  week_number: number;
  title: string;
  subtitle: string;
  target_wpm: string;
  daily_quota_label: string;
}

export interface CommPrompt {
  id: string;
  prompt_code: string;
  week_number: number;
  mode: PromptMode;
  framework: CommFramework;
  title: string;
  prompt_text: string;
  prep_time_sec: number;
  min_speak_sec: number;
  max_speak_sec: number;
  allow_rerecord: boolean;
  weak_transcript: string;
  model_transcript: string;
  key_phrases: string[];
  company_tags: string[];
}

export interface CommDrill {
  id: string;
  drill_code: string;
  week_number: number;
  cefr_level: 'A1' | 'A2' | 'B1' | 'B2';
  skill_type: CommSkillType;
  rule_tag: string;
  rule_title: string;
  rule_explanation_md: string;
  audio_transcript: string | null;
  question_text: string;
  options: string[];
  correct_index: number;
  option_explanations: string[];
}

export interface CommAttemptRecord {
  id: string;
  prompt_id: string;
  audio_url: string | null;
  status: 'analyzing' | 'completed' | 'failed';
  raw_transcript: string;
  corrected_transcript: string;
  transcript_fixes: TranscriptFix[];
  four_pillar_scores: FourPillarScores;
  wpm_pace: number;
  silent_pauses_count: number;
  filler_words_detected: Record<string, number>;
  estimated_cefr: CefrLevel;
  estimated_gse: number;
  created_at: string;
}

export interface CefrBenchmarkRecord {
  id: string;
  benchmark_type: 'adaptive_15m' | 'versant_50m' | 'efset_cert';
  title: string;
  speaking_gse: number | null;
  listening_gse: number | null;
  reading_gse: number | null;
  writing_gse: number | null;
  overall_gse: number;
  estimated_cefr: CefrLevel;
  typing_wpm: number | null;
  typing_accuracy_pct: number | null;
  external_efset_cert_url: string | null;
  section_breakdown: Record<string, number> | null;
  completed_at: string;
}

export interface CommSrEntry {
  rule_tag: string;
  consecutive_correct: number;
  revision_stage: number;
  next_revision_due: string | null;
  last_practiced_at: string;
}

export interface VersantMockItem {
  id: string;
  partId: VersantPartId;
  promptTitle: string;
  promptText: string;
  spokenAudioText?: string;
  referenceText?: string;
  sampleAnswer: string;
}

export interface VersantMockSet {
  id: string;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  items: VersantMockItem[];
}

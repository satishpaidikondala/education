import type {
  PerformanceQuadrant,
  TwoPassSummaryMetrics,
} from '../../lib/aptitude/quadrant-classifier';

export type AptitudeCategory =
  | 'Quantitative Aptitude'
  | 'Logical Reasoning'
  | 'Data Interpretation'
  | 'Verbal'
  | 'Pseudocode';

export type AptitudeDifficulty = 'Easy' | 'Moderate' | 'Difficult';
export type AptitudeQuestionFormat = 'mcq' | 'fub' | 'di_set' | 'essay';

export interface DiChartConfig {
  title: string;
  passage: string;
  tableHeaders?: string[];
  tableRows?: Array<Array<string | number>>;
  bars?: Array<{ label: string; value: number; unit?: string }>;
}

export interface AptitudeQuestion {
  id: string;
  question_code: string;
  week_number: number;
  category: AptitudeCategory;
  topic: string;
  difficulty: AptitudeDifficulty;
  question_format: AptitudeQuestionFormat;
  target_time_sec: number;
  recognition_cue: string;
  formula_notes_md: string;
  di_passage_or_chart: DiChartConfig | null;
  question_text: string;
  options: string[] | null;
  correct_answer: string;
  numeric_tolerance: number;
  standard_method_md: string;
  shortcut_method_md: string;
  company_tags: string[];
  related_interview_puzzle_id: string | null;
}

export interface AptitudeWeek {
  week_number: number;
  title: string;
  subtitle: string;
  category_focus: string;
  target_pace_sec: number;
  cheat_sheet_id: string;
}

export interface InterviewPuzzle {
  puzzle_id: string;
  title: string;
  category: 'Lateral Thinking' | 'Probability' | 'Strategy';
  difficulty: AptitudeDifficulty;
  problem_statement: string;
  hint_text: string;
  solution_md: string;
  company_tags: string[];
}

export interface UserAptitudeProgress {
  question_id: string;
  latest_quadrant: PerformanceQuadrant;
  best_time_sec: number | null;
  last_time_sec: number | null;
  attempts_count: number;
  revision_stage: number;
  next_revision_due: string | null;
  marked_for_pass2: boolean;
  personal_notes: string;
  last_attempted_at: string;
}

export interface UserAptitudeAttempt {
  attempt_id: string;
  question_id: string;
  mock_session_id: string | null;
  user_response: string;
  is_correct: boolean;
  time_taken_sec: number;
  pass_number: 1 | 2;
  used_calculator: boolean;
  performance_quadrant: PerformanceQuadrant;
  created_at: string;
}

export interface SectionalScoreEntry {
  sectionId: string;
  label: string;
  score: number;
  total: number;
  cutoff: number;
  passed: boolean;
  avgTimeSec: number;
}

export interface UserAptitudeMock {
  session_id: string;
  company_slug: 'tcs-nqt' | 'infosys-se-dse' | 'accenture' | 'cognizant-genc' | 'wipro-nlth';
  status: 'in_progress' | 'completed';
  question_ids: string[];
  sectional_scores: Record<string, SectionalScoreEntry> | null;
  two_pass_metrics: TwoPassSummaryMetrics | null;
  total_score: number | null;
  started_at: string;
  completed_at: string | null;
}

export interface CheatSheetDoc {
  id: 'quant-speed-sheet' | 'grammar-rc-rulebook' | 'pseudocode-cs-handbook';
  title: string;
  subtitle: string;
  badge: string;
  estimatedReadMin: number;
  markdown: string;
}

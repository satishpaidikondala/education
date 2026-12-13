export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type SupportedLanguage = 'cpp' | 'java' | 'python' | 'javascript';
export type DsaComparatorMode = 'exact' | 'unordered_array' | 'float_tolerance';

export interface DsaSignatureMeta {
  params: Array<{ name: string; cppType: string; javaType: string; pyType?: string }>;
  returnType: { cpp: string; java: string };
}
export type ProblemStatus =
  | 'unsolved'
  | 'solved_with_hint'
  | 'solved_independently'
  | 'needs_revision';

export type VisualizerType =
  | 'sliding_window_array'
  | 'binary_search_bounds'
  | 'recursion_tree'
  | 'graph_bfs_dfs'
  | 'two_pointers_array'
  | 'linked_list_stack'
  | 'tree_traversal'
  | 'heap_priority_queue'
  | 'dp_table';

export interface ApproachSpec {
  time: string;
  space: string;
  summary: string;
  code: {
    cpp: string;
    java: string;
    python: string;
  };
}

export interface TestCase {
  id: string;
  label: string;
  inputDisplay: string;
  args: unknown[];
  expected: unknown;
  isHidden?: boolean;
}

export interface ProblemRecord {
  problem_id: string;
  week_number: number;
  title: string;
  slug: string;
  difficulty: Difficulty;
  is_must_do: boolean;
  is_last_minute_100: boolean;
  pattern_tag: string;
  pattern_trigger: string;
  visualizer_type: VisualizerType;
  video_walkthrough_url: string;
  concept_summary: string;
  description: string;
  constraints: string[];
  examples: Array<{
    input: string;
    output: string;
    explanation?: string;
  }>;
  hints: [string, string, string];
  approaches: {
    brute: ApproachSpec;
    better: ApproachSpec;
    optimal: ApproachSpec;
  };
  company_tags: string[];
  interview_followup: string;
  interview_variations: string[];
  function_name: string;
  starter_code: Record<SupportedLanguage, string>;
  test_cases: TestCase[];
  sheet_sources?: string[];
  comparator_mode?: DsaComparatorMode;
  signature_meta?: DsaSignatureMeta;
  order_index?: number;
}

export interface WeekCurriculum {
  week_number: number;
  theme: string;
  core_patterns: string[];
  problem_quota: {
    core: number;
    stretch: number;
  };
  estimated_hours: string;
  weekend_mentor_focus: string;
  cheat_sheet_id?: 'week-1' | 'week-6' | 'week-12';
  unlock_dependencies: number[];
}

export interface CheatSheet {
  id: 'week-1' | 'week-6' | 'week-12';
  week_number: number;
  title: string;
  subtitle: string;
  sections: Array<{
    heading: string;
    markdownOrTable: string;
    codeSnippet?: {
      language: string;
      code: string;
    };
  }>;
}

export interface UserProblemProgress {
  user_id: string;
  problem_id: string;
  status: ProblemStatus;
  hints_used: number;
  time_taken_sec: number;
  language: SupportedLanguage;
  last_attempted_at: string;
  next_revision_due: string | null;
  revision_stage: number; // 0 = none, 1 = 3d, 2 = 7d, 3 = 21d
  flagged_for_mentor: boolean;
  saved_code?: Partial<Record<SupportedLanguage, string>>;
  personal_notes?: string;
  last_error_tag?: string;
  attempts_count?: number;
}

export interface MentorDoubtSnapshot {
  id: string;
  user_id: string;
  problem_id: string;
  problem_title: string;
  week_number: number;
  pattern_tag: string;
  language: SupportedLanguage;
  code_snapshot: string;
  failing_test_case?: string;
  error_output?: string;
  error_tag?: string;
  upvotes: number;
  student_note: string;
  created_at: string;
  status: 'queued' | 'reviewed';
  mentor_reply?: string;
}

export interface ExecutionTestResult {
  test_id: string;
  label: string;
  is_hidden: boolean;
  passed: boolean;
  input_display: string;
  expected_display: string;
  actual_display: string;
  stdout?: string;
  stderr?: string;
  runtime_ms: number;
}

export interface ExecuteCodeResponse {
  engine: 'judge0-ce' | 'local-sandbox';
  status: 'Accepted' | 'Wrong Answer' | 'Runtime Error' | 'Compilation Error' | 'Time Limit Exceeded';
  passed_count: number;
  total_count: number;
  runtime_ms: number;
  memory_kb: number;
  results: ExecutionTestResult[];
  compile_output?: string;
}

export interface StudentDashboardSummary {
  user_id: string;
  streak_days: number;
  last_active_date: string | null;
  total_solved_core: number;
  total_core: number;
  total_solved_stretch: number;
  total_stretch: number;
  due_revisions_count: number;
  flagged_doubts_count: number;
  pattern_mastery: Array<{
    pattern: string;
    week_numbers: number[];
    must_do_total: number;
    solved_independently: number;
    solved_with_hint: number;
    mastery_pct: number;
  }>;
}

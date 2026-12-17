import type { GitDagState, GitTargetSpec } from '../../lib/core-cs/git-dag-engine';
import type { CoreCsMasteryStatus } from '../../lib/core-cs/progress-evaluator';
import type { SqlDataset, SqlDialect } from '../../lib/core-cs/sql-engine';

export type CoreCsPillarId =
  | 'dbms'
  | 'cn'
  | 'os'
  | 'git'
  | 'system-design'
  | 'oops';

export type CoreCsDomain =
  | 'DBMS'
  | 'CN'
  | 'OS'
  | 'Git'
  | 'System Design'
  | 'OOPs';

export type CoreCsDifficulty = 'Easy' | 'Moderate' | 'Difficult';
export type CoreCsProgressionLevel =
  | 'Foundation'
  | 'Core'
  | 'Interview / Advanced';

export type CoreCsSandboxType =
  | 'multi_engine_sql'
  | 'judge0_oops'
  | 'git_dag_cli'
  | 'scenario_drill';

export type CoreCsLmnSheetId =
  | 'lmn-dbms'
  | 'lmn-cn'
  | 'lmn-os'
  | 'lmn-git'
  | 'lmn-system-design'
  | 'lmn-oops';

export interface CoreCsPillarMeta {
  id: CoreCsPillarId;
  domain: CoreCsDomain;
  week_number: number;
  title: string;
  shortLabel: string;
  description: string;
  interviewFocus: string;
  lmn_sheet_id: CoreCsLmnSheetId;
  foundationTopics: string[];
  coreTopics: string[];
  advancedTopics: string[];
}

export interface CoreCsWeek {
  week_number: number;
  pillar_id: CoreCsPillarId;
  title: string;
  subtitle: string;
  domains: CoreCsDomain[];
  lmn_sheet_id: CoreCsLmnSheetId;
}

export interface CoreCsSqlSchema {
  schema_seed_id: string;
  title: string;
  description: string;
  er_diagram_mermaid: string;
  ddl_sql: string;
  sample_dataset: SqlDataset;
  edge_case_dataset: SqlDataset;
}

export interface CoreCsKeyTerm {
  term: string;
  definition: string;
}

export interface CoreCsProblem {
  problem_id: string;
  week_number: number;
  domain: CoreCsDomain;
  pillar_id?: CoreCsPillarId;
  progression_level?: CoreCsProgressionLevel;
  benchmark_source_style: string;
  topic: string;
  difficulty: CoreCsDifficulty;
  sandbox_type: CoreCsSandboxType;
  supported_dialects: SqlDialect[];
  show_side_by_side_diff: boolean;
  interview_hook: string;
  real_world_analogy?: string;
  concept_explanation_md?: string;
  concept_diagram?: string;
  key_terms?: CoreCsKeyTerm[];
  worked_example_md?: string;
  common_mistakes?: string[];
  lmn_summary_md: string;
  schema_seed_id: string | null;
  prompt_text: string;
  starter_payload: {
    sql?: string;
    code?: Partial<Record<'python' | 'java' | 'cpp', string>>;
    gitInitial?: GitDagState;
    gitQuickCommands?: string[];
    options?: string[];
  };
  validation_payload: {
    referenceSql?: string;
    oopsLanguageHarness?: Partial<Record<'python' | 'java' | 'cpp', string>>;
    oopsExpectedOutput?: string;
    gitTarget?: GitTargetSpec;
    scenarioCorrectIndex?: number;
    scenarioExplanations?: string[];
  };
  hints: [string, string, string];
  approaches: {
    naive: { title: string; summary: string; code: string };
    optimal: { title: string; summary: string; code: string };
  };
  company_tags: string[];
  interview_followup: string;
}

export interface CoreCsLmnSheet {
  id: CoreCsLmnSheetId;
  pillar_id: CoreCsPillarId;
  domain: CoreCsDomain;
  title: string;
  subtitle: string;
  domain_tag: string;
  markdown: string;
}

export interface UserCoreCsProgress {
  problem_id: string;
  status: CoreCsMasteryStatus;
  dialect_or_lang_used: string | null;
  hints_used: number;
  attempts_count: number;
  revision_stage: number;
  submitted_code_or_query: string;
  last_execution_meta: Record<string, unknown>;
  passed_edge_cases: boolean;
  personal_notes: string;
  last_attempted_at: string;
  next_revision_due: string | null;
}

export interface SixAxisRadarPoint {
  pillar_id: CoreCsPillarId;
  domain: CoreCsDomain;
  mastered: number;
  total: number;
  pct: number;
}

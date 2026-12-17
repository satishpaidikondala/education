import { getDemoSessionFromCookies } from '@/lib/auth/demo-server';
import {
  evaluateCoreCsProgress,
  type CoreCsMasteryStatus,
} from '@/lib/core-cs/progress-evaluator';
import {
  computeCoreCsRadarAndSummary,
  type CoreCsSummaryStats,
} from '@/lib/core-cs/radar';
import type { ApiSessionResult } from '@/lib/supabase/api-auth';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';
import { CORE_CS_LMN_SHEETS } from '@/modules/core-cs/data/lmnSheets';
import {
  CORE_CS_PILLARS,
  getPillarIdForDomain,
  getProgressionLevelForProblem,
  normalizeCoreCsDomain,
} from '@/modules/core-cs/data/pillars';
import { CORE_CS_PROBLEM_MAP, CORE_CS_PROBLEMS } from '@/modules/core-cs/data/problems';
import { CORE_CS_SQL_SCHEMAS } from '@/modules/core-cs/data/schemas';
import { CORE_CS_WEEKS } from '@/modules/core-cs/data/weeks';
import { loadLocalCoreCsDb, saveLocalCoreCsDb } from '@/modules/core-cs/store';
import { getSupabaseCoreCsProgress } from '@/modules/core-cs/supabaseStore';
import type {
  CoreCsLmnSheet,
  CoreCsPillarMeta,
  CoreCsProblem,
  CoreCsSqlSchema,
  CoreCsWeek,
  SixAxisRadarPoint,
  UserCoreCsProgress,
} from '@/modules/core-cs/types';

export type { CoreCsSummaryStats };

export interface CoreCsWorkspaceBundle {
  pillars: CoreCsPillarMeta[];
  weeks: CoreCsWeek[];
  schemas: CoreCsSqlSchema[];
  problems: CoreCsProblem[];
  lmnSheets: CoreCsLmnSheet[];
  progress: Record<string, UserCoreCsProgress>;
  radar: SixAxisRadarPoint[];
  summary: CoreCsSummaryStats;
}

function mapDbRowToProblem(row: Record<string, unknown>): CoreCsProblem {
  const problemId = String(row.problem_id);
  const seed = CORE_CS_PROBLEM_MAP.get(problemId);
  const canonicalDomain = normalizeCoreCsDomain(String(row.domain ?? seed?.domain ?? 'DBMS'));
  const difficulty = (row.difficulty ?? seed?.difficulty ?? 'Easy') as CoreCsProblem['difficulty'];
  const progressionLevel = getProgressionLevelForProblem({
    progression_level: (row.progression_level ?? seed?.progression_level) as CoreCsProblem['progression_level'],
    difficulty,
  });

  return {
    problem_id: problemId,
    week_number: Number(row.week_number ?? seed?.week_number ?? 1),
    domain: canonicalDomain,
    pillar_id: (row.pillar_id as CoreCsProblem['pillar_id']) ?? getPillarIdForDomain(canonicalDomain),
    progression_level: progressionLevel,
    benchmark_source_style: String(row.benchmark_source_style ?? seed?.benchmark_source_style ?? 'Core CS'),
    topic: String(row.topic ?? seed?.topic ?? ''),
    difficulty,
    sandbox_type: (row.sandbox_type ?? seed?.sandbox_type ?? 'scenario_drill') as CoreCsProblem['sandbox_type'],
    supported_dialects: Array.isArray(row.supported_dialects)
      ? (row.supported_dialects as CoreCsProblem['supported_dialects'])
      : (seed?.supported_dialects ?? ['postgresql']),
    show_side_by_side_diff: Boolean(row.show_side_by_side_diff ?? seed?.show_side_by_side_diff ?? true),
    interview_hook: String(row.interview_hook ?? seed?.interview_hook ?? ''),
    real_world_analogy: (row.real_world_analogy as string | undefined) ?? seed?.real_world_analogy,
    concept_explanation_md: (row.concept_explanation_md as string | undefined) ?? seed?.concept_explanation_md,
    concept_diagram: (row.concept_diagram as string | undefined) ?? seed?.concept_diagram,
    key_terms: Array.isArray(row.key_terms) && row.key_terms.length > 0
      ? (row.key_terms as CoreCsProblem['key_terms'])
      : seed?.key_terms,
    worked_example_md: (row.worked_example_md as string | undefined) ?? seed?.worked_example_md,
    common_mistakes: Array.isArray(row.common_mistakes) && row.common_mistakes.length > 0
      ? (row.common_mistakes as string[])
      : seed?.common_mistakes,
    lmn_summary_md: String(row.lmn_summary_md ?? seed?.lmn_summary_md ?? ''),
    schema_seed_id: (row.schema_seed_id as string | null) ?? seed?.schema_seed_id ?? null,
    prompt_text: String(row.prompt_text ?? seed?.prompt_text ?? ''),
    starter_payload: (row.starter_payload as CoreCsProblem['starter_payload']) ?? seed?.starter_payload ?? {},
    validation_payload: (row.validation_payload as CoreCsProblem['validation_payload']) ?? seed?.validation_payload ?? {},
    hints: (Array.isArray(row.hints) && row.hints.length === 3
      ? row.hints
      : (seed?.hints ?? ['', '', ''])) as [string, string, string],
    approaches: (row.approaches as CoreCsProblem['approaches']) ??
      seed?.approaches ?? {
        naive: { title: 'Standard Approach', summary: '', code: '' },
        optimal: { title: 'Optimal Approach', summary: '', code: '' },
      },
    company_tags: Array.isArray(row.company_tags)
      ? (row.company_tags as string[])
      : (seed?.company_tags ?? []),
    interview_followup: String(row.interview_followup ?? seed?.interview_followup ?? ''),
  };
}

export function resolveCoreCsProblemAndSchema(problemId: string): {
  problem: CoreCsProblem | null;
  schema: CoreCsSqlSchema | null;
} {
  const db = !getSupabaseEnv().isConfigured ? loadLocalCoreCsDb() : null;
  const mergedProblems = [...CORE_CS_PROBLEMS];
  if (db) {
    for (const custom of db.custom_problems) {
      const idx = mergedProblems.findIndex((p) => p.problem_id === custom.problem_id);
      if (idx >= 0) mergedProblems[idx] = custom;
      else mergedProblems.push(custom);
    }
  }
  const allSchemas = db
    ? [...CORE_CS_SQL_SCHEMAS, ...db.custom_schemas]
    : CORE_CS_SQL_SCHEMAS;

  const problem = mergedProblems.find((p) => p.problem_id === problemId) ?? null;
  const schema = problem?.schema_seed_id
    ? allSchemas.find((s) => s.schema_seed_id === problem.schema_seed_id) ?? null
    : null;
  return { problem, schema };
}

export async function resolveCoreCsProblemAndSchemaAsync(
  problemId: string,
  ctx: Exclude<ApiSessionResult, { mode: 'error' }>
): Promise<{
  problem: CoreCsProblem | null;
  schema: CoreCsSqlSchema | null;
}> {
  if (ctx.mode === 'local') {
    return resolveCoreCsProblemAndSchema(problemId);
  }

  let problem: CoreCsProblem | null = CORE_CS_PROBLEM_MAP.get(problemId) ?? null;
  const { data: probRow } = await ctx.supabase
    .from('core_cs_problems')
    .select('*')
    .eq('problem_id', problemId)
    .maybeSingle();

  if (probRow) {
    problem = mapDbRowToProblem(probRow as Record<string, unknown>);
  }

  let schema: CoreCsSqlSchema | null = null;
  if (problem?.schema_seed_id) {
    schema =
      CORE_CS_SQL_SCHEMAS.find((s) => s.schema_seed_id === problem!.schema_seed_id) ?? null;
    if (!schema) {
      const { data: schemaRow } = await ctx.supabase
        .from('core_cs_sql_schemas')
        .select('*')
        .eq('schema_seed_id', problem.schema_seed_id)
        .maybeSingle();
      if (schemaRow) {
        schema = {
          schema_seed_id: String(schemaRow.schema_seed_id),
          title: String(schemaRow.title),
          description: String(schemaRow.description),
          er_diagram_mermaid: String(schemaRow.er_diagram_mermaid ?? ''),
          ddl_sql: String(schemaRow.ddl_sql),
          sample_dataset: JSON.parse(String(schemaRow.seed_dml_sql)),
          edge_case_dataset: JSON.parse(String(schemaRow.edge_case_seed_sql)),
        };
      }
    }
  }

  return { problem, schema };
}

export async function persistCoreCsAttemptProgress(params: {
  ctx: Exclude<ApiSessionResult, { mode: 'error' }>;
  problemId: string;
  passed: boolean;
  hintsUsed: number;
  dialectOrLangUsed: string;
  submittedCodeOrQuery: string;
  lastExecutionMeta: Record<string, unknown>;
  passedEdgeCases: boolean;
}): Promise<UserCoreCsProgress> {
  const nowIso = new Date().toISOString();

  if (params.ctx.mode === 'local') {
    const db = loadLocalCoreCsDb();
    const prev = db.progress[params.problemId];
    const evalRes = evaluateCoreCsProgress({
      passed: params.passed,
      hintsUsed: params.hintsUsed,
      prevStatus: prev?.status as CoreCsMasteryStatus | undefined,
      prevStage: prev?.revision_stage ?? 0,
    });

    const updated: UserCoreCsProgress = {
      problem_id: params.problemId,
      status: evalRes.status,
      dialect_or_lang_used: params.dialectOrLangUsed,
      hints_used: params.hintsUsed,
      attempts_count: (prev?.attempts_count ?? 0) + 1,
      revision_stage: evalRes.revisionStage,
      submitted_code_or_query: params.submittedCodeOrQuery,
      last_execution_meta: params.lastExecutionMeta,
      passed_edge_cases: params.passedEdgeCases || Boolean(prev?.passed_edge_cases),
      personal_notes: prev?.personal_notes ?? '',
      last_attempted_at: nowIso,
      next_revision_due: evalRes.nextRevisionDue,
    };

    db.progress[params.problemId] = updated;
    saveLocalCoreCsDb(db);
    return updated;
  }

  const { data: prevRow } = await params.ctx.supabase
    .from('user_core_cs_progress')
    .select('*')
    .eq('user_id', params.ctx.userId)
    .eq('problem_id', params.problemId)
    .maybeSingle();

  const evalRes = evaluateCoreCsProgress({
    passed: params.passed,
    hintsUsed: params.hintsUsed,
    prevStatus: prevRow?.status as CoreCsMasteryStatus | undefined,
    prevStage: Number(prevRow?.revision_stage ?? 0),
  });

  const updated: UserCoreCsProgress = {
    problem_id: params.problemId,
    status: evalRes.status,
    dialect_or_lang_used: params.dialectOrLangUsed,
    hints_used: params.hintsUsed,
    attempts_count: Number(prevRow?.attempts_count ?? 0) + 1,
    revision_stage: evalRes.revisionStage,
    submitted_code_or_query: params.submittedCodeOrQuery,
    last_execution_meta: params.lastExecutionMeta,
    passed_edge_cases:
      params.passedEdgeCases || Boolean(prevRow?.passed_edge_cases),
    personal_notes: prevRow?.personal_notes ?? '',
    last_attempted_at: nowIso,
    next_revision_due: evalRes.nextRevisionDue,
  };

  await params.ctx.supabase.from('user_core_cs_progress').upsert(
    {
      user_id: params.ctx.userId,
      problem_id: params.problemId,
      status: updated.status,
      dialect_or_lang_used: updated.dialect_or_lang_used,
      hints_used: updated.hints_used,
      attempts_count: updated.attempts_count,
      revision_stage: updated.revision_stage,
      submitted_code_or_query: updated.submitted_code_or_query,
      last_execution_meta: updated.last_execution_meta,
      passed_edge_cases: updated.passed_edge_cases,
      personal_notes: updated.personal_notes,
      last_attempted_at: nowIso,
      next_revision_due: updated.next_revision_due,
    },
    { onConflict: 'user_id,problem_id' }
  );

  return updated;
}

export async function getCoreCsWorkspaceData(): Promise<CoreCsWorkspaceBundle | null> {
  if (!getSupabaseEnv().isConfigured) {
    const demo = await getDemoSessionFromCookies();
    if (!demo) return null;
    const db = loadLocalCoreCsDb();
    const mergedProblems = [...CORE_CS_PROBLEMS];
    for (const custom of db.custom_problems) {
      const idx = mergedProblems.findIndex((p) => p.problem_id === custom.problem_id);
      if (idx >= 0) mergedProblems[idx] = custom;
      else mergedProblems.push(custom);
    }
    const schemas = [...CORE_CS_SQL_SCHEMAS, ...db.custom_schemas];
    const { radar, summary } = computeCoreCsRadarAndSummary(
      mergedProblems,
      db.progress
    );
    return {
      pillars: CORE_CS_PILLARS,
      weeks: CORE_CS_WEEKS,
      schemas,
      problems: mergedProblems,
      lmnSheets: CORE_CS_LMN_SHEETS,
      progress: db.progress,
      radar,
      summary,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [progress, dbProblemsRes] = await Promise.all([
    getSupabaseCoreCsProgress(supabase, user.id),
    supabase.from('core_cs_problems').select('*'),
  ]);

  const mergedProblems = [...CORE_CS_PROBLEMS];
  if (!dbProblemsRes.error && Array.isArray(dbProblemsRes.data)) {
    for (const row of dbProblemsRes.data) {
      const mapped = mapDbRowToProblem(row as Record<string, unknown>);
      const idx = mergedProblems.findIndex((p) => p.problem_id === mapped.problem_id);
      if (idx >= 0) mergedProblems[idx] = mapped;
      else mergedProblems.push(mapped);
    }
  }

  const { radar, summary } = computeCoreCsRadarAndSummary(
    mergedProblems,
    progress
  );

  return {
    pillars: CORE_CS_PILLARS,
    weeks: CORE_CS_WEEKS,
    schemas: CORE_CS_SQL_SCHEMAS,
    problems: mergedProblems,
    lmnSheets: CORE_CS_LMN_SHEETS,
    progress,
    radar,
    summary,
  };
}

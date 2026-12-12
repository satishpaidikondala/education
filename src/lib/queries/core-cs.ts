import { getDemoSessionFromCookies } from '@/lib/auth/demo-server';
import {
  computeCoreCsRadarAndSummary,
  type CoreCsSummaryStats,
} from '@/lib/core-cs/radar';
import {
  evaluateCoreCsProgress,
  type CoreCsMasteryStatus,
} from '@/lib/core-cs/progress-evaluator';
import type { ApiSessionResult } from '@/lib/supabase/api-auth';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';
import { CORE_CS_LMN_SHEETS } from '@/modules/core-cs/data/lmnSheets';
import { CORE_CS_PROBLEMS } from '@/modules/core-cs/data/problems';
import { CORE_CS_SQL_SCHEMAS } from '@/modules/core-cs/data/schemas';
import { CORE_CS_WEEKS } from '@/modules/core-cs/data/weeks';
import { loadLocalCoreCsDb, saveLocalCoreCsDb } from '@/modules/core-cs/store';
import { getSupabaseCoreCsProgress } from '@/modules/core-cs/supabaseStore';
import type {
  CoreCsLmnSheet,
  CoreCsProblem,
  CoreCsSqlSchema,
  CoreCsWeek,
  SixAxisRadarPoint,
  UserCoreCsProgress,
} from '@/modules/core-cs/types';

export type { CoreCsSummaryStats };

export interface CoreCsWorkspaceBundle {
  weeks: CoreCsWeek[];
  schemas: CoreCsSqlSchema[];
  problems: CoreCsProblem[];
  lmnSheets: CoreCsLmnSheet[];
  progress: Record<string, UserCoreCsProgress>;
  radar: SixAxisRadarPoint[];
  summary: CoreCsSummaryStats;
}

export function resolveCoreCsProblemAndSchema(problemId: string): {
  problem: CoreCsProblem | null;
  schema: CoreCsSqlSchema | null;
} {
  const db = !getSupabaseEnv().isConfigured ? loadLocalCoreCsDb() : null;
  const allProblems = db ? [...CORE_CS_PROBLEMS, ...db.custom_problems] : CORE_CS_PROBLEMS;
  const allSchemas = db ? [...CORE_CS_SQL_SCHEMAS, ...db.custom_schemas] : CORE_CS_SQL_SCHEMAS;

  const problem = allProblems.find((p) => p.problem_id === problemId) ?? null;
  const schema = problem?.schema_seed_id
    ? allSchemas.find((s) => s.schema_seed_id === problem.schema_seed_id) ?? null
    : null;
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
    passed_edge_cases: params.passedEdgeCases || Boolean(prevRow?.passed_edge_cases),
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
    const { radar, summary } = computeCoreCsRadarAndSummary(mergedProblems, db.progress);
    return {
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

  const progress = await getSupabaseCoreCsProgress(supabase, user.id);
  const { radar, summary } = computeCoreCsRadarAndSummary(CORE_CS_PROBLEMS, progress);

  return {
    weeks: CORE_CS_WEEKS,
    schemas: CORE_CS_SQL_SCHEMAS,
    problems: CORE_CS_PROBLEMS,
    lmnSheets: CORE_CS_LMN_SHEETS,
    progress,
    radar,
    summary,
  };
}

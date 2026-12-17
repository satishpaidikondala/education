import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  persistCoreCsAttemptProgress,
  resolveCoreCsProblemAndSchemaAsync,
} from '@/lib/queries/core-cs';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { loadLocalCoreCsDb, saveLocalCoreCsDb } from '@/modules/core-cs/store';

const drillSubmitSchema = z.object({
  problemId: z.string().min(1),
  selectedIndex: z.number().int().min(0).max(10),
  hintsUsed: z.number().int().min(0).max(3).default(0),
});

const notePatchSchema = z.object({
  problemId: z.string().min(1),
  personalNotes: z.string().max(4000),
});

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = drillSubmitSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid scenario drill payload.' }, { status: 400 });
  }

  const { problem } = await resolveCoreCsProblemAndSchemaAsync(parsed.data.problemId, ctx);
  if (
    !problem ||
    problem.validation_payload.scenarioCorrectIndex === undefined
  ) {
    return NextResponse.json({ error: 'Scenario drill not found.' }, { status: 404 });
  }

  const correctIdx = problem.validation_payload.scenarioCorrectIndex;
  const passed = parsed.data.selectedIndex === correctIdx;

  const progress = await persistCoreCsAttemptProgress({
    ctx,
    problemId: problem.problem_id,
    passed,
    hintsUsed: parsed.data.hintsUsed,
    dialectOrLangUsed: 'scenario',
    submittedCodeOrQuery: String(parsed.data.selectedIndex),
    lastExecutionMeta: { selectedIndex: parsed.data.selectedIndex },
    passedEdgeCases: passed,
  });

  return NextResponse.json({
    passed,
    correctIndex: correctIdx,
    explanations: problem.validation_payload.scenarioExplanations ?? [],
    progress,
  });
}

export async function PATCH(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = notePatchSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid notes patch payload.' }, { status: 400 });
  }

  const nowIso = new Date().toISOString();

  if (ctx.mode === 'local' || !getSupabaseEnv().isConfigured) {
    const db = loadLocalCoreCsDb();
    const prev = db.progress[parsed.data.problemId];
    db.progress[parsed.data.problemId] = {
      problem_id: parsed.data.problemId,
      status: prev?.status ?? 'unsolved',
      dialect_or_lang_used: prev?.dialect_or_lang_used ?? null,
      hints_used: prev?.hints_used ?? 0,
      attempts_count: prev?.attempts_count ?? 0,
      revision_stage: prev?.revision_stage ?? 0,
      submitted_code_or_query: prev?.submitted_code_or_query ?? '',
      last_execution_meta: prev?.last_execution_meta ?? {},
      passed_edge_cases: prev?.passed_edge_cases ?? false,
      personal_notes: parsed.data.personalNotes,
      last_attempted_at: prev?.last_attempted_at ?? nowIso,
      next_revision_due: prev?.next_revision_due ?? null,
    };
    saveLocalCoreCsDb(db);
    return NextResponse.json({ progress: db.progress[parsed.data.problemId] });
  }

  const { data: savedRow, error: patchErr } = await ctx.supabase
    .from('user_core_cs_progress')
    .upsert(
      {
        user_id: ctx.userId,
        problem_id: parsed.data.problemId,
        personal_notes: parsed.data.personalNotes,
        last_attempted_at: nowIso,
      },
      { onConflict: 'user_id,problem_id' }
    )
    .select('*')
    .maybeSingle();

  if (patchErr) {
    return NextResponse.json({ error: patchErr.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    personalNotes: parsed.data.personalNotes,
    progress: savedRow
      ? {
          problem_id: String(savedRow.problem_id),
          status: savedRow.status,
          dialect_or_lang_used: savedRow.dialect_or_lang_used ?? null,
          hints_used: Number(savedRow.hints_used ?? 0),
          attempts_count: Number(savedRow.attempts_count ?? 0),
          revision_stage: Number(savedRow.revision_stage ?? 0),
          submitted_code_or_query: savedRow.submitted_code_or_query ?? '',
          last_execution_meta: (savedRow.last_execution_meta as Record<string, unknown>) ?? {},
          passed_edge_cases: Boolean(savedRow.passed_edge_cases),
          personal_notes: savedRow.personal_notes ?? parsed.data.personalNotes,
          last_attempted_at: savedRow.last_attempted_at ?? nowIso,
          next_revision_due: savedRow.next_revision_due ?? null,
        }
      : null,
  });
}

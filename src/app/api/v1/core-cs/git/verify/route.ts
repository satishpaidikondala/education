import { NextResponse } from 'next/server';
import { z } from 'zod';
import { evaluateGitDagGoal, type GitDagState } from '@/lib/core-cs/git-dag-engine';
import {
  persistCoreCsAttemptProgress,
  resolveCoreCsProblemAndSchemaAsync,
} from '@/lib/queries/core-cs';
import { resolveApiSession } from '@/lib/supabase/api-auth';

const gitVerifySchema = z.object({
  problemId: z.string().min(1),
  state: z.record(z.string(), z.unknown()),
  commandHistory: z.array(z.string()).default([]),
  hintsUsed: z.number().int().min(0).max(3).default(0),
});

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = gitVerifySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid Git DAG state payload.' }, { status: 400 });
  }

  const { problem } = await resolveCoreCsProblemAndSchemaAsync(parsed.data.problemId, ctx);
  if (!problem || !problem.validation_payload.gitTarget) {
    return NextResponse.json({ error: 'Git DAG level not found.' }, { status: 404 });
  }

  const state = parsed.data.state as unknown as GitDagState;
  const evaluation = evaluateGitDagGoal(state, problem.validation_payload.gitTarget);

  const progress = await persistCoreCsAttemptProgress({
    ctx,
    problemId: problem.problem_id,
    passed: evaluation.passed,
    hintsUsed: parsed.data.hintsUsed,
    dialectOrLangUsed: 'git-cli',
    submittedCodeOrQuery: parsed.data.commandHistory.join('\n'),
    lastExecutionMeta: {
      commandCount: state.commandCount,
      withinPar: evaluation.withinPar,
      feedback: evaluation.feedback,
    },
    passedEdgeCases: evaluation.passed,
  });

  return NextResponse.json({
    ...evaluation,
    progress,
  });
}

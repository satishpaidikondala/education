import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  computeSpacedRepetitionTransition,
  sanitizeSubmitExecutionResult,
} from '@/lib/dsa/spaced-repetition';
import { checkDsaRateLimit, runJudge0OrLocal } from '@/lib/judge0/client';
import { getDsaProblemById } from '@/lib/queries/dsa-problems';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import {
  getAllProgress,
  getDashboardSummary,
  getSpacedRepetitionQueue,
  patchProblemDraftLocal,
  upsertProgress,
} from '@/modules/dsa/store';
import {
  getSupabaseUserProgressBundle,
  patchSupabaseProblemDraft,
  upsertSupabaseProgress,
} from '@/modules/dsa/supabaseStore';

const submitSchema = z.object({
  problem_id: z.string().min(1),
  language: z.enum(['python', 'cpp', 'java', 'javascript']).default('python'),
  code: z.string().min(1, 'Source code cannot be empty'),
  hints_used: z.number().int().min(0).max(3).default(0),
  time_taken_sec: z.number().int().min(0).default(0),
});

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = submitSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid submission payload.' },
      { status: 400 }
    );
  }

  const problem = await getDsaProblemById(parsed.data.problem_id, { includeHidden: true });
  if (!problem) {
    return NextResponse.json({ error: 'Problem not found.' }, { status: 404 });
  }

  const userKey = ctx.mode === 'supabase' ? ctx.userId : 'demo-student';
  const rate = await checkDsaRateLimit(userKey);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Submission rate limit exceeded (15 runs/min). Please wait briefly.' },
      { status: 429 }
    );
  }

  let sanitized;
  try {
    const rawExec = await runJudge0OrLocal({
      problem,
      language: parsed.data.language,
      code: parsed.data.code,
      includeHidden: true,
    });
    sanitized = sanitizeSubmitExecutionResult(rawExec);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Code execution sandbox unavailable: ${err.message}`
            : 'Code execution sandbox unavailable.',
      },
      { status: 503 }
    );
  }

  const allPassed =
    sanitized.status === 'Accepted' && sanitized.passed_count === sanitized.total_count;

  if (ctx.mode === 'supabase') {
    try {
      const bundleBefore = await getSupabaseUserProgressBundle(ctx.supabase, ctx.userId);
      const prev = bundleBefore.progress[problem.problem_id];

      if (!allPassed) {
        const updated = await patchSupabaseProblemDraft(ctx.supabase, ctx.userId, {
          problem_id: problem.problem_id,
          language: parsed.data.language,
          code: parsed.data.code,
          hints_used: parsed.data.hints_used,
          increment_attempt: true,
        });
        return NextResponse.json({
          ...sanitized,
          updated,
        });
      }

      const transition = computeSpacedRepetitionTransition({
        prevStatus: prev?.status,
        prevStage: prev?.revision_stage,
        prevHintsUsed: prev?.hints_used,
        hintsUsed: parsed.data.hints_used,
      });

      const saved = await upsertSupabaseProgress(ctx.supabase, ctx.userId, {
        problem_id: problem.problem_id,
        status: transition.status,
        hints_used: transition.hintsUsed,
        time_taken_sec: parsed.data.time_taken_sec,
        language: parsed.data.language,
        code: parsed.data.code,
      });

      return NextResponse.json({
        ...sanitized,
        updated: saved.updated,
        summary: saved.summary,
        spaced_repetition: saved.spaced_repetition,
      });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to record submission.' },
        { status: 500 }
      );
    }
  }

  // Local / Demo Mode
  const prev = getAllProgress()[problem.problem_id];
  if (!allPassed) {
    const updated = patchProblemDraftLocal({
      problem_id: problem.problem_id,
      language: parsed.data.language,
      code: parsed.data.code,
      hints_used: parsed.data.hints_used,
    });
    return NextResponse.json({
      ...sanitized,
      updated,
    });
  }

  const transition = computeSpacedRepetitionTransition({
    prevStatus: prev?.status,
    prevStage: prev?.revision_stage,
    prevHintsUsed: prev?.hints_used,
    hintsUsed: parsed.data.hints_used,
  });

  const updated = upsertProgress({
    problem_id: problem.problem_id,
    status: transition.status,
    hints_used: transition.hintsUsed,
    time_taken_sec: parsed.data.time_taken_sec,
    language: parsed.data.language,
    code: parsed.data.code,
  });

  return NextResponse.json({
    ...sanitized,
    updated,
    summary: getDashboardSummary(),
    spaced_repetition: getSpacedRepetitionQueue(),
  });
}

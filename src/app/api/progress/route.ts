import { NextResponse } from 'next/server';
import { z } from 'zod';
import { handlePatchDsaDraft } from '@/lib/dsa/progress-api';
import { getDsaProblemById } from '@/lib/queries/dsa-problems';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import {
  getAllProgress,
  getDashboardSummary,
  getLessonProgress,
  getSpacedRepetitionQueue,
  toggleLessonProgressLocal,
  upsertProgress,
} from '@/modules/dsa/store';
import {
  getSupabaseUserProgressBundle,
  toggleSupabaseLessonProgress,
  upsertSupabaseProgress,
} from '@/modules/dsa/supabaseStore';

const progressPostSchema = z.union([
  z.object({
    lesson_id: z.string().trim().min(1).max(64),
    completed: z.boolean().optional().default(true),
  }),
  z.object({
    problem_id: z.string().trim().min(1).max(80),
    status: z.enum([
      'unsolved',
      'solved_with_hint',
      'solved_independently',
      'needs_revision',
    ]),
    hints_used: z.number().int().min(0).max(3).optional(),
    time_taken_sec: z.number().int().min(0).max(86400).optional(),
    language: z.enum(['python', 'cpp', 'java', 'javascript']).optional(),
    code: z.string().max(100000).optional(),
  }),
]);

export async function GET() {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  if (ctx.mode === 'supabase') {
    try {
      const bundle = await getSupabaseUserProgressBundle(ctx.supabase, ctx.userId);
      return NextResponse.json(bundle);
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to load progress.' },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({
    progress: getAllProgress(),
    lesson_progress: getLessonProgress(),
    summary: getDashboardSummary(),
    spaced_repetition: getSpacedRepetitionQueue(),
  });
}

export async function PATCH(request: Request) {
  return handlePatchDsaDraft(request);
}

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = progressPostSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Valid progress payload is required' },
      { status: 400 }
    );
  }

  if ('lesson_id' in parsed.data) {
    const lessonId = parsed.data.lesson_id;
    const completed = Boolean(parsed.data.completed);
    if (ctx.mode === 'supabase') {
      try {
        const lesson_progress = await toggleSupabaseLessonProgress(
          ctx.supabase,
          ctx.userId,
          lessonId,
          completed
        );
        return NextResponse.json({ lesson_progress });
      } catch (err) {
        return NextResponse.json(
          { error: err instanceof Error ? err.message : 'Failed to update lesson progress.' },
          { status: 500 }
        );
      }
    }
    return NextResponse.json({
      lesson_progress: toggleLessonProgressLocal(lessonId, completed),
    });
  }

  const existingProb = await getDsaProblemById(parsed.data.problem_id, { includeHidden: false });
  if (!existingProb) {
    return NextResponse.json({ error: 'Valid problem_id is required' }, { status: 400 });
  }

  if (ctx.mode === 'supabase') {
    try {
      const saved = await upsertSupabaseProgress(ctx.supabase, ctx.userId, {
        problem_id: parsed.data.problem_id,
        status: parsed.data.status,
        hints_used: parsed.data.hints_used,
        time_taken_sec: parsed.data.time_taken_sec,
        language: parsed.data.language,
        code: parsed.data.code,
      });
      return NextResponse.json(saved);
    } catch (err) {
      console.error('[POST /api/progress] failed:', err);
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to save progress.' },
        { status: 500 }
      );
    }
  }

  const updated = upsertProgress({
    problem_id: parsed.data.problem_id,
    status: parsed.data.status,
    hints_used: parsed.data.hints_used,
    time_taken_sec: parsed.data.time_taken_sec,
    language: parsed.data.language,
    code: parsed.data.code,
  });

  return NextResponse.json({
    updated,
    lesson_progress: getLessonProgress(),
    summary: getDashboardSummary(),
    spaced_repetition: getSpacedRepetitionQueue(),
  });
}

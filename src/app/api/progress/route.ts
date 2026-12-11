import { NextResponse } from 'next/server';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { PROBLEM_MAP } from '@/modules/dsa/data/problems';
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
import type { ProblemStatus, SupportedLanguage } from '@/shared/types';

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

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const body = (await request.json().catch(() => ({}))) as {
    lesson_id?: string;
    completed?: boolean;
    problem_id?: string;
    status?: ProblemStatus;
    hints_used?: number;
    time_taken_sec?: number;
    language?: SupportedLanguage;
    code?: string;
    flagged_for_mentor?: boolean;
  };

  if (typeof body.lesson_id === 'string' && body.lesson_id.trim()) {
    const completed = Boolean(body.completed);
    if (ctx.mode === 'supabase') {
      try {
        const lesson_progress = await toggleSupabaseLessonProgress(
          ctx.supabase,
          ctx.userId,
          body.lesson_id.trim(),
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
      lesson_progress: toggleLessonProgressLocal(body.lesson_id.trim(), completed),
    });
  }

  if (!body.problem_id || !PROBLEM_MAP.has(body.problem_id)) {
    return NextResponse.json({ error: 'Valid problem_id is required' }, { status: 400 });
  }
  if (
    !body.status ||
    !['unsolved', 'solved_with_hint', 'solved_independently', 'needs_revision'].includes(
      body.status
    )
  ) {
    return NextResponse.json({ error: 'Valid 4-state status is required' }, { status: 400 });
  }

  if (ctx.mode === 'supabase') {
    try {
      const saved = await upsertSupabaseProgress(ctx.supabase, ctx.userId, {
        problem_id: body.problem_id,
        status: body.status,
        hints_used: body.hints_used,
        time_taken_sec: body.time_taken_sec,
        language: body.language,
        code: body.code,
        flagged_for_mentor: body.flagged_for_mentor,
      });
      return NextResponse.json(saved);
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to save progress.' },
        { status: 500 }
      );
    }
  }

  const updated = upsertProgress({
    problem_id: body.problem_id,
    status: body.status,
    hints_used: body.hints_used,
    time_taken_sec: body.time_taken_sec,
    language: body.language,
    code: body.code,
    flagged_for_mentor: body.flagged_for_mentor,
  });

  return NextResponse.json({
    updated,
    lesson_progress: getLessonProgress(),
    summary: getDashboardSummary(),
    spaced_repetition: getSpacedRepetitionQueue(),
  });
}

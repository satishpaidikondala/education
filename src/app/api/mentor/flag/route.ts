import { NextResponse } from 'next/server';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { PROBLEM_MAP } from '@/modules/dsa/data/problems';
import { addMentorDoubt, getDashboardSummary } from '@/modules/dsa/store';
import { createSupabaseMentorDoubt } from '@/modules/dsa/supabaseStore';
import type { SupportedLanguage } from '@/shared/types';

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const body = (await request.json().catch(() => ({}))) as {
    problem_id?: string;
    language?: SupportedLanguage;
    code_snapshot?: string;
    failing_test_case?: string;
    error_output?: string;
    error_tag?: string;
    student_note?: string;
  };

  if (!body.problem_id || !PROBLEM_MAP.has(body.problem_id)) {
    return NextResponse.json({ error: 'Valid problem_id is required' }, { status: 400 });
  }

  if (ctx.mode === 'supabase') {
    try {
      const saved = await createSupabaseMentorDoubt(ctx.supabase, ctx.userId, {
        problem_id: body.problem_id,
        language: body.language ?? 'python',
        code_snapshot: body.code_snapshot ?? '',
        failing_test_case: body.failing_test_case,
        error_output: body.error_output,
        error_tag: body.error_tag,
        student_note: body.student_note ?? '',
      });
      return NextResponse.json(saved, { status: 201 });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to flag doubt.' },
        { status: 500 }
      );
    }
  }

  const snapshot = addMentorDoubt({
    problem_id: body.problem_id,
    language: body.language ?? 'python',
    code_snapshot: body.code_snapshot ?? '',
    failing_test_case: body.failing_test_case,
    error_output: body.error_output,
    error_tag: body.error_tag,
    student_note: body.student_note ?? '',
  });

  return NextResponse.json(
    {
      snapshot,
      summary: getDashboardSummary(),
    },
    { status: 201 }
  );
}

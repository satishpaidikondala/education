import { NextResponse } from 'next/server';
import { z } from 'zod';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { PROBLEM_MAP } from '@/modules/dsa/data/problems';
import { patchProblemDraftLocal } from '@/modules/dsa/store';
import { patchSupabaseProblemDraft } from '@/modules/dsa/supabaseStore';

const patchDraftSchema = z.object({
  problem_id: z.string().min(1),
  language: z.enum(['python', 'cpp', 'java', 'javascript']).optional(),
  code: z.string().optional(),
  personal_notes: z.string().max(10000).optional(),
  hints_used: z.number().int().min(0).max(3).optional(),
  last_error_tag: z.string().max(40).optional(),
});

export async function PATCH(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = patchDraftSchema.safeParse(rawBody);
  if (!parsed.success || !PROBLEM_MAP.has(parsed.data.problem_id)) {
    return NextResponse.json({ error: 'Valid problem_id is required.' }, { status: 400 });
  }

  if (ctx.mode === 'supabase') {
    try {
      const updated = await patchSupabaseProblemDraft(ctx.supabase, ctx.userId, parsed.data);
      return NextResponse.json({ updated });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to save draft.' },
        { status: 500 }
      );
    }
  }

  const updated = patchProblemDraftLocal(parsed.data);
  return NextResponse.json({ updated });
}

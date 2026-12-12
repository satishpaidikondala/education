import { NextResponse } from 'next/server';
import { z } from 'zod';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { APTITUDE_QUESTION_MAP } from '@/modules/aptitude/data/questions';
import { loadLocalAptitudeDb, saveLocalAptitudeDb } from '@/modules/aptitude/store';
import type { UserAptitudeProgress } from '@/modules/aptitude/types';

const patchSchema = z.object({
  questionId: z.string().min(1),
  markedForPass2: z.boolean().optional(),
  personalNotes: z.string().max(4000).optional(),
});

export async function PATCH(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = patchSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid progress patch payload.' },
      { status: 400 }
    );
  }

  const question = APTITUDE_QUESTION_MAP.get(parsed.data.questionId);
  if (!question) {
    return NextResponse.json({ error: 'Aptitude question not found.' }, { status: 404 });
  }

  const nowIso = new Date().toISOString();

  if (ctx.mode === 'local') {
    const db = loadLocalAptitudeDb();
    const prev = db.progress[question.id];
    const updated: UserAptitudeProgress = {
      question_id: question.id,
      latest_quadrant: prev?.latest_quadrant ?? 'concept_gap',
      best_time_sec: prev?.best_time_sec ?? null,
      last_time_sec: prev?.last_time_sec ?? null,
      attempts_count: prev?.attempts_count ?? 0,
      revision_stage: prev?.revision_stage ?? 0,
      next_revision_due: prev?.next_revision_due ?? null,
      marked_for_pass2:
        parsed.data.markedForPass2 !== undefined
          ? parsed.data.markedForPass2
          : prev?.marked_for_pass2 ?? false,
      personal_notes:
        parsed.data.personalNotes !== undefined
          ? parsed.data.personalNotes
          : prev?.personal_notes ?? '',
      last_attempted_at: prev?.last_attempted_at ?? nowIso,
    };

    db.progress[question.id] = updated;
    saveLocalAptitudeDb(db);
    return NextResponse.json({ progress: updated });
  }

  const { data: qRow } = await ctx.supabase
    .from('aptitude_questions')
    .select('id')
    .eq('question_code', question.question_code)
    .maybeSingle();

  if (qRow?.id) {
    const { data: prev } = await ctx.supabase
      .from('user_aptitude_progress')
      .select('*')
      .eq('user_id', ctx.userId)
      .eq('question_id', qRow.id)
      .maybeSingle();

    await ctx.supabase.from('user_aptitude_progress').upsert(
      {
        user_id: ctx.userId,
        question_id: qRow.id,
        latest_quadrant: prev?.latest_quadrant ?? 'concept_gap',
        best_time_sec: prev?.best_time_sec ?? null,
        last_time_sec: prev?.last_time_sec ?? null,
        attempts_count: prev?.attempts_count ?? 0,
        revision_stage: prev?.revision_stage ?? 0,
        next_revision_due: prev?.next_revision_due ?? null,
        marked_for_pass2:
          parsed.data.markedForPass2 !== undefined
            ? parsed.data.markedForPass2
            : Boolean(prev?.marked_for_pass2),
        personal_notes:
          parsed.data.personalNotes !== undefined
            ? parsed.data.personalNotes
            : prev?.personal_notes ?? '',
        last_attempted_at: prev?.last_attempted_at ?? nowIso,
      },
      { onConflict: 'user_id,question_id' }
    );
  }

  return NextResponse.json({
    ok: true,
    markedForPass2: parsed.data.markedForPass2,
    personalNotes: parsed.data.personalNotes,
  });
}

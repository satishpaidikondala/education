import { NextResponse } from 'next/server';
import { z } from 'zod';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { loadLocalCareerDb, saveLocalCareerDb } from '@/modules/career/localStore';

const schema = z.object({
  checklist_completed: z.array(z.string()),
});

export async function PATCH(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid checklist payload.' }, { status: 400 });
  }

  if (ctx.mode === 'supabase') {
    const { error } = await ctx.supabase.from('user_career_readiness').upsert(
      {
        user_id: ctx.userId,
        checklist_completed: parsed.data.checklist_completed,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ checklist_completed: parsed.data.checklist_completed });
  }

  const db = loadLocalCareerDb();
  db.checklist_completed = parsed.data.checklist_completed;
  saveLocalCareerDb(db);
  return NextResponse.json({ checklist_completed: db.checklist_completed });
}

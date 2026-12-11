import { NextResponse } from 'next/server';
import { z } from 'zod';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { loadLocalCareerDb, saveLocalCareerDb } from '@/modules/career/localStore';

const starDraftSchema = z.object({
  prompt_id: z.string().min(1),
  s: z.string().max(4000).default(''),
  t: z.string().max(4000).default(''),
  a: z.string().max(4000).default(''),
  r: z.string().max(4000).default(''),
});

export async function PATCH(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = starDraftSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid STAR draft payload.' }, { status: 400 });
  }

  const nowIso = new Date().toISOString();
  const nextEntry = {
    s: parsed.data.s,
    t: parsed.data.t,
    a: parsed.data.a,
    r: parsed.data.r,
    updated_at: nowIso,
  };

  if (ctx.mode === 'supabase') {
    const { data: existing } = await ctx.supabase
      .from('user_career_readiness')
      .select('hr_star_drafts')
      .eq('user_id', ctx.userId)
      .maybeSingle();

    const merged = {
      ...((existing?.hr_star_drafts as Record<string, unknown> | null) ?? {}),
      [parsed.data.prompt_id]: nextEntry,
    };

    const { error } = await ctx.supabase.from('user_career_readiness').upsert(
      {
        user_id: ctx.userId,
        hr_star_drafts: merged,
        updated_at: nowIso,
      },
      { onConflict: 'user_id' }
    );
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ hr_star_drafts: merged });
  }

  const db = loadLocalCareerDb();
  db.hr_star_drafts[parsed.data.prompt_id] = nextEntry;
  saveLocalCareerDb(db);
  return NextResponse.json({ hr_star_drafts: db.hr_star_drafts });
}

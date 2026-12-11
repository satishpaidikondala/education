import { NextResponse } from 'next/server';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { getDashboardSummary, resolveMentorDoubt } from '@/modules/dsa/store';
import { resolveSupabaseMentorDoubt } from '@/modules/dsa/supabaseStore';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await resolveApiSession(true);
  if (ctx.mode === 'error') return ctx.response;

  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as { mentor_reply?: string };
  const reply = body.mentor_reply?.trim() || 'Reviewed during weekend live session.';

  if (ctx.mode === 'supabase') {
    try {
      const result = await resolveSupabaseMentorDoubt(ctx.supabase, ctx.userId, id, reply);
      if (!result) {
        return NextResponse.json({ error: 'Doubt snapshot not found' }, { status: 404 });
      }
      return NextResponse.json(result);
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to resolve doubt.' },
        { status: 500 }
      );
    }
  }

  const updated = resolveMentorDoubt(id, reply);
  if (!updated) {
    return NextResponse.json({ error: 'Doubt snapshot not found' }, { status: 404 });
  }
  return NextResponse.json({
    snapshot: updated,
    summary: getDashboardSummary(),
  });
}

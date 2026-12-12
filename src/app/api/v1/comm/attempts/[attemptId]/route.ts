import { NextResponse } from 'next/server';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { loadLocalCommDb } from '@/modules/comm/store';

export async function GET(
  _request: Request,
  context: { params: Promise<{ attemptId: string }> }
) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const { attemptId } = await context.params;

  if (ctx.mode === 'local') {
    const db = loadLocalCommDb();
    const found = db.attempts.find((a) => a.id === attemptId);
    if (!found) {
      return NextResponse.json({ error: 'Attempt not found.' }, { status: 404 });
    }
    return NextResponse.json({ attempt: found });
  }

  const { data, error } = await ctx.supabase
    .from('user_comm_attempts')
    .select('*')
    .eq('id', attemptId)
    .eq('user_id', ctx.userId)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ error: 'Attempt not found.' }, { status: 404 });
  }

  return NextResponse.json({ attempt: data });
}

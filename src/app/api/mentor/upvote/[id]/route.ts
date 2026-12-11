import { NextResponse } from 'next/server';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { upvoteMentorDoubt } from '@/modules/dsa/store';
import { upvoteSupabaseMentorDoubt } from '@/modules/dsa/supabaseStore';

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const { id } = await context.params;
  if (ctx.mode === 'supabase') {
    try {
      const updated = await upvoteSupabaseMentorDoubt(ctx.supabase, id);
      if (!updated) {
        return NextResponse.json({ error: 'Doubt snapshot not found' }, { status: 404 });
      }
      return NextResponse.json({ snapshot: updated });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to upvote doubt.' },
        { status: 500 }
      );
    }
  }

  const updated = upvoteMentorDoubt(id);
  if (!updated) {
    return NextResponse.json({ error: 'Doubt snapshot not found' }, { status: 404 });
  }
  return NextResponse.json({ snapshot: updated });
}

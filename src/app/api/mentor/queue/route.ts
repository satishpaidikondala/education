import { NextResponse } from 'next/server';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { getMentorQueue } from '@/modules/dsa/store';
import { getSupabaseMentorQueue } from '@/modules/dsa/supabaseStore';

export async function GET() {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  if (ctx.mode === 'supabase') {
    try {
      const doubts = await getSupabaseMentorQueue(ctx.supabase);
      return NextResponse.json({ doubts });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to load mentor queue.' },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({
    doubts: getMentorQueue(),
  });
}

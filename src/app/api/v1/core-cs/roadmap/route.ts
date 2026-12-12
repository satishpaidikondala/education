import { NextResponse } from 'next/server';
import { getCoreCsWorkspaceData } from '@/lib/queries/core-cs';
import { resolveApiSession } from '@/lib/supabase/api-auth';

export async function GET() {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const data = await getCoreCsWorkspaceData();
  if (!data) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  return NextResponse.json(data);
}

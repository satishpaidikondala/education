import { NextResponse } from 'next/server';
import { getRoleTrackWorkspaceData } from '@/lib/queries/role-tracks';
import type { RoleTrackSlug } from '@/lib/role-tracks/repo-auditor';
import { resolveApiSession } from '@/lib/supabase/api-auth';

export async function GET(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const { searchParams } = new URL(request.url);
  const roleSlug = (searchParams.get('roleSlug') || 'fullstack-ai') as RoleTrackSlug;

  const data = await getRoleTrackWorkspaceData(roleSlug);
  if (!data) {
    return NextResponse.json({ error: 'Role track not found or unauthenticated.' }, { status: 404 });
  }
  return NextResponse.json(data);
}

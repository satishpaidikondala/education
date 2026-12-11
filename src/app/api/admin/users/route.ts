import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import {
  fetchAdminUsersDirectory,
  hasServiceRoleKey,
  resolveAdminDbClient,
} from '@/lib/admin/users';

export async function GET() {
  const ctx = await resolveApiSession(true);
  if (ctx.mode === 'error') return ctx.response;

  if (ctx.mode === 'local') {
    return NextResponse.json({
      mode: 'local',
      service_role_configured: hasServiceRoleKey(),
      users: [],
      message:
        'Configure NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY to manage live accounts.',
    });
  }

  const directory = await fetchAdminUsersDirectory(ctx.supabase);
  if (directory.error) {
    return NextResponse.json({ error: directory.error }, { status: 500 });
  }

  return NextResponse.json({
    mode: 'supabase',
    service_role_configured: directory.serviceRoleConfigured,
    users: directory.users,
  });
}

export async function PATCH(request: Request) {
  const ctx = await resolveApiSession(true);
  if (ctx.mode === 'error') return ctx.response;

  if (ctx.mode === 'local') {
    return NextResponse.json(
      { error: 'Supabase credentials are required to update user status.' },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    user_id?: string;
    is_active?: unknown;
    role?: unknown;
  };

  const targetUserId = typeof body.user_id === 'string' ? body.user_id.trim() : '';
  const hasActiveUpdate = typeof body.is_active === 'boolean';
  const hasRoleUpdate = body.role === 'student' || body.role === 'admin';

  if (!targetUserId || (!hasActiveUpdate && !hasRoleUpdate)) {
    return NextResponse.json(
      { error: 'user_id and at least one of is_active (boolean) or role (student|admin) are required.' },
      { status: 400 }
    );
  }

  if (targetUserId === ctx.userId && body.is_active === false) {
    return NextResponse.json(
      { error: 'You cannot suspend your own active admin account.' },
      { status: 400 }
    );
  }

  if (targetUserId === ctx.userId && body.role === 'student') {
    return NextResponse.json(
      { error: 'You cannot demote your own active admin account.' },
      { status: 400 }
    );
  }

  const updateFields: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (hasActiveUpdate) updateFields.is_active = body.is_active;
  if (hasRoleUpdate) updateFields.role = body.role;

  const db = resolveAdminDbClient(ctx.supabase);
  const { data, error } = await db
    .from('profiles')
    .update(updateFields)
    .eq('id', targetUserId)
    .select('id, is_active, role')
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: 'User profile not found.' }, { status: 404 });
  }

  if (hasRoleUpdate && hasServiceRoleKey()) {
    const adminAuth = createAdminClient();
    await adminAuth.auth.admin.updateUserById(targetUserId, {
      app_metadata: { role: body.role },
    });
  }

  return NextResponse.json({ updated: data });
}

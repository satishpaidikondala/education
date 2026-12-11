import { NextResponse } from 'next/server';
import { recordAdminAuditLog } from '@/lib/admin/audit';
import { hasServiceRoleKey, resolveAdminDbClient } from '@/lib/admin/users';
import { createAdminClient } from '@/lib/supabase/admin';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { assertAdminSelfMutationAllowed } from '@/lib/validations/admin-cms';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ userId: string }> }
) {
  const ctx = await resolveApiSession(true);
  if (ctx.mode === 'error') return ctx.response;

  if (ctx.mode === 'local') {
    return NextResponse.json(
      { error: 'Supabase credentials are required to update user access.' },
      { status: 503 }
    );
  }

  const { userId } = await context.params;
  const targetUserId = userId.trim();
  const body = (await request.json().catch(() => ({}))) as {
    is_active?: unknown;
    role?: unknown;
  };

  const hasActiveUpdate = typeof body.is_active === 'boolean';
  const hasRoleUpdate = body.role === 'student' || body.role === 'admin';

  if (!targetUserId || (!hasActiveUpdate && !hasRoleUpdate)) {
    return NextResponse.json(
      { error: 'Provide is_active (boolean) and/or role ("student" | "admin").' },
      { status: 400 }
    );
  }

  const guard = assertAdminSelfMutationAllowed({
    actorId: ctx.userId,
    targetUserId,
    is_active: hasActiveUpdate ? (body.is_active as boolean) : undefined,
    role: hasRoleUpdate ? (body.role as 'student' | 'admin') : undefined,
  });

  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: 400 });
  }

  const db = resolveAdminDbClient(ctx.supabase);
  const { data: prevRow } = await db
    .from('profiles')
    .select('id, is_active, role')
    .eq('id', targetUserId)
    .maybeSingle();

  if (!prevRow) {
    return NextResponse.json({ error: 'User profile not found.' }, { status: 404 });
  }

  const updateFields: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (hasActiveUpdate) updateFields.is_active = body.is_active;
  if (hasRoleUpdate) updateFields.role = body.role;

  const { data, error } = await db
    .from('profiles')
    .update(updateFields)
    .eq('id', targetUserId)
    .select('id, is_active, role')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (hasRoleUpdate && hasServiceRoleKey()) {
    const adminAuth = createAdminClient();
    await adminAuth.auth.admin.updateUserById(targetUserId, {
      app_metadata: { role: body.role },
    });
  }

  await recordAdminAuditLog({
    db,
    actorId: ctx.userId,
    action: hasRoleUpdate
      ? 'ROLE_UPDATED'
      : body.is_active
        ? 'USER_REACTIVATED'
        : 'USER_SUSPENDED',
    targetTable: 'profiles',
    targetId: targetUserId,
    metadata: {
      previous: { is_active: prevRow.is_active, role: prevRow.role },
      next: { is_active: data.is_active, role: data.role },
    },
  });

  return NextResponse.json({ updated: data });
}

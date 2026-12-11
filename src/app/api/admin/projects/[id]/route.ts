import { NextResponse } from 'next/server';
import { recordAdminAuditLog } from '@/lib/admin/audit';
import { resolveAdminDbClient } from '@/lib/admin/users';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { capstoneBriefCmsSchema } from '@/lib/validations/admin-cms';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await resolveApiSession(true);
  if (ctx.mode === 'error') return ctx.response;

  if (ctx.mode === 'local') {
    return NextResponse.json(
      { error: 'Supabase credentials are required to edit capstones.' },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const db = resolveAdminDbClient(ctx.supabase);

  if (typeof body.is_active === 'boolean' && Object.keys(body).length === 1) {
    const { data, error } = await db
      .from('capstone_briefs')
      .update({ is_active: body.is_active, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    await recordAdminAuditLog({
      db,
      actorId: ctx.userId,
      action: body.is_active ? 'CAPSTONE_ACTIVATED' : 'CAPSTONE_ARCHIVED',
      targetTable: 'capstone_briefs',
      targetId: id,
    });
    return NextResponse.json({ brief: data });
  }

  const parsed = capstoneBriefCmsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid capstone brief payload.' },
      { status: 400 }
    );
  }

  const { data, error } = await db
    .from('capstone_briefs')
    .update({
      ...parsed.data,
      requirements_md: parsed.data.specs_md.slice(0, 240),
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await recordAdminAuditLog({
    db,
    actorId: ctx.userId,
    action: 'CAPSTONE_UPDATED',
    targetTable: 'capstone_briefs',
    targetId: id,
  });

  return NextResponse.json({ brief: data });
}

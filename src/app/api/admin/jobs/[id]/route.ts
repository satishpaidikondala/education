import { NextResponse } from 'next/server';
import { recordAdminAuditLog } from '@/lib/admin/audit';
import { resolveAdminDbClient } from '@/lib/admin/users';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { jobListingCmsSchema } from '@/lib/validations/admin-cms';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await resolveApiSession(true);
  if (ctx.mode === 'error') return ctx.response;

  if (ctx.mode === 'local') {
    return NextResponse.json({ error: 'Supabase credentials required.' }, { status: 503 });
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const db = resolveAdminDbClient(ctx.supabase);

  if (body.kind === 'mock' && typeof body.is_active === 'boolean') {
    const { data, error } = await db
      .from('placement_mock_tests')
      .update({ is_active: body.is_active })
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ mock: data });
  }

  if (typeof body.is_active === 'boolean' && Object.keys(body).length === 1) {
    const { data, error } = await db
      .from('job_listings')
      .update({ is_active: body.is_active })
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    await recordAdminAuditLog({
      db,
      actorId: ctx.userId,
      action: body.is_active ? 'JOB_ACTIVATED' : 'JOB_ARCHIVED',
      targetTable: 'job_listings',
      targetId: id,
    });
    return NextResponse.json({ job: data });
  }

  const parsed = jobListingCmsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid job payload.' },
      { status: 400 }
    );
  }

  const { data, error } = await db
    .from('job_listings')
    .update({ ...parsed.data, deadline: parsed.data.deadline || null })
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ job: data });
}

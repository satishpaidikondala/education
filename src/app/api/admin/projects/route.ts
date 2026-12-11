import { NextResponse } from 'next/server';
import { recordAdminAuditLog } from '@/lib/admin/audit';
import { resolveAdminDbClient } from '@/lib/admin/users';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { capstoneBriefCmsSchema } from '@/lib/validations/admin-cms';

export async function GET() {
  const ctx = await resolveApiSession(true);
  if (ctx.mode === 'error') return ctx.response;

  if (ctx.mode === 'local') {
    return NextResponse.json({ briefs: [] });
  }

  const db = resolveAdminDbClient(ctx.supabase);
  const { data, error } = await db
    .from('capstone_briefs')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ briefs: data ?? [] });
}

export async function POST(request: Request) {
  const ctx = await resolveApiSession(true);
  if (ctx.mode === 'error') return ctx.response;

  if (ctx.mode === 'local') {
    return NextResponse.json(
      { error: 'Supabase credentials are required to publish capstone briefs.' },
      { status: 503 }
    );
  }

  const rawBody = await request.json().catch(() => ({}));
  const parsed = capstoneBriefCmsSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid capstone brief payload.' },
      { status: 400 }
    );
  }

  const db = resolveAdminDbClient(ctx.supabase);
  const { data, error } = await db
    .from('capstone_briefs')
    .insert({
      ...parsed.data,
      requirements_md: parsed.data.specs_md.slice(0, 240),
      updated_at: new Date().toISOString(),
    })
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await recordAdminAuditLog({
    db,
    actorId: ctx.userId,
    action: 'CAPSTONE_CREATED',
    targetTable: 'capstone_briefs',
    targetId: String(data.id),
    metadata: { slug: parsed.data.slug, title: parsed.data.title },
  });

  return NextResponse.json({ brief: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const ctx = await resolveApiSession(true);
  if (ctx.mode === 'error') return ctx.response;

  if (ctx.mode === 'local') {
    return NextResponse.json({ error: 'Supabase credentials required.' }, { status: 503 });
  }

  const body = (await request.json().catch(() => ({}))) as { id?: string; is_active?: boolean };
  if (!body.id || typeof body.is_active !== 'boolean') {
    return NextResponse.json({ error: 'id and is_active (boolean) are required.' }, { status: 400 });
  }

  const db = resolveAdminDbClient(ctx.supabase);
  const { data, error } = await db
    .from('capstone_briefs')
    .update({ is_active: body.is_active, updated_at: new Date().toISOString() })
    .eq('id', body.id)
    .select('*')
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await recordAdminAuditLog({
    db,
    actorId: ctx.userId,
    action: body.is_active ? 'CAPSTONE_ACTIVATED' : 'CAPSTONE_ARCHIVED',
    targetTable: 'capstone_briefs',
    targetId: body.id,
  });

  return NextResponse.json({ brief: data });
}

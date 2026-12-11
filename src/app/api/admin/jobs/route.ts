import { NextResponse } from 'next/server';
import { recordAdminAuditLog } from '@/lib/admin/audit';
import { resolveAdminDbClient } from '@/lib/admin/users';
import { toIstDateKey } from '@/lib/queries/student-dashboard';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { jobListingCmsSchema, placementMockCmsSchema } from '@/lib/validations/admin-cms';

export async function GET() {
  const ctx = await resolveApiSession(true);
  if (ctx.mode === 'error') return ctx.response;

  if (ctx.mode === 'local') {
    return NextResponse.json({ jobs: [], mocks: [] });
  }

  const db = resolveAdminDbClient(ctx.supabase);
  const [{ data: jobs, error: jobErr }, { data: mocks }] = await Promise.all([
    db.from('job_listings').select('*').order('created_at', { ascending: false }),
    db.from('placement_mock_tests').select('*').order('created_at', { ascending: false }),
  ]);

  if (jobErr) {
    return NextResponse.json({ error: jobErr.message }, { status: 500 });
  }
  return NextResponse.json({ jobs: jobs ?? [], mocks: mocks ?? [] });
}

export async function POST(request: Request) {
  const ctx = await resolveApiSession(true);
  if (ctx.mode === 'error') return ctx.response;

  if (ctx.mode === 'local') {
    return NextResponse.json(
      { error: 'Supabase credentials are required to publish listings or mocks.' },
      { status: 503 }
    );
  }

  const rawBody = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const db = resolveAdminDbClient(ctx.supabase);

  if (rawBody.kind === 'mock') {
    const parsedMock = placementMockCmsSchema.safeParse(rawBody);
    if (!parsedMock.success) {
      return NextResponse.json(
        { error: parsedMock.error.issues[0]?.message ?? 'Invalid mock assessment payload.' },
        { status: 400 }
      );
    }
    const { data, error } = await db
      .from('placement_mock_tests')
      .insert(parsedMock.data)
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    await recordAdminAuditLog({
      db,
      actorId: ctx.userId,
      action: 'MOCK_TEST_CREATED',
      targetTable: 'placement_mock_tests',
      targetId: String(data.id),
    });
    return NextResponse.json({ mock: data }, { status: 201 });
  }

  if (rawBody.action === 'archive_expired') {
    const todayIst = toIstDateKey(new Date());
    const { data, error } = await db
      .from('job_listings')
      .update({ is_active: false })
      .lt('deadline', todayIst)
      .eq('is_active', true)
      .select('id');

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    await recordAdminAuditLog({
      db,
      actorId: ctx.userId,
      action: 'JOBS_EXPIRED_ARCHIVED',
      targetTable: 'job_listings',
      targetId: 'batch',
      metadata: { archived_count: data?.length ?? 0 },
    });
    return NextResponse.json({ archived_count: data?.length ?? 0 });
  }

  const parsed = jobListingCmsSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid job listing payload.' },
      { status: 400 }
    );
  }

  const { data, error } = await db
    .from('job_listings')
    .insert({
      ...parsed.data,
      deadline: parsed.data.deadline || null,
    })
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await recordAdminAuditLog({
    db,
    actorId: ctx.userId,
    action: 'JOB_CREATED',
    targetTable: 'job_listings',
    targetId: String(data.id),
  });

  return NextResponse.json({ job: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const ctx = await resolveApiSession(true);
  if (ctx.mode === 'error') return ctx.response;

  if (ctx.mode === 'local') {
    return NextResponse.json({ error: 'Supabase credentials required.' }, { status: 503 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    id?: string;
    is_active?: boolean;
    min_completion_pct?: number;
  };
  if (!body.id) {
    return NextResponse.json({ error: 'id is required.' }, { status: 400 });
  }

  const patchFields: Record<string, unknown> = {};
  if (typeof body.is_active === 'boolean') patchFields.is_active = body.is_active;
  if (typeof body.min_completion_pct === 'number') {
    patchFields.min_completion_pct = Math.max(0, Math.min(100, body.min_completion_pct));
  }

  const db = resolveAdminDbClient(ctx.supabase);
  const { data, error } = await db
    .from('job_listings')
    .update(patchFields)
    .eq('id', body.id)
    .select('*')
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ job: data });
}

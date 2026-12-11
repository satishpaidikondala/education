import { NextResponse } from 'next/server';
import { recordAdminAuditLog } from '@/lib/admin/audit';
import { resolveAdminDbClient } from '@/lib/admin/users';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { dsaProblemBulkSchema } from '@/lib/validations/admin-cms';

export async function POST(request: Request) {
  const ctx = await resolveApiSession(true);
  if (ctx.mode === 'error') return ctx.response;

  if (ctx.mode === 'local') {
    return NextResponse.json(
      { error: 'Supabase credentials are required for bulk curriculum imports.' },
      { status: 503 }
    );
  }

  const rawBody = await request.json().catch(() => ({}));
  const parsed = dsaProblemBulkSchema.safeParse(rawBody);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const pathStr = issue?.path ? issue.path.join('.') : 'root';
    return NextResponse.json(
      {
        error: `Validation failed at ${pathStr}: ${issue?.message ?? 'Invalid schema'}`,
        issues: parsed.error.issues.slice(0, 15),
      },
      { status: 400 }
    );
  }

  const db = resolveAdminDbClient(ctx.supabase);
  const { data, error } = await db
    .from('dsa_problems')
    .upsert(parsed.data.problems, { onConflict: 'id' })
    .select('id');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await recordAdminAuditLog({
    db,
    actorId: ctx.userId,
    action: 'DSA_BULK_IMPORT',
    targetTable: 'dsa_problems',
    targetId: 'bulk',
    metadata: { count: parsed.data.problems.length },
  });

  return NextResponse.json({
    imported_count: data?.length ?? parsed.data.problems.length,
  });
}

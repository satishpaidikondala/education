import { NextResponse } from 'next/server';
import { recordAdminAuditLog } from '@/lib/admin/audit';
import { resolveAdminDbClient } from '@/lib/admin/users';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { dsaProblemCmsSchema } from '@/lib/validations/admin-cms';
import { CURRICULUM_WEEKS } from '@/modules/dsa/data/curriculum';
import { ALL_PROBLEMS } from '@/modules/dsa/data/problems';

export async function GET() {
  const ctx = await resolveApiSession(true);
  if (ctx.mode === 'error') return ctx.response;

  const weekThemeMap = new Map(CURRICULUM_WEEKS.map((w) => [w.week_number, w.theme]));
  const localExport = ALL_PROBLEMS.map((p) => ({
    id: p.problem_id,
    week_number: p.week_number,
    topic_title: weekThemeMap.get(p.week_number) ?? `Week ${p.week_number}`,
    title: p.title,
    difficulty: p.difficulty,
    is_core_120: p.is_must_do,
    is_top_100: p.is_last_minute_100,
    pattern_tag: p.pattern_tag,
    pattern_trigger: p.pattern_trigger,
    visualizer_type: p.visualizer_type,
    statement_md: p.description,
    constraints_md: p.constraints.join('\n'),
    hints: p.hints,
    approaches: p.approaches,
    starter_code: p.starter_code,
    driver_harness: {
      cpp: p.function_name,
      java: p.function_name,
      python: p.function_name,
    },
    test_cases: p.test_cases,
    company_tags: p.company_tags,
    interview_followup: p.interview_followup,
    sheet_sources: p.sheet_sources ?? [],
    comparator_mode: p.comparator_mode ?? 'exact',
    function_name: p.function_name,
    signature_meta: p.signature_meta ?? {},
    is_active: true,
  }));

  if (ctx.mode === 'local') {
    return NextResponse.json({ source: 'local', problems: localExport });
  }

  const db = resolveAdminDbClient(ctx.supabase);
  const { data, error } = await db
    .from('dsa_problems')
    .select('*')
    .order('week_number', { ascending: true })
    .order('id', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    source: 'supabase',
    problems: data && data.length > 0 ? data : localExport,
  });
}

export async function POST(request: Request) {
  const ctx = await resolveApiSession(true);
  if (ctx.mode === 'error') return ctx.response;

  if (ctx.mode === 'local') {
    return NextResponse.json(
      { error: 'Supabase credentials are required to modify dsa_problems.' },
      { status: 503 }
    );
  }

  const rawBody = await request.json().catch(() => ({}));
  const parsed = dsaProblemCmsSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? 'Invalid DSA problem payload.',
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const db = resolveAdminDbClient(ctx.supabase);
  const { data, error } = await db
    .from('dsa_problems')
    .upsert(parsed.data, { onConflict: 'id' })
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await recordAdminAuditLog({
    db,
    actorId: ctx.userId,
    action: 'DSA_PROBLEM_UPSERT',
    targetTable: 'dsa_problems',
    targetId: parsed.data.id,
    metadata: { title: parsed.data.title, week_number: parsed.data.week_number },
  });

  return NextResponse.json({ problem: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const ctx = await resolveApiSession(true);
  if (ctx.mode === 'error') return ctx.response;

  if (ctx.mode === 'local') {
    return NextResponse.json(
      { error: 'Supabase credentials are required to archive problems.' },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    id?: string;
    is_active?: boolean;
  };
  if (!body.id || typeof body.is_active !== 'boolean') {
    return NextResponse.json({ error: 'id and is_active (boolean) are required.' }, { status: 400 });
  }

  const db = resolveAdminDbClient(ctx.supabase);
  const { data, error } = await db
    .from('dsa_problems')
    .update({ is_active: body.is_active })
    .eq('id', body.id)
    .select('*')
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await recordAdminAuditLog({
    db,
    actorId: ctx.userId,
    action: body.is_active ? 'DSA_PROBLEM_ACTIVATED' : 'DSA_PROBLEM_ARCHIVED',
    targetTable: 'dsa_problems',
    targetId: body.id,
  });

  return NextResponse.json({ problem: data });
}

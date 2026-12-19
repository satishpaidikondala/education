import { NextResponse } from 'next/server';
import { z } from 'zod';
import { recordAdminAuditLog } from '@/lib/admin/audit';
import { resolveAdminDbClient } from '@/lib/admin/users';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { getPillarIdForDomain, normalizeCoreCsDomain } from '@/modules/core-cs/data/pillars';
import { loadLocalCoreCsDb, saveLocalCoreCsDb } from '@/modules/core-cs/store';
import type { CoreCsProblem } from '@/modules/core-cs/types';

const problemUpsertSchema = z.object({
  problem_id: z.string().min(2),
  week_number: z.number().int().min(1).max(6),
  domain: z.enum(['DBMS', 'CN', 'OS', 'Git', 'System Design', 'OOPs', 'SQL']),
  progression_level: z
    .enum(['Foundation', 'Core', 'Interview / Advanced'])
    .optional(),
  benchmark_source_style: z.string().min(2).default('Admin CMS Entry'),
  topic: z.string().min(2),
  difficulty: z.enum(['Easy', 'Moderate', 'Difficult']),
  sandbox_type: z.enum([
    'multi_engine_sql',
    'judge0_oops',
    'git_dag_cli',
    'scenario_drill',
  ]),
  interview_hook: z.string().min(5),
  real_world_analogy: z.string().optional(),
  concept_explanation_md: z.string().optional(),
  concept_diagram: z.string().optional(),
  key_terms: z
    .array(z.object({ term: z.string(), definition: z.string() }))
    .optional(),
  worked_example_md: z.string().optional(),
  common_mistakes: z.array(z.string()).optional(),
  lmn_summary_md: z.string().default(''),
  schema_seed_id: z.string().nullable().default(null),
  prompt_text: z.string().min(5),
  starter_payload: z.record(z.string(), z.unknown()).default({}),
  validation_payload: z.record(z.string(), z.unknown()),
  hints: z.tuple([z.string(), z.string(), z.string()]).default(['', '', '']),
  company_tags: z.array(z.string()).default(['TCS Digital']),
  interview_followup: z.string().default(''),
});

const bulkPayloadSchema = z.object({
  problems: z.array(problemUpsertSchema).min(1),
});

export async function POST(request: Request) {
  const ctx = await resolveApiSession(true);
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const normalizedBody = Array.isArray(rawBody?.problems)
    ? rawBody
    : { problems: [rawBody] };

  const parsed = bulkPayloadSchema.safeParse(normalizedBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid Core CS CMS payload.' },
      { status: 400 }
    );
  }

  const normalizedItems: CoreCsProblem[] = parsed.data.problems.map((p) => {
    const canonicalDomain = normalizeCoreCsDomain(p.domain);
    const level =
      p.progression_level ??
      (p.difficulty === 'Easy'
        ? 'Foundation'
        : p.difficulty === 'Moderate'
          ? 'Core'
          : 'Interview / Advanced');

    return {
      ...p,
      domain: canonicalDomain,
      pillar_id: getPillarIdForDomain(canonicalDomain),
      progression_level: level,
      supported_dialects: ['sqlite', 'postgresql', 'mysql'],
      show_side_by_side_diff: true,
      approaches: {
        naive: {
          title: 'Standard Approach',
          summary: 'Baseline implementation.',
          code: '',
        },
        optimal: {
          title: 'Optimal Pattern',
          summary: p.interview_hook,
          code: '',
        },
      },
      starter_payload: p.starter_payload as CoreCsProblem['starter_payload'],
      validation_payload: p.validation_payload as CoreCsProblem['validation_payload'],
    };
  });

  if (ctx.mode === 'local') {
    const db = loadLocalCoreCsDb();
    for (const item of normalizedItems) {
      const idx = db.custom_problems.findIndex((c) => c.problem_id === item.problem_id);
      if (idx >= 0) db.custom_problems[idx] = item;
      else db.custom_problems.push(item);
    }
    saveLocalCoreCsDb(db);
    return NextResponse.json({ upserted: normalizedItems.length, mode: 'local' });
  }

  const db = resolveAdminDbClient(ctx.supabase);
  const { error } = await db.from('core_cs_problems').upsert(
    normalizedItems.map((p) => ({
      problem_id: p.problem_id,
      week_number: p.week_number,
      domain: p.domain,
      pillar_id: p.pillar_id ?? null,
      progression_level: p.progression_level ?? 'Foundation',
      benchmark_source_style: p.benchmark_source_style,
      topic: p.topic,
      difficulty: p.difficulty,
      sandbox_type: p.sandbox_type,
      supported_dialects: p.supported_dialects,
      show_side_by_side_diff: p.show_side_by_side_diff,
      interview_hook: p.interview_hook,
      real_world_analogy: p.real_world_analogy ?? null,
      concept_explanation_md: p.concept_explanation_md ?? null,
      concept_diagram: p.concept_diagram ?? null,
      key_terms: p.key_terms ?? [],
      worked_example_md: p.worked_example_md ?? null,
      common_mistakes: p.common_mistakes ?? [],
      lmn_summary_md: p.lmn_summary_md,
      schema_seed_id: p.schema_seed_id,
      prompt_text: p.prompt_text,
      starter_payload: p.starter_payload,
      validation_payload: p.validation_payload,
      hints: p.hints,
      approaches: p.approaches,
      company_tags: p.company_tags,
      interview_followup: p.interview_followup,
    })),
    { onConflict: 'problem_id' }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await recordAdminAuditLog({
    db,
    actorId: ctx.userId,
    action: 'CORE_CS_BULK_UPSERT',
    targetTable: 'core_cs_problems',
    targetId: normalizedItems.length === 1 ? normalizedItems[0]!.problem_id : 'bulk',
    metadata: { count: normalizedItems.length },
  });

  return NextResponse.json({ upserted: normalizedItems.length, mode: 'supabase' });
}

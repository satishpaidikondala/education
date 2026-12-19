import { NextResponse } from 'next/server';
import { z } from 'zod';
import { recordAdminAuditLog } from '@/lib/admin/audit';
import { resolveAdminDbClient } from '@/lib/admin/users';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { ROLE_TRACK_BY_ID } from '@/modules/role-tracks/data/tracks';
import { loadLocalRoleTracksDb, saveLocalRoleTracksDb } from '@/modules/role-tracks/store';
import type { RoleMilestone } from '@/modules/role-tracks/types';

const milestoneUpsertSchema = z.object({
  milestone_id: z.string().min(2),
  track_id: z.string().min(2),
  week_number: z.number().int().min(1).max(8),
  title: z.string().min(3),
  milestone_type: z.enum(['micro_lab', 'feature_build', 'capstone_audit']),
  interview_pitch: z.string().min(5),
  architecture_mermaid: z.string().default('Client -> API -> Database'),
  acceptance_checklist: z
    .array(z.object({ id: z.string(), label: z.string() }))
    .default([{ id: 'c1', label: 'Verified implementation cleanly' }]),
  hints: z.tuple([z.string(), z.string(), z.string()]).default(['', '', '']),
  grill_questions: z.array(z.string()).default(['Explain the primary trade-off.']),
  company_tags: z.array(z.string()).default(['TCS Digital']),
});

const bulkSchema = z.object({
  milestones: z.array(milestoneUpsertSchema).min(1),
});

export async function POST(request: Request) {
  const ctx = await resolveApiSession(true);
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const normalized = Array.isArray(rawBody?.milestones)
    ? rawBody
    : { milestones: [rawBody] };

  const parsed = bulkSchema.safeParse(normalized);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid role milestone CMS payload.' },
      { status: 400 }
    );
  }

  for (const item of parsed.data.milestones) {
    if (!ROLE_TRACK_BY_ID.has(item.track_id)) {
      return NextResponse.json(
        { error: `Unknown track_id "${item.track_id}".` },
        { status: 400 }
      );
    }
  }

  const items: RoleMilestone[] = parsed.data.milestones.map((m) => ({
    ...m,
    api_or_schema_spec: {},
    walkthrough_diff: {
      tutorial_clone: 'Unvalidated prototype handler',
      production_ready: m.interview_pitch,
    },
  }));

  if (ctx.mode === 'local') {
    const db = loadLocalRoleTracksDb();
    for (const item of items) {
      const idx = db.custom_milestones.findIndex((c) => c.milestone_id === item.milestone_id);
      if (idx >= 0) db.custom_milestones[idx] = item;
      else db.custom_milestones.push(item);
    }
    saveLocalRoleTracksDb(db);
    return NextResponse.json({ upserted: items.length, mode: 'local' });
  }

  const db = resolveAdminDbClient(ctx.supabase);
  const { error } = await db.from('role_milestones').upsert(
    items.map((m) => ({
      milestone_id: m.milestone_id,
      track_id: m.track_id,
      week_number: m.week_number,
      title: m.title,
      milestone_type: m.milestone_type,
      interview_pitch: m.interview_pitch,
      architecture_mermaid: m.architecture_mermaid,
      api_or_schema_spec: m.api_or_schema_spec,
      walkthrough_diff: m.walkthrough_diff,
      acceptance_checklist: m.acceptance_checklist,
      hints: m.hints,
      grill_questions: m.grill_questions,
      company_tags: m.company_tags,
    })),
    { onConflict: 'milestone_id' }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await recordAdminAuditLog({
    db,
    actorId: ctx.userId,
    action: 'ROLE_MILESTONES_UPSERT',
    targetTable: 'role_milestones',
    targetId: items.length === 1 ? items[0]!.milestone_id : 'bulk',
    metadata: { count: items.length },
  });

  return NextResponse.json({ upserted: items.length, mode: 'supabase' });
}

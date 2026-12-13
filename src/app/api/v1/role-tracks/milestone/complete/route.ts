import { NextResponse } from 'next/server';
import { z } from 'zod';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { ROLE_MILESTONE_MAP } from '@/modules/role-tracks/data/milestones';
import { loadLocalRoleTracksDb, saveLocalRoleTracksDb } from '@/modules/role-tracks/store';
import type { UserRoleMilestoneProgress } from '@/modules/role-tracks/types';

const milestonePatchSchema = z.object({
  milestoneId: z.string().min(1),
  completedChecklistIds: z.array(z.string()).optional(),
  hintsUsed: z.number().int().min(0).max(3).optional(),
  personalNotes: z.string().max(4000).optional(),
  markCompleted: z.boolean().optional(),
});

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = milestonePatchSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid milestone update payload.' },
      { status: 400 }
    );
  }

  const dbLocal = ctx.mode === 'local' ? loadLocalRoleTracksDb() : null;
  const milestone =
    ROLE_MILESTONE_MAP.get(parsed.data.milestoneId) ??
    dbLocal?.custom_milestones.find((m) => m.milestone_id === parsed.data.milestoneId);

  if (!milestone) {
    return NextResponse.json({ error: 'Role milestone not found.' }, { status: 404 });
  }

  const nowIso = new Date().toISOString();
  const totalChecks = milestone.acceptance_checklist.length;

  if (ctx.mode === 'local' && dbLocal) {
    const prev = dbLocal.milestone_progress[milestone.milestone_id];
    const checklistIds =
      parsed.data.completedChecklistIds ?? prev?.completed_checklist_ids ?? [];
    const allChecked = totalChecks > 0 && checklistIds.length >= totalChecks;
    const status: UserRoleMilestoneProgress['status'] =
      parsed.data.markCompleted || allChecked
        ? 'completed'
        : checklistIds.length > 0 || Boolean(parsed.data.personalNotes)
          ? 'in_progress'
          : prev?.status ?? 'pending';

    const updated: UserRoleMilestoneProgress = {
      milestone_id: milestone.milestone_id,
      status,
      completed_checklist_ids: checklistIds,
      hints_used: parsed.data.hintsUsed ?? prev?.hints_used ?? 0,
      personal_notes: parsed.data.personalNotes ?? prev?.personal_notes ?? '',
      updated_at: nowIso,
    };

    dbLocal.milestone_progress[milestone.milestone_id] = updated;
    saveLocalRoleTracksDb(dbLocal);
    return NextResponse.json({ progress: updated });
  }

  if (ctx.mode === 'supabase') {
    const { data: prev } = await ctx.supabase
      .from('user_role_milestone_progress')
      .select('*')
      .eq('user_id', ctx.userId)
      .eq('milestone_id', milestone.milestone_id)
      .maybeSingle();

    const checklistIds =
      parsed.data.completedChecklistIds ??
      (Array.isArray(prev?.completed_checklist_ids) ? prev.completed_checklist_ids : []);
    const allChecked = totalChecks > 0 && checklistIds.length >= totalChecks;
    const status: UserRoleMilestoneProgress['status'] =
      parsed.data.markCompleted || allChecked
        ? 'completed'
        : checklistIds.length > 0 || Boolean(parsed.data.personalNotes)
          ? 'in_progress'
          : (prev?.status as UserRoleMilestoneProgress['status']) ?? 'pending';

    const updated: UserRoleMilestoneProgress = {
      milestone_id: milestone.milestone_id,
      status,
      completed_checklist_ids: checklistIds,
      hints_used: parsed.data.hintsUsed ?? Number(prev?.hints_used ?? 0),
      personal_notes: parsed.data.personalNotes ?? prev?.personal_notes ?? '',
      updated_at: nowIso,
    };

    await ctx.supabase.from('user_role_milestone_progress').upsert(
      {
        user_id: ctx.userId,
        milestone_id: updated.milestone_id,
        status: updated.status,
        completed_checklist_ids: updated.completed_checklist_ids,
        hints_used: updated.hints_used,
        personal_notes: updated.personal_notes,
        updated_at: nowIso,
      },
      { onConflict: 'user_id,milestone_id' }
    );

    return NextResponse.json({ progress: updated });
  }

  return NextResponse.json({ error: 'Unsupported session mode.' }, { status: 400 });
}

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { computeSubmissionStatusAfterChecklist } from '@/lib/github/parser';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { getAllCapstoneBriefs } from '@/lib/queries/capstones';
import {
  loadLocalCapstoneSubmissions,
  saveLocalCapstoneSubmission,
} from '@/modules/placement/localSubmissions';

const checklistSchema = z.object({
  brief_id: z.string().min(1),
  checklist_completed: z.array(z.string()),
});

export async function PATCH(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = checklistSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid checklist payload.' },
      { status: 400 }
    );
  }

  const briefs = await getAllCapstoneBriefs(
    ctx.mode === 'supabase' ? (ctx.supabase as never) : undefined
  );
  const brief = briefs.find((b) => b.id === parsed.data.brief_id);
  const requiredIds = (brief?.checklist_items ?? []).map((c) => c.id);
  const nowIso = new Date().toISOString();

  if (ctx.mode === 'supabase') {
    const { data: existing } = await ctx.supabase
      .from('user_capstone_submissions')
      .select('github_repo_url, live_demo_url, repo_verified, live_url_verified, audit_report')
      .eq('user_id', ctx.userId)
      .eq('brief_id', parsed.data.brief_id)
      .maybeSingle();

    const auditPassed = Boolean(existing?.repo_verified);
    const { status } = computeSubmissionStatusAfterChecklist({
      auditPassed,
      requiredChecklistIds: requiredIds,
      completedChecklistIds: parsed.data.checklist_completed,
    });

    const { data, error } = await ctx.supabase
      .from('user_capstone_submissions')
      .upsert(
        {
          user_id: ctx.userId,
          brief_id: parsed.data.brief_id,
          github_repo_url: existing?.github_repo_url ?? '',
          live_demo_url: existing?.live_demo_url ?? null,
          status,
          repo_verified: auditPassed,
          live_url_verified: Boolean(existing?.live_url_verified),
          audit_report: existing?.audit_report ?? {},
          checklist_completed: parsed.data.checklist_completed,
          verified_at: status === 'verified' ? nowIso : null,
          updated_at: nowIso,
        },
        { onConflict: 'user_id,brief_id' }
      )
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ status, submission: data });
  }

  const prev = loadLocalCapstoneSubmissions()[parsed.data.brief_id];
  const auditPassed = Boolean(prev?.repo_verified);
  const { status } = computeSubmissionStatusAfterChecklist({
    auditPassed,
    requiredChecklistIds: requiredIds,
    completedChecklistIds: parsed.data.checklist_completed,
  });

  const saved = saveLocalCapstoneSubmission(parsed.data.brief_id, {
    brief_id: parsed.data.brief_id,
    github_repo_url: prev?.github_repo_url ?? '',
    live_demo_url: prev?.live_demo_url ?? null,
    status,
    repo_verified: auditPassed,
    live_url_verified: Boolean(prev?.live_url_verified),
    audit_report: prev?.audit_report ?? null,
    checklist_completed: parsed.data.checklist_completed,
    verified_at: status === 'verified' ? nowIso : null,
    updated_at: nowIso,
  });

  return NextResponse.json({ status, submission: saved });
}

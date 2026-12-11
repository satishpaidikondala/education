import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  checkCapstoneAuditRateLimit,
  runAutomatedCapstoneAudit,
} from '@/lib/github/auditor';
import { computeSubmissionStatusAfterAudit } from '@/lib/github/parser';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { getAllCapstoneBriefs } from '@/lib/queries/capstones';
import {
  loadLocalCapstoneSubmissions,
  saveLocalCapstoneSubmission,
} from '@/modules/placement/localSubmissions';

const verifySchema = z.object({
  brief_id: z.string().min(1, 'Capstone brief ID is required.'),
  github_repo_url: z.string().trim().min(1, 'GitHub repository URL is required.'),
  live_demo_url: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  checklist_completed: z.array(z.string()).optional(),
});

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = verifySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid capstone submission payload.' },
      { status: 400 }
    );
  }

  const userKey = ctx.mode === 'supabase' ? ctx.userId : 'demo-student';
  const rate = await checkCapstoneAuditRateLimit(userKey);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Audit rate limit reached (10 audits/hour). Please try again shortly.' },
      { status: 429 }
    );
  }

  const briefs = await getAllCapstoneBriefs(
    ctx.mode === 'supabase' ? (ctx.supabase as never) : undefined
  );
  const brief = briefs.find((b) => b.id === parsed.data.brief_id);
  const requiresLiveUrl = brief?.requires_live_url ?? true;
  const requiredChecklistIds = (brief?.checklist_items ?? []).map((c) => c.id);

  let auditOutcome;
  try {
    auditOutcome = await runAutomatedCapstoneAudit({
      githubRepoUrl: parsed.data.github_repo_url,
      liveDemoUrl: parsed.data.live_demo_url,
      requiresLiveUrl,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Invalid repository or deployment URL.' },
      { status: 400 }
    );
  }

  const nowIso = new Date().toISOString();

  if (ctx.mode === 'supabase') {
    const { data: existingRow } = await ctx.supabase
      .from('user_capstone_submissions')
      .select('checklist_completed')
      .eq('user_id', ctx.userId)
      .eq('brief_id', parsed.data.brief_id)
      .maybeSingle();

    const completedChecklist =
      parsed.data.checklist_completed ??
      (Array.isArray(existingRow?.checklist_completed)
        ? existingRow.checklist_completed.map((x: unknown) => String(x))
        : []);

    const { status } = computeSubmissionStatusAfterAudit({
      auditPassed: auditOutcome.auditPassed,
      requiredChecklistIds,
      completedChecklistIds: completedChecklist,
    });

    const verifiedAt = status === 'verified' ? nowIso : null;

    const { data, error } = await ctx.supabase
      .from('user_capstone_submissions')
      .upsert(
        {
          user_id: ctx.userId,
          brief_id: parsed.data.brief_id,
          github_repo_url: auditOutcome.normalizedRepoUrl,
          live_demo_url: parsed.data.live_demo_url ?? null,
          status,
          repo_verified: auditOutcome.auditPassed,
          live_url_verified: auditOutcome.liveUrlVerified,
          audit_report: auditOutcome.auditReport,
          checklist_completed: completedChecklist,
          verified_at: verifiedAt,
          submitted_at: nowIso,
          updated_at: nowIso,
        },
        { onConflict: 'user_id,brief_id' }
      )
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      status,
      repo_verified: auditOutcome.auditPassed,
      live_url_verified: auditOutcome.liveUrlVerified,
      audit_report: auditOutcome.auditReport,
      submission: data,
    });
  }

  // Local / Demo Persistence
  const prev = loadLocalCapstoneSubmissions()[parsed.data.brief_id];
  const completedChecklist =
    parsed.data.checklist_completed ?? prev?.checklist_completed ?? [];

  const { status } = computeSubmissionStatusAfterAudit({
    auditPassed: auditOutcome.auditPassed,
    requiredChecklistIds,
    completedChecklistIds: completedChecklist,
  });

  const saved = saveLocalCapstoneSubmission(parsed.data.brief_id, {
    brief_id: parsed.data.brief_id,
    github_repo_url: auditOutcome.normalizedRepoUrl,
    live_demo_url: parsed.data.live_demo_url ?? null,
    status,
    repo_verified: auditOutcome.auditPassed,
    live_url_verified: auditOutcome.liveUrlVerified,
    audit_report: auditOutcome.auditReport,
    checklist_completed: completedChecklist,
    verified_at: status === 'verified' ? nowIso : null,
    updated_at: nowIso,
  });

  return NextResponse.json({
    status,
    repo_verified: auditOutcome.auditPassed,
    live_url_verified: auditOutcome.liveUrlVerified,
    audit_report: auditOutcome.auditReport,
    submission: saved,
  });
}

import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { checkCapstoneAuditRateLimit } from '@/lib/github/auditor';
import {
  runRoleCapstoneVerification,
  type RoleTrackSlug,
} from '@/lib/role-tracks/repo-auditor';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { ROLE_TRACK_BY_ID } from '@/modules/role-tracks/data/tracks';
import { loadLocalRoleTracksDb, saveLocalRoleTracksDb } from '@/modules/role-tracks/store';
import type { UserRoleCapstoneSubmission } from '@/modules/role-tracks/types';

const verifySchema = z.object({
  trackId: z.string().min(1),
  briefId: z.string().min(1),
  githubRepoUrl: z.string().url('Enter a valid GitHub repository URL.'),
  liveDemoUrl: z.string().url('Enter a valid live deployment URL.'),
  selfChecklistCompleted: z.boolean().default(false),
});

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = verifySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid capstone verification payload.' },
      { status: 400 }
    );
  }

  const track = ROLE_TRACK_BY_ID.get(parsed.data.trackId);
  if (!track) {
    return NextResponse.json({ error: 'Specialization track not found.' }, { status: 404 });
  }

  const userKey = ctx.mode === 'supabase' ? ctx.userId : 'demo-student';
  const rate = await checkCapstoneAuditRateLimit(`role_cap:${userKey}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Hourly verification limit reached (10/hr). Try again shortly.' },
      { status: 429 }
    );
  }

  let auditRes;
  try {
    auditRes = await runRoleCapstoneVerification({
      roleSlug: track.role_slug as RoleTrackSlug,
      githubRepoUrl: parsed.data.githubRepoUrl,
      liveDemoUrl: parsed.data.liveDemoUrl,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Invalid repository or URL.' },
      { status: 400 }
    );
  }

  const nowIso = new Date().toISOString();
  const isVerified = auditRes.passed && parsed.data.selfChecklistCompleted;
  const verificationStatus: UserRoleCapstoneSubmission['verification_status'] = isVerified
    ? 'verified'
    : 'needs_fixes';

  const submission: UserRoleCapstoneSubmission = {
    submission_id: crypto.randomUUID(),
    track_id: track.track_id,
    brief_id: parsed.data.briefId,
    github_repo_url: auditRes.normalizedRepoUrl,
    live_demo_url: parsed.data.liveDemoUrl.trim(),
    verification_status: verificationStatus,
    audit_report: auditRes.report,
    self_checklist_completed: parsed.data.selfChecklistCompleted,
    verified_at: isVerified ? nowIso : null,
    updated_at: nowIso,
  };

  if (ctx.mode === 'local') {
    const db = loadLocalRoleTracksDb();
    db.capstone_submissions[track.track_id] = submission;
    saveLocalRoleTracksDb(db);
  } else {
    await ctx.supabase.from('user_role_capstone_submissions').upsert(
      {
        submission_id: submission.submission_id,
        user_id: ctx.userId,
        track_id: submission.track_id,
        brief_id: submission.brief_id,
        github_repo_url: submission.github_repo_url,
        live_demo_url: submission.live_demo_url,
        verification_status: submission.verification_status,
        audit_report: submission.audit_report,
        self_checklist_completed: submission.self_checklist_completed,
        verified_at: submission.verified_at,
        updated_at: nowIso,
      },
      { onConflict: 'user_id,track_id' }
    );
  }

  return NextResponse.json({
    passed: auditRes.passed,
    verificationStatus,
    report: auditRes.report,
    submission,
  });
}

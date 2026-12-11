import { NextResponse } from 'next/server';
import { z } from 'zod';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import {
  loadLocalCareerDb,
  saveLocalCareerDb,
  type JobApplicationStatus,
} from '@/modules/career/localStore';

const trackSchema = z.object({
  status: z.enum(['saved', 'applied', 'interviewing', 'rejected', 'offer']),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ jobId: string }> }
) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const { jobId } = await context.params;
  const rawBody = await request.json().catch(() => ({}));
  const parsed = trackSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Valid application status is required.' }, { status: 400 });
  }

  const nowIso = new Date().toISOString();
  const status: JobApplicationStatus = parsed.data.status;

  if (ctx.mode === 'supabase') {
    const { error } = await ctx.supabase.from('user_job_applications').upsert(
      {
        user_id: ctx.userId,
        job_id: jobId,
        status,
        applied_at: status === 'applied' ? nowIso : null,
        updated_at: nowIso,
      },
      { onConflict: 'user_id,job_id' }
    );
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ job_id: jobId, status });
  }

  const db = loadLocalCareerDb();
  db.job_applications[jobId] = { status, updated_at: nowIso };
  saveLocalCareerDb(db);
  return NextResponse.json({ job_id: jobId, status });
}

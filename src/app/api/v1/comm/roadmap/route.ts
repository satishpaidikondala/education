import { NextResponse } from 'next/server';
import { getCommWorkspaceData } from '@/lib/queries/comm';
import { resolveApiSession } from '@/lib/supabase/api-auth';

export async function GET(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const data = await getCommWorkspaceData();
  if (!data) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const weekParam = Number(searchParams.get('week'));
  const weekNumber = !Number.isNaN(weekParam) && weekParam >= 1 && weekParam <= 6 ? weekParam : null;

  const dueRules = Object.values(data.srQueue).filter(
    (item) =>
      item.revision_stage > 0 &&
      item.next_revision_due !== null &&
      new Date(item.next_revision_due).getTime() <= Date.now()
  );

  return NextResponse.json({
    weeks: data.weeks,
    prompts: weekNumber ? data.prompts.filter((p) => p.week_number === weekNumber) : data.prompts,
    drills: weekNumber ? data.drills.filter((d) => d.week_number === weekNumber) : data.drills,
    dueRules,
    summary: data.summary,
  });
}

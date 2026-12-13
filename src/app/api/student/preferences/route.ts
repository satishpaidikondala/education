import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  DEMO_SESSION_COOKIE,
  serializeDemoSession,
  type DemoSession,
} from '@/lib/auth/demo-session';
import { getDemoSessionFromCookies } from '@/lib/auth/demo-server';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';

const preferencesSchema = z.object({
  target_role: z.string().trim().min(2).max(80),
  weekly_study_hours: z.number().int().min(1).max(80),
  daily_problem_target: z.number().int().min(1).max(10),
  skill_level: z.enum(['beginner', 'intermediate', 'advanced']),
});

export async function PATCH(request: Request) {
  const rawBody = await request.json().catch(() => ({}));
  const parsed = preferencesSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid preference payload.' },
      { status: 400 }
    );
  }

  if (!getSupabaseEnv().isConfigured) {
    const demo = await getDemoSessionFromCookies();
    if (!demo) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const updated: DemoSession = {
      ...demo,
      targetRole: parsed.data.target_role,
      weeklyStudyHours: parsed.data.weekly_study_hours,
      dailyProblemTarget: parsed.data.daily_problem_target,
      skillLevel: parsed.data.skill_level,
    };

    const response = NextResponse.json({ ok: true, preferences: parsed.data });
    response.cookies.set(DEMO_SESSION_COOKIE, serializeDemoSession(updated), {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const { data: existingRow } = await supabase
    .from('student_profiles')
    .select('college_name, graduation_year')
    .eq('user_id', user.id)
    .maybeSingle();

  const { error } = await supabase.from('student_profiles').upsert(
    {
      user_id: user.id,
      college_name: existingRow?.college_name ?? 'Not specified',
      graduation_year: existingRow?.graduation_year ?? 2026,
      target_role: parsed.data.target_role,
      weekly_study_hours: parsed.data.weekly_study_hours,
      daily_problem_target: parsed.data.daily_problem_target,
      skill_level: parsed.data.skill_level,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, preferences: parsed.data });
}

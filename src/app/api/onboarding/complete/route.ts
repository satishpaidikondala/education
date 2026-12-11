import { NextResponse } from 'next/server';
import {
  DEMO_SESSION_COOKIE,
  serializeDemoSession,
  type DemoSession,
} from '@/lib/auth/demo-session';
import { getDemoSessionFromCookies } from '@/lib/auth/demo-server';
import { createClient } from '@/lib/supabase/server';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { gradeDiagnostic } from '@/lib/diagnostic/questions';
import { onboardingSchema } from '@/lib/validations/auth-onboarding';

export async function POST(request: Request) {
  if (!getSupabaseEnv().isConfigured) {
    const demoSession = await getDemoSessionFromCookies();
    if (!demoSession) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    const parsed = onboardingSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? 'Invalid onboarding payload.',
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    const grading = gradeDiagnostic(payload.answers);
    const updatedSession: DemoSession = {
      ...demoSession,
      onboardingCompleted: true,
      collegeName: payload.college_name,
      graduationYear: payload.graduation_year,
      skillLevel: payload.skill_level,
      targetRole: payload.target_role,
      weeklyStudyHours: payload.weekly_study_hours,
      paceTier: grading.pace_tier,
      dailyProblemTarget: grading.daily_problem_target,
      diagnosticScore: grading.diagnostic_score,
    };

    const response = NextResponse.json({
      success: true,
      diagnostic_score: grading.diagnostic_score,
      diagnostic_breakdown: grading.diagnostic_breakdown,
      pace_tier: grading.pace_tier,
      daily_problem_target: grading.daily_problem_target,
      estimated_timeline: grading.estimated_timeline,
      recommended_focus: grading.recommended_focus,
      redirect_to: '/dashboard',
    });

    response.cookies.set(DEMO_SESSION_COOKIE, serializeDemoSession(updatedSession), {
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
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = onboardingSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? 'Invalid onboarding payload.',
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const payload = parsed.data;
  const grading = gradeDiagnostic(payload.answers);
  const nowIso = new Date().toISOString();

  const { error: studentError } = await supabase.from('student_profiles').upsert(
    {
      user_id: user.id,
      college_name: payload.college_name,
      graduation_year: payload.graduation_year,
      skill_level: payload.skill_level,
      target_role: payload.target_role,
      weekly_study_hours: payload.weekly_study_hours,
      pace_tier: grading.pace_tier,
      daily_problem_target: grading.daily_problem_target,
      diagnostic_score: grading.diagnostic_score,
      diagnostic_breakdown: grading.diagnostic_breakdown,
      updated_at: nowIso,
    },
    { onConflict: 'user_id' }
  );

  if (studentError) {
    return NextResponse.json(
      { error: studentError.message || 'Failed to save student onboarding profile.' },
      { status: 500 }
    );
  }

  const { error: profileError } = await supabase
    .from('profiles')
    .update({ onboarding_completed: true, updated_at: nowIso })
    .eq('id', user.id);

  if (profileError) {
    return NextResponse.json(
      { error: profileError.message || 'Failed to activate onboarding completion.' },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    diagnostic_score: grading.diagnostic_score,
    diagnostic_breakdown: grading.diagnostic_breakdown,
    pace_tier: grading.pace_tier,
    daily_problem_target: grading.daily_problem_target,
    estimated_timeline: grading.estimated_timeline,
    recommended_focus: grading.recommended_focus,
    redirect_to: '/dashboard',
  });
}

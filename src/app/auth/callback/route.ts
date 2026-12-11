import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { getSafeRedirectTarget } from '@/lib/auth/route-guard';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next');

  if (!getSupabaseEnv().isConfigured) {
    return NextResponse.redirect(`${origin}/login?error=missing_supabase_config`);
  }

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_auth_code`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
  }

  if (next === '/update-password' || next === '/reset-password') {
    return NextResponse.redirect(`${origin}/update-password`);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(`${origin}/login`);
  }

  const jwtRole = user.app_metadata?.role === 'admin' ? 'admin' : 'student';
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, onboarding_completed, is_active')
    .eq('id', user.id)
    .maybeSingle();

  if (profile?.is_active === false) {
    await supabase.auth.signOut();
    return NextResponse.redirect(`${origin}/login?error=suspended`);
  }

  if (jwtRole === 'admin' || profile?.role === 'admin') {
    const safeAdminNext = getSafeRedirectTarget(next, 'admin');
    return NextResponse.redirect(`${origin}${safeAdminNext ?? '/admin/dashboard'}`);
  }

  if (!profile?.onboarding_completed) {
    return NextResponse.redirect(`${origin}/onboarding`);
  }

  const safeStudentNext = getSafeRedirectTarget(next, 'student');
  return NextResponse.redirect(`${origin}${safeStudentNext ?? '/dashboard'}`);
}

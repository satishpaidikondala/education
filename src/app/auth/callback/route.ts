import { NextResponse, type NextRequest } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { getSafeRedirectTarget } from '@/lib/auth/route-guard';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const authError = searchParams.get('error');
  const errorCode = searchParams.get('error_code');
  const errorDescription = searchParams.get('error_description') ?? '';
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const otpType = searchParams.get('type') as EmailOtpType | null;
  const next = searchParams.get('next');

  if (!getSupabaseEnv().isConfigured) {
    return NextResponse.redirect(`${origin}/login?error=missing_supabase_config`);
  }

  if (authError) {
    if (errorCode === 'otp_expired' || /email link|otp|expired/i.test(errorDescription)) {
      return NextResponse.redirect(`${origin}/login?error=email_link_expired`);
    }
    const mappedError =
      authError === 'access_denied' ? 'access_denied' : 'auth_callback_failed';
    return NextResponse.redirect(`${origin}/login?error=${mappedError}`);
  }

  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      const mapped = /pkce|code verifier|expired/i.test(error.message)
        ? 'email_link_expired'
        : 'auth_callback_failed';
      return NextResponse.redirect(`${origin}/login?error=${mapped}`);
    }
  } else if (tokenHash && otpType) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: otpType,
    });
    if (error) {
      return NextResponse.redirect(`${origin}/login?error=email_link_expired`);
    }
  } else {
    return NextResponse.redirect(`${origin}/login?error=missing_auth_code`);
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

  const safeStudentNext = getSafeRedirectTarget(next, 'student');
  return NextResponse.redirect(`${origin}${safeStudentNext ?? '/dashboard'}`);
}

import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { DEMO_SESSION_COOKIE, parseDemoSession } from './lib/auth/demo-session';
import { getSupabaseEnv } from './lib/supabase/env';
import {
  isOnboardingPath,
  resolveRouteRedirect,
  type AppRole,
} from './lib/auth/route-guard';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const { url, anonKey, isConfigured } = getSupabaseEnv();

  if (!isConfigured) {
    const demoSession = parseDemoSession(request.cookies.get(DEMO_SESSION_COOKIE)?.value);
    const redirectTo = demoSession
      ? resolveRouteRedirect(pathname, {
          authenticated: true,
          role: demoSession.role,
          onboardingCompleted: demoSession.onboardingCompleted,
          isActive: true,
        })
      : resolveRouteRedirect(pathname, {
          authenticated: false,
          role: 'student',
          onboardingCompleted: false,
        });

    if (redirectTo && redirectTo !== pathname) {
      const target = request.nextUrl.clone();
      target.pathname = redirectTo;
      if (!demoSession && redirectTo === '/login' && !isOnboardingPath(pathname)) {
        target.searchParams.set('redirectTo', pathname);
      }
      return NextResponse.redirect(target);
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request,
  });

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // Always validate user via getUser() on the server so JWT claims are verified.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const redirectTo = resolveRouteRedirect(pathname, {
      authenticated: false,
      role: 'student',
      onboardingCompleted: false,
    });
    if (redirectTo) {
      const target = request.nextUrl.clone();
      target.pathname = redirectTo;
      if (!isOnboardingPath(pathname)) {
        target.searchParams.set('redirectTo', pathname);
      }
      return NextResponse.redirect(target);
    }
    return response;
  }

  const jwtRole = user.app_metadata?.role === 'admin' ? 'admin' : 'student';

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, onboarding_completed, is_active')
    .eq('id', user.id)
    .maybeSingle();

  const role: AppRole =
    jwtRole === 'admin' || profile?.role === 'admin' ? 'admin' : 'student';
  const onboardingCompleted = Boolean(profile?.onboarding_completed);
  const isActive = profile?.is_active !== false;

  const redirectTo = resolveRouteRedirect(pathname, {
    authenticated: true,
    role,
    onboardingCompleted,
    isActive,
  });

  if (redirectTo && redirectTo !== pathname) {
    if (isActive === false) {
      await supabase.auth.signOut();
    }
    const target = request.nextUrl.clone();
    target.pathname = redirectTo;
    if (isActive === false && redirectTo === '/login') {
      target.searchParams.set('error', 'suspended');
    }
    return NextResponse.redirect(target);
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

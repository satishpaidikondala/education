import { NextResponse } from 'next/server';
import {
  createDemoSessionForMode,
  DEMO_SESSION_COOKIE,
  serializeDemoSession,
} from '@/lib/auth/demo-session';
import { getSafeRedirectTarget } from '@/lib/auth/route-guard';
import { getSupabaseEnv } from '@/lib/supabase/env';

export async function POST(request: Request) {
  if (getSupabaseEnv().isConfigured) {
    return NextResponse.json(
      { error: 'Demo login is disabled when Supabase credentials are configured.' },
      { status: 403 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    mode?: 'student' | 'admin';
    redirectTo?: string;
    fullName?: string;
    email?: string;
  };

  const mode = body.mode === 'admin' ? 'admin' : 'student';
  const baseSession = createDemoSessionForMode(mode);
  const customName = typeof body.fullName === 'string' ? body.fullName.trim().slice(0, 120) : '';
  const customEmail = typeof body.email === 'string' ? body.email.trim().slice(0, 160) : '';
  const session =
    mode === 'student'
      ? {
          ...baseSession,
          fullName: customName.length >= 2 ? customName : baseSession.fullName,
          email: customEmail.includes('@') ? customEmail : baseSession.email,
        }
      : baseSession;

  const safeTarget = getSafeRedirectTarget(body.redirectTo, session.role);
  const destination =
    mode === 'admin' ? safeTarget ?? '/admin/dashboard' : safeTarget ?? '/dashboard';

  const response = NextResponse.json({
    ok: true,
    redirectTo: destination,
    session,
  });

  response.cookies.set(DEMO_SESSION_COOKIE, serializeDemoSession(session), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(DEMO_SESSION_COOKIE);
  return response;
}

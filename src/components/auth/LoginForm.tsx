'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, Lock, Mail, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { getSafeRedirectTarget } from '@/lib/auth/route-guard';
import { AuthShell } from './AuthShell';
import { GoogleOAuthButton } from './GoogleOAuthButton';

interface LoginFormProps {
  isConfigured: boolean;
  initialError?: string;
  initialRedirectTo?: string;
}

const ERROR_MESSAGES: Record<string, string> = {
  suspended: 'Your account has been suspended. Please contact an administrator.',
  account_suspended: 'Your account has been suspended. Please contact an administrator.',
  auth_callback_failed: 'Authentication could not be completed. Please try again.',
  missing_auth_code: 'Invalid or expired authentication link.',
  missing_supabase_config: 'Supabase environment variables are not configured.',
};

export function LoginForm({
  isConfigured,
  initialError,
  initialRedirectTo,
}: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<'student' | 'student_onboarding' | 'admin' | null>(null);
  const [error, setError] = useState<string | null>(
    initialError ? ERROR_MESSAGES[initialError] ?? initialError : null
  );

  const handleDemoLogin = async (mode: 'student' | 'student_onboarding' | 'admin') => {
    setError(null);
    setDemoLoading(mode);
    try {
      const res = await fetch('/api/auth/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, redirectTo: initialRedirectTo }),
      });
      const data = (await res.json()) as { error?: string; redirectTo?: string };
      if (!res.ok) {
        throw new Error(data.error ?? 'Demo login failed.');
      }
      router.push(data.redirectTo ?? (mode === 'admin' ? '/admin/dashboard' : '/dashboard'));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start demo session.');
      setDemoLoading(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError || !data.user) {
        setError(signInError?.message ?? 'Invalid email or password.');
        setLoading(false);
        return;
      }

      const jwtRole = data.user.app_metadata?.role === 'admin' ? 'admin' : 'student';
      const { data: profile } = await supabase
        .from('profiles')
        .select('role, onboarding_completed, is_active')
        .eq('id', data.user.id)
        .maybeSingle();

      if (profile?.is_active === false) {
        await supabase.auth.signOut();
        setError(ERROR_MESSAGES.suspended);
        setLoading(false);
        return;
      }

      if (jwtRole === 'admin' || profile?.role === 'admin') {
        const safeAdminTarget = getSafeRedirectTarget(initialRedirectTo, 'admin');
        router.push(safeAdminTarget ?? '/admin/dashboard');
      } else if (!profile?.onboarding_completed) {
        router.push('/onboarding');
      } else {
        const safeStudentTarget = getSafeRedirectTarget(initialRedirectTo, 'student');
        router.push(safeStudentTarget ?? '/dashboard');
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue your DSA & placement prep"
      isConfigured={isConfigured}
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="font-semibold text-blue-600 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <div className="space-y-4">
        {!isConfigured && (
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Instant Demo Access
            </div>
            <button
              type="button"
              disabled={demoLoading !== null}
              onClick={() => void handleDemoLogin('student')}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-blue-700 disabled:opacity-60"
            >
              {demoLoading === 'student' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <UserCheck className="h-3.5 w-3.5" />
              )}
              Continue as Demo Student
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={demoLoading !== null}
                onClick={() => void handleDemoLogin('student_onboarding')}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                Test Onboarding
              </button>
              <button
                type="button"
                disabled={demoLoading !== null}
                onClick={() => void handleDemoLogin('admin')}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" />
                Demo Admin
              </button>
            </div>
          </div>
        )}

        <GoogleOAuthButton
          disabled={!isConfigured || loading || demoLoading !== null}
          nextPath={initialRedirectTo}
          onError={(msg) => setError(msg)}
        />

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-slate-200" />
          <span className="mx-3 shrink text-[11px] font-medium uppercase tracking-wider text-slate-400">
            or with email
          </span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="email" className="mb-1 block text-xs font-semibold text-slate-700">
              Email address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="password" className="block text-xs font-semibold text-slate-700">
                Password
              </label>
              <Link
                href="/reset-password"
                className="text-[11px] font-semibold text-blue-600 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!isConfigured || loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </AuthShell>
  );
}

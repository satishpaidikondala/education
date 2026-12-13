'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, Lock, Mail, Sparkles, User } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { signupSchema } from '@/lib/validations/auth-onboarding';
import { AuthShell } from './AuthShell';
import { GoogleOAuthButton } from './GoogleOAuthButton';
import { PasswordStrengthMeter } from './PasswordStrengthMeter';

export function SignupForm({ isConfigured }: { isConfigured: boolean }) {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);

  const startDemoStudent = async (customName?: string, customEmail?: string) => {
    setError(null);
    setDemoLoading(true);
    try {
      const res = await fetch('/api/auth/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'student',
          fullName: customName,
          email: customEmail,
        }),
      });
      const data = (await res.json()) as { error?: string; redirectTo?: string };
      if (!res.ok) {
        throw new Error(data.error ?? 'Unable to create demo account.');
      }
      router.push(data.redirectTo ?? '/dashboard');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start demo session.');
      setDemoLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isConfigured) {
      const demoParsed = signupSchema
        .pick({ full_name: true, email: true })
        .safeParse({ full_name: fullName, email });
      if (!demoParsed.success) {
        setError(demoParsed.error.issues[0]?.message ?? 'Please enter your name and email.');
        return;
      }
      await startDemoStudent(demoParsed.data.full_name, demoParsed.data.email);
      return;
    }

    const parsed = signupSchema.safeParse({
      full_name: fullName,
      email,
      password,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check your signup details.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          data: {
            full_name: parsed.data.full_name,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        setLoading(false);
        return;
      }

      if (data.session) {
        router.push('/dashboard');
        router.refresh();
        return;
      }

      setConfirmationEmail(parsed.data.email);
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account');
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Unlock your structured 12-week DSA & placement workspace"
      isConfigured={isConfigured}
      footer={
        <>
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-blue-600 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      {confirmationEmail ? (
        <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
          <p className="font-bold">Check your inbox</p>
          <p className="leading-relaxed text-emerald-800">
            We sent a verification link to <span className="font-semibold">{confirmationEmail}</span>.
            Click the link to activate your account and launch your workspace.
          </p>
          <Link
            href="/login"
            className="inline-block font-semibold text-blue-700 hover:underline"
          >
            Return to Sign In
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {!isConfigured && (
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                1-Click Demo Registration
              </div>
              <button
                type="button"
                disabled={demoLoading || loading}
                onClick={() => void startDemoStudent()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-blue-700 disabled:opacity-60"
              >
                {demoLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                Continue as Demo Student
              </button>
            </div>
          )}

          <GoogleOAuthButton
            disabled={!isConfigured || loading || demoLoading}
            label={isConfigured ? 'Sign up with Google' : 'Sign up with Google (Requires Supabase)'}
            onError={(msg) => setError(msg)}
          />

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-200" />
            <span className="mx-3 shrink text-[11px] font-medium uppercase tracking-wider text-slate-400">
              {isConfigured ? 'or with email' : 'or create custom demo profile'}
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label htmlFor="fullName" className="mb-1 block text-xs font-semibold text-slate-700">
                Full name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="fullName"
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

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

            {isConfigured && (
              <div>
                <label htmlFor="password" className="mb-1 block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="8+ chars, uppercase & number"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <PasswordStrengthMeter password={password} />
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || demoLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {(loading || demoLoading) && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {loading || demoLoading
                ? 'Creating account...'
                : isConfigured
                  ? 'Create Account'
                  : 'Create Demo Account'}
            </button>
          </form>
        </div>
      )}
    </AuthShell>
  );
}

import Link from 'next/link';
import { Code2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { ThemeToggle } from '@/components/theme/ThemeToggle';

interface AuthShellProps {
  title: string;
  subtitle: string;
  isConfigured: boolean;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthShell({ title, subtitle, isConfigured, children, footer }: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#F8FAFC] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
              <Code2 className="h-5 w-5" />
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900">
              CodeVerse
            </span>
          </Link>
          <ThemeToggle showLabel />
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-7 shadow-xs">
          <div className="mb-6">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">{title}</h1>
            <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
          </div>

          {!isConfigured && (
            <div className="mb-5 rounded-xl border border-blue-200 bg-blue-50/80 p-3 text-xs text-blue-900">
              <p className="font-semibold">Demo Mode Active (No API Keys Required)</p>
              <p className="mt-1 leading-relaxed text-blue-800">
                Test Student and Admin flows immediately without keys. To enable live accounts and
                Google OAuth, add <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
                <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{' '}
                <code className="font-mono">.env.local</code>.
              </p>
            </div>
          )}

          {children}
        </div>

        <div className="mt-5 text-center text-xs text-slate-500">{footer}</div>
      </div>
    </div>
  );
}

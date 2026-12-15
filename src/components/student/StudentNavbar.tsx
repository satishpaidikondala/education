'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Briefcase,
  Calculator,
  ChevronDown,
  Code2,
  Database,
  Flame,
  FolderGit2,
  LayoutDashboard,
  Lock,
  LogOut,
  Mic,
  Rocket,
  Target,
  UserCheck,
} from 'lucide-react';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/client';
import { ThemeToggle } from '@/components/theme/ThemeToggle';

interface StudentNavbarProps {
  fullName: string;
  email: string;
  dailyStreak: number;
  solvedToday: number;
  dailyTarget: number;
  jobBoardUnlocked: boolean;
  children: React.ReactNode;
}

export function StudentNavbar({
  fullName,
  email,
  dailyStreak,
  solvedToday,
  dailyTarget,
  jobBoardUnlocked,
  children,
}: StudentNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      if (getSupabaseEnv().isConfigured) {
        const supabase = createClient();
        await supabase.auth.signOut();
      } else {
        await fetch('/api/auth/demo', { method: 'DELETE' });
      }
    } finally {
      setMenuOpen(false);
      router.push('/login');
      router.refresh();
    }
  };

  const initials =
    fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() ?? '')
      .join('') || 'ST';

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, locked: false },
    { href: '/tracks/dsa', label: 'Track 01: DSA', icon: Code2, locked: false },
    { href: '/tracks/aptitude', label: 'Track 02: Aptitude', icon: Calculator, locked: false },
    { href: '/tracks/communication', label: 'Track 03: English', icon: Mic, locked: false },
    { href: '/tracks/core-cs', label: 'Track 04: Core CS', icon: Database, locked: false },
    { href: '/tracks/fullstack-ai', label: 'Track 05: Role Labs', icon: Rocket, locked: false },
    { href: '/projects', label: 'Capstones', icon: FolderGit2, locked: false },
    { href: '/career', label: 'Career & Jobs', icon: Briefcase, locked: !jobBoardUnlocked },
  ] as const;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <header className="sticky top-0 z-30 h-[52px] border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-full max-w-[1560px] items-center justify-between gap-4 px-5">
          {/* Left: Wordmark + 4 primary nav links */}
          <div className="flex items-center gap-5 overflow-x-auto">
            <Link href="/dashboard" prefetch={false} className="flex shrink-0 items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
                <Code2 className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold tracking-tight text-slate-900">
                PlacementPrep
              </span>
            </Link>

            <nav className="flex items-center gap-1" aria-label="Student primary navigation">
              {navItems.map(({ href, label, icon: Icon, locked }) => {
                const active = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link
                    key={href}
                    href={href}
                    prefetch={false}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                    {locked && (
                      <Lock
                        className="h-3 w-3 text-slate-400"
                        aria-label="Locked until 75% mastery"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right: Theme toggle, Streak pill, Daily Target pill, Avatar dropdown */}
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />

            <span
              title="Daily consistency streak"
              className="hidden items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 tabular-nums sm:inline-flex"
            >
              <Flame className="h-3 w-3 text-amber-500" />
              {dailyStreak}d
            </span>

            <span
              title="Daily problem target progress"
              className="hidden items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 tabular-nums md:inline-flex"
            >
              <Target className="h-3 w-3 text-blue-600" />
              {solvedToday}/{dailyTarget} Today
            </span>

            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600 text-[10px] font-bold text-white">
                  {initials}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-1.5 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="truncate text-xs font-bold text-slate-900">{fullName}</p>
                    <p className="truncate text-[11px] text-slate-500">{email}</p>
                  </div>

                  <Link
                    href="/profile"
                    prefetch={false}
                    onClick={() => setMenuOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    <UserCheck className="h-3.5 w-3.5 text-blue-600" />
                    Profile &amp; Preferences
                  </Link>

                  <button
                    type="button"
                    disabled={signingOut}
                    onClick={() => void handleSignOut()}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    {signingOut ? 'Signing out...' : 'Sign out'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {children}
    </div>
  );
}

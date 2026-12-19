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
  Layers,
  Lock,
  LogOut,
  Menu,
  Mic,
  Rocket,
  Target,
  UserCheck,
  X,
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

const TRACK_ITEMS = [
  {
    href: '/tracks/dsa',
    label: 'DSA & Patterns',
    subtitle: '240 problems • Hybrid Judge0 Studio',
    icon: Code2,
  },
  {
    href: '/tracks/aptitude',
    label: 'Aptitude & Reasoning',
    subtitle: '120 drills • TCS, Infosys & Accenture',
    icon: Calculator,
  },
  {
    href: '/tracks/communication',
    label: 'English & Communication',
    subtitle: 'Speaking labs • CEFR/GSE & drills',
    icon: Mic,
  },
  {
    href: '/tracks/core-cs',
    label: 'Core CS & SQL',
    subtitle: '6 pillars • SQL, Git DAG & OOP labs',
    icon: Database,
  },
  {
    href: '/tracks/fullstack-ai',
    label: 'Role Specializations',
    subtitle: '5 role paths • Architecture & audits',
    icon: Rocket,
  },
] as const;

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
  const [tracksOpen, setTracksOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const tracksRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (menuRef.current && !menuRef.current.contains(target)) {
        setMenuOpen(false);
      }
      if (tracksRef.current && !tracksRef.current.contains(target)) {
        setTracksOpen(false);
      }
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setTracksOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    window.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('keydown', onEscape);
    };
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
      setMobileOpen(false);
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

  const onTrackRoute = pathname.startsWith('/tracks/');

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 dark:bg-[#090D16] dark:text-slate-100">
      <header className="sticky top-0 z-30 h-[54px] border-b border-slate-200/80 bg-white/95 backdrop-blur-xs dark:border-white/10 dark:bg-[#0F1624]/95">
        <div className="mx-auto flex h-full max-w-[1560px] items-center justify-between gap-4 px-4 sm:px-5">
          {/* Left: Brand + Grouped Desktop Navigation */}
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              prefetch={false}
              className="flex shrink-0 items-center gap-2"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white dark:bg-indigo-500">
                <Code2 className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                CodeVerse
              </span>
            </Link>

            <nav
              className="hidden items-center gap-1 lg:flex"
              aria-label="Student primary navigation"
            >
              <Link
                href="/dashboard"
                prefetch={false}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  pathname === '/dashboard'
                    ? 'bg-blue-50 text-blue-700 dark:bg-indigo-500/15 dark:text-indigo-200'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Dashboard
              </Link>

              {/* Grouped Learning Tracks Popover */}
              <div ref={tracksRef} className="relative">
                <button
                  type="button"
                  aria-expanded={tracksOpen}
                  onClick={() => setTracksOpen((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    onTrackRoute
                      ? 'bg-blue-50 text-blue-700 dark:bg-indigo-500/15 dark:text-indigo-200'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Curriculum</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${tracksOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {tracksOpen && (
                  <div className="absolute left-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-white/10 dark:bg-[#0F1624]">
                    {TRACK_ITEMS.map(({ href, label, subtitle, icon: Icon }) => {
                      const active = pathname === href || pathname.startsWith(`${href}/`);
                      return (
                        <Link
                          key={href}
                          href={href}
                          prefetch={false}
                          onClick={() => setTracksOpen(false)}
                          className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition ${
                            active
                              ? 'bg-blue-50 text-blue-800 dark:bg-indigo-500/15 dark:text-indigo-200'
                              : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/5'
                          }`}
                        >
                          <Icon className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-indigo-400" />
                          <div className="min-w-0">
                            <p className="text-xs font-bold">{label}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {subtitle}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              <Link
                href="/projects"
                prefetch={false}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  pathname.startsWith('/projects')
                    ? 'bg-blue-50 text-blue-700 dark:bg-indigo-500/15 dark:text-indigo-200'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
                }`}
              >
                <FolderGit2 className="h-3.5 w-3.5" />
                Capstones
              </Link>

              <Link
                href="/career"
                prefetch={false}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  pathname.startsWith('/career')
                    ? 'bg-blue-50 text-blue-700 dark:bg-indigo-500/15 dark:text-indigo-200'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
                }`}
              >
                <Briefcase className="h-3.5 w-3.5" />
                Career &amp; Jobs
                {!jobBoardUnlocked && (
                  <Lock
                    className="h-3 w-3 text-slate-400"
                    aria-label="Job links unlock at 75% DSA mastery"
                  />
                )}
              </Link>
            </nav>
          </div>

          {/* Right: Theme toggle, Streak, Daily Target, Avatar Dropdown, Mobile Hamburger */}
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />

            <span
              title="Daily consistency streak"
              className="hidden items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 tabular-nums sm:inline-flex dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-300"
            >
              <Flame className="h-3 w-3 text-amber-500" />
              {dailyStreak}d
            </span>

            <span
              title="Daily problem target progress"
              className="hidden items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 tabular-nums md:inline-flex dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
            >
              <Target className="h-3 w-3 text-blue-600 dark:text-indigo-400" />
              {solvedToday}/{dailyTarget} Today
            </span>

            <div ref={menuRef} className="relative">
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-label="Account menu"
                onClick={() => setMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600 text-[10px] font-bold text-white dark:bg-indigo-500">
                  {initials}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-1.5 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-white/10 dark:bg-[#0F1624]">
                  <div className="border-b border-slate-100 px-3 py-2 dark:border-white/10">
                    <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                      {fullName}
                    </p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {email}
                    </p>
                  </div>

                  <Link
                    href="/profile"
                    prefetch={false}
                    onClick={() => setMenuOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/5"
                  >
                    <UserCheck className="h-3.5 w-3.5 text-blue-600 dark:text-indigo-400" />
                    Profile &amp; Preferences
                  </Link>

                  <button
                    type="button"
                    disabled={signingOut}
                    onClick={() => void handleSignOut()}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    {signingOut ? 'Signing out...' : 'Sign out'}
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              aria-expanded={mobileOpen}
              aria-label="Toggle mobile navigation"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Drawer (< lg) */}
        {mobileOpen && (
          <div className="border-b border-slate-200 bg-white px-4 py-3 shadow-lg lg:hidden dark:border-white/10 dark:bg-[#0F1624]">
            <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-amber-800 dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-300">
                <Flame className="h-3 w-3 text-amber-500" />
                {dailyStreak}d streak
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
                <Target className="h-3 w-3 text-blue-600 dark:text-indigo-400" />
                {solvedToday}/{dailyTarget} Today
              </span>
            </div>

            <nav className="grid gap-1" aria-label="Mobile student navigation">
              <Link
                href="/dashboard"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/5"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-blue-600 dark:text-indigo-400" />
                Dashboard
              </Link>
              {TRACK_ITEMS.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  prefetch={false}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/5"
                >
                  <Icon className="h-3.5 w-3.5 text-blue-600 dark:text-indigo-400" />
                  {label}
                </Link>
              ))}
              <Link
                href="/projects"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/5"
              >
                <FolderGit2 className="h-3.5 w-3.5 text-blue-600 dark:text-indigo-400" />
                Capstones
              </Link>
              <Link
                href="/career"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/5"
              >
                <Briefcase className="h-3.5 w-3.5 text-blue-600 dark:text-indigo-400" />
                Career &amp; Jobs
              </Link>
            </nav>
          </div>
        )}
      </header>

      {children}
    </div>
  );
}

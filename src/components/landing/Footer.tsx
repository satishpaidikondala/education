import Link from 'next/link';
import { ArrowRight, Sparkles, Terminal } from 'lucide-react';

export function Footer() {
  return (
    <footer className="relative overflow-hidden pt-20 pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Bottom Conversion Banner */}
        <div className="relative overflow-hidden rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-emerald-50 p-8 shadow-xl shadow-slate-200/70 sm:p-12 dark:border-indigo-400/25 dark:from-indigo-600/20 dark:via-[#10182A] dark:to-emerald-500/15 dark:shadow-2xl dark:shadow-black/40">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-indigo-400/15 blur-3xl dark:bg-indigo-500/20"
          />

          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Instant Demo Mode Available • Zero Setup Friction</span>
              </div>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                Ready to benchmark your placement readiness?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                Jump straight into the workspace via Demo Student mode or sign in with your account
                to run your baseline diagnostic, solve in the Judge0 arena, and audit your GitHub
                capstone today.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:-translate-y-0.5 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                <span>Launch Demo &amp; Start Diagnostic</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#roadmap"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-slate-900 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
              >
                Explore 12 Weeks
              </a>
            </div>
          </div>
        </div>

        {/* Clean Footer Links & Copyright */}
        <div className="mt-14 flex flex-col justify-between gap-6 border-t border-slate-200 pt-8 sm:flex-row sm:items-center dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-600 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-400">
              <Terminal className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-bold text-slate-900 dark:text-white">CodeVerse</span>
              <span className="ml-2 text-xs text-slate-500">
                12-Week Campus &amp; Off-Campus Placement Engine
              </span>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600 dark:text-slate-400">
            <a href="#roadmap" className="transition hover:text-slate-900 dark:hover:text-white">
              Roadmap
            </a>
            <a
              href="#platform-features"
              className="transition hover:text-slate-900 dark:hover:text-white"
            >
              Platform Features
            </a>
            <a
              href="#success-stories"
              className="transition hover:text-slate-900 dark:hover:text-white"
            >
              Success Stories
            </a>
            <Link href="/login" className="transition hover:text-slate-900 dark:hover:text-white">
              Log In
            </Link>
            <Link href="/signup" className="transition hover:text-slate-900 dark:hover:text-white">
              Sign Up
            </Link>
          </nav>

          <p className="text-xs text-slate-500">
            &copy; 2026 CodeVerse. Built for final-year degree students.
          </p>
        </div>
      </div>
    </footer>
  );
}

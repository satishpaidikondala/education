import Link from 'next/link';
import { ArrowRight, Briefcase, CheckCircle2, Code2, FolderGit2, ShieldCheck, Terminal } from 'lucide-react';
import { CURRICULUM_WEEKS } from '@/modules/dsa/data/curriculum';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Code2 className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-slate-900">
                DSA &amp; Placement Prep
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
            >
              Get Started
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-12">
        <section className="rounded-3xl border border-slate-200/90 bg-white p-8 shadow-2xs sm:p-12">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold text-blue-700">
              Track 01 + Capstones + Placement Toolkit
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Structured 12-Week DSA Mastery &amp; Self-Serve Placement Workspace
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Build pattern intuition across 180 curated algorithmic problems, execute C++, Java, and
              Python solutions in an isolated code arena, self-verify production capstones, and
              unlock curated placement openings at 75% mastery.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
              >
                Start Free Onboarding
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Continue Learning
              </Link>
            </div>
          </div>

          <div className="mt-10 grid gap-4 border-t border-slate-100 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
              <Terminal className="h-4 w-4 text-blue-600" />
              <h2 className="mt-2.5 text-xs font-bold text-slate-900">180 Pattern Problems</h2>
              <p className="mt-1 text-xs text-slate-500">
                12 structured weeks with progressive hints, dry-run visualizers, and multi-language
                testing.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <h2 className="mt-2.5 text-xs font-bold text-slate-900">Baseline Diagnostic</h2>
              <p className="mt-1 text-xs text-slate-500">
                3-step onboarding calibrates your target role, daily goal, and starting baseline.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
              <FolderGit2 className="h-4 w-4 text-indigo-600" />
              <h2 className="mt-2.5 text-xs font-bold text-slate-900">Verified Capstones</h2>
              <p className="mt-1 text-xs text-slate-500">
                Automated GitHub repository &amp; live deployment health checks for portfolio readiness.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
              <Briefcase className="h-4 w-4 text-amber-600" />
              <h2 className="mt-2.5 text-xs font-bold text-slate-900">Career &amp; Job Board</h2>
              <p className="mt-1 text-xs text-slate-500">
                ATS resume kits, timed placement mocks, and milestone-gated fresher referrals.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900">
                Track 01: 12-Week DSA Syllabus Preview
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Every topic maps input constraints directly to reusable interview patterns.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600">
              <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
              12 Topics • 180 Problems
            </span>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {CURRICULUM_WEEKS.map((week) => (
              <div
                key={week.week_number}
                className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                    Week {String(week.week_number).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] text-slate-400">{week.estimated_hours}</span>
                </div>
                <h3 className="mt-2.5 text-sm font-bold text-slate-900">{week.theme}</h3>
                <ul className="mt-2 space-y-1 text-xs text-slate-600">
                  {week.core_patterns.map((pattern) => (
                    <li key={pattern} className="flex items-start gap-1.5">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-blue-500" />
                      <span>{pattern}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

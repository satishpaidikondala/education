import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Cpu,
  Play,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';

const QUICK_PROOFS = [
  '180+ Curated DSA Problems',
  '5-Check GitHub Capstone Audit',
  '75-Min Locked Placement Mocks',
] as const;

const SAMPLE_RUNS = [
  { label: 'Sample Case #1', input: 'piles = [3,6,7,11], h = 8 -> 4', time: '4 ms' },
  { label: 'Sample Case #2', input: 'piles = [30,11,23,4,20], h = 5 -> 30', time: '5 ms' },
  { label: 'Hidden Stress Test', input: 'N = 10^4 balanced bounds -> Verified', time: '14 ms' },
] as const;

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 pt-14 pb-20 sm:pt-20 sm:pb-24 dark:border-white/10">
      {/* Subtle architectural background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 flex justify-center overflow-hidden"
      >
        <div className="h-[34rem] w-[68rem] rounded-full bg-gradient-to-tr from-indigo-500/10 via-sky-400/10 to-emerald-500/10 blur-3xl dark:from-indigo-600/20 dark:via-indigo-500/10 dark:to-emerald-500/15" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left Value Proposition */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 dark:border-indigo-400/25 dark:bg-indigo-500/10 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Built for Final-Year Engineering &amp; Degree Students</span>
          </div>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08] dark:text-white">
            From Final-Year Student to{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-600 bg-clip-text text-transparent dark:from-indigo-400 dark:via-sky-300 dark:to-emerald-400">
              Placement-Ready Engineer
            </span>{' '}
            in 12 Weeks.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            Stop juggling disconnected sheets and tutorial repos. Master{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              180+ curated DSA problems
            </span>
            , pass{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              automated GitHub capstone audits
            </span>
            , clear{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              75-minute locked placement mocks
            </span>
            , and unlock{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              gated hiring access
            </span>
            .
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:-translate-y-0.5 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              <span>Start Free Diagnostic</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <a
              href="#roadmap"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:shadow-none dark:hover:border-white/25 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <span>Explore 12-Week Roadmap</span>
              <ChevronDown className="h-4 w-4 text-slate-400" />
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-slate-200/80 pt-6 dark:border-white/10">
            {QUICK_PROOFS.map((proof) => (
              <div
                key={proof}
                className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{proof}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Code Editor + Judge0 Live Execution Mockup */}
        <div className="lg:col-span-6">
          <div className="relative rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl shadow-slate-200/70 backdrop-blur-md sm:p-5 dark:border-white/10 dark:bg-[#0F1624]/95 dark:shadow-2xl dark:shadow-black/60">
            {/* Top Editor Window Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3.5 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <div className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 font-mono text-[11px] text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                  <Terminal className="h-3 w-3 text-indigo-600 dark:text-indigo-400" />
                  <span>w4-koko-bananas.py</span>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Accepted • 14ms</span>
              </div>
            </div>

            {/* Code Editor Body */}
            <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-[#090D16] p-4 font-mono text-xs leading-6 dark:border-white/10">
              <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-2 text-[11px] text-slate-400">
                <span>Pattern: Binary Search on Answer</span>
                <span className="inline-flex items-center gap-1 text-indigo-300">
                  <Play className="h-3 w-3 fill-indigo-400/30 text-indigo-400" />
                  Judge0 Sandbox
                </span>
              </div>

              <div className="space-y-0.5 text-slate-200">
                <p>
                  <span className="text-indigo-400">def</span>{' '}
                  <span className="text-sky-300">minEatingSpeed</span>(piles, h):
                </p>
                <p className="pl-4">
                  lo, hi = <span className="text-amber-300">1</span>, max(piles)
                </p>
                <p className="pl-4">
                  <span className="text-indigo-400">while</span> lo {'<'} hi:
                </p>
                <p className="pl-8">
                  mid = (lo + hi) // <span className="text-amber-300">2</span>
                </p>
                <p className="pl-8">
                  hours = sum((p + mid - <span className="text-amber-300">1</span>) // mid{' '}
                  <span className="text-indigo-400">for</span> p{' '}
                  <span className="text-indigo-400">in</span> piles)
                </p>
                <p className="pl-8">
                  <span className="text-indigo-400">if</span> hours {'<='} h: hi = mid
                </p>
                <p className="pl-8">
                  <span className="text-indigo-400">else</span>: lo = mid +{' '}
                  <span className="text-amber-300">1</span>
                </p>
                <p className="pl-4">
                  <span className="text-indigo-400">return</span> lo
                </p>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-[11px]">
                <span className="text-emerald-300">Sample &amp; Hidden Cases: 3/3 Passed</span>
                <span className="text-slate-400">O(N log M) Time • 14.2 MB</span>
              </div>
            </div>

            {/* Judge0 Test Suite & Readiness Benchmark Console */}
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                    <Cpu className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      Batch Test Runner &amp; Complexity Audit
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Isolated execution across C++, Java, Python &amp; JS
                    </p>
                  </div>
                </div>
                <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1 font-mono text-[11px] font-semibold text-indigo-700 dark:border-indigo-400/25 dark:bg-indigo-500/10 dark:text-indigo-300">
                  Week 04 • Core Mastery
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {SAMPLE_RUNS.map((run) => (
                  <div
                    key={run.label}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/90 bg-white px-3 py-2 text-[11px] dark:border-white/10 dark:bg-[#090D16]/75"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span className="font-semibold text-slate-800 dark:text-slate-100">
                        {run.label}
                      </span>
                      <span className="hidden font-mono text-slate-500 sm:inline dark:text-slate-400">
                        {run.input}
                      </span>
                    </div>
                    <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                      PASS • {run.time}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2.5 text-[11px] dark:border-white/10">
                <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  Ready threshold: 75% Mastery Unlocks Hiring Feed
                </span>
                <span className="font-mono font-medium text-indigo-700 dark:text-indigo-300">
                  240 Structured Problems
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

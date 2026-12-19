'use client';

import { useState, type KeyboardEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  FileText,
  FolderGit2,
  Globe,
  Lock,
  ShieldCheck,
  Terminal,
  Timer,
  Unlock,
} from 'lucide-react';

interface RoadmapSlide {
  id: string;
  phase: string;
  weeks: string;
  title: string;
  subtitle: string;
  deliverables: readonly string[];
  badge: string;
}

const SLIDES: readonly RoadmapSlide[] = [
  {
    id: 'phase-1',
    phase: 'Phase 01',
    weeks: 'Weeks 1–6',
    title: 'Baseline & 12-Week DSA Mastery',
    subtitle:
      'Calibrate your weekly target by role and pace, then build pattern mastery inside a Hybrid Problem Studio with live multi-language Judge0 grading.',
    deliverables: [
      'Guided study plan tuned to target role & weekly commitment',
      '240 structured DSA problems (120 Core & 120 Stretch across 12 weeks)',
      'Hybrid Problem Studio (Pattern Triggers, 3 Hints, Judge0 Arena & LeetCode Sync)',
      'Daily Asia/Kolkata (IST) streak tracking & spaced-repetition queue',
    ],
    badge: 'Foundation & Algorithms',
  },
  {
    id: 'phase-2',
    phase: 'Phase 02',
    weeks: 'Weeks 7–9',
    title: 'Role-Aligned Capstones & Code Audits',
    subtitle:
      'Graduate past copy-paste clones. Ship production full-stack or backend capstones verified by our 5-Check Automated GitHub & Live-URL Auditor.',
    deliverables: [
      'Role-aligned capstone specs for SDE, Backend, and Full-Stack tracks',
      'Automated 5-Check GitHub repo depth, commit history & secret hygiene',
      'Architecture README word-count & documented API endpoint checks',
      'Live deployment HTTP 200 verification before marking portfolio ready',
    ],
    badge: 'Portfolio Verification',
  },
  {
    id: 'phase-3',
    phase: 'Phase 03',
    weeks: 'Weeks 10–11',
    title: 'Placement Simulation & ATS Readiness',
    subtitle:
      'Train under genuine campus test pressure before placement week arrives with ATS resume kits, locked 75-minute mock exams, and STAR behavioral drills.',
    deliverables: [
      'ATS Resume Kit with role keyword scoring & impact bullet templates',
      '75-minute locked placement mock assessments under exam conditions',
      'Core CS (OS, DBMS, CN, SQL) & aptitude speed-accuracy calibration',
      'Structured STAR HR interview bank with technical round follow-ups',
    ],
    badge: 'Exam & Interview Prep',
  },
  {
    id: 'phase-4',
    phase: 'Phase 04',
    weeks: 'Week 12+',
    title: 'Gated Job Board & Placement Offers',
    subtitle:
      'Once your verified readiness milestones cross 75%, unlock curated off-campus hiring drives, startup referrals, and direct application tracking.',
    deliverables: [
      'Automated eligibility gate unlocking at 75% solved & verified capstone',
      'Curated fresher SDE-1 & Backend Engineer referral openings',
      'Transparent offer readiness tracker per company drive requirement',
      'Pre-interview weak-topic radar for final 48-hour revision sprints',
    ],
    badge: 'Hiring & Referrals',
  },
];

function SlidePreview({ slideIndex }: { slideIndex: number }) {
  if (slideIndex === 0) {
    return (
      <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-[#090D16]">
        <div>
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/10">
            <div className="flex items-center gap-2">
              <Code2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <span className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
                Hybrid Problem Studio
              </span>
            </div>
            <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              Judge0 • C++ / Java / Py / JS
            </span>
          </div>

          <div className="mt-3.5 grid grid-cols-4 gap-1.5 rounded-lg border border-slate-200 bg-white p-1 text-center text-[11px] font-semibold dark:border-white/10 dark:bg-white/[0.03]">
            <span className="rounded-md bg-indigo-600 px-2 py-1 text-white dark:bg-indigo-500">
              Pattern
            </span>
            <span className="rounded-md px-2 py-1 text-slate-500 dark:text-slate-400">Visualizer</span>
            <span className="rounded-md px-2 py-1 text-slate-500 dark:text-slate-400">Code &amp; Test</span>
            <span className="rounded-md px-2 py-1 text-slate-500 dark:text-slate-400">LeetCode</span>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-white/10 dark:bg-[#0F1624]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900 dark:text-white">
                DSA-BS-03 • Search Rotated Array
              </span>
              <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                Medium
              </span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
              Pattern Trigger: At each mid split, one half [lo..mid] or [mid..hi] stays sorted in
              O(log N).
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-400/20 dark:bg-emerald-500/10">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <span className="inline-flex items-center gap-1.5">
              <Terminal className="h-3.5 w-3.5" />
              Sample + Hidden Suite Passed
            </span>
            <span className="font-mono">14 ms</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
            <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 dark:from-indigo-400 dark:to-emerald-400" />
          </div>
        </div>
      </div>
    );
  }

  if (slideIndex === 1) {
    const auditChecks = [
      { label: 'Public GitHub repo accessible & cleanly structured', status: 'Passed' },
      { label: 'Commit history >= 8 genuine incremental commits', status: '19 commits' },
      { label: 'Secret scan: zero leaked .env or API credentials', status: 'Clean' },
      { label: 'Architecture README >= 250 words & setup guide', status: '412 words' },
      { label: 'Live deployment health probe returns HTTP 200', status: '200 OK' },
    ];

    return (
      <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-[#090D16]">
        <div>
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/10">
            <div className="flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
                5-Check Capstone Auditor
              </span>
            </div>
            <span className="rounded-md bg-indigo-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
              Verified Repo
            </span>
          </div>

          <div className="mt-3.5 space-y-2">
            {auditChecks.map((check) => (
              <div
                key={check.label}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-[#0F1624]"
              >
                <span className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{check.label}</span>
                </span>
                <span className="shrink-0 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                  {check.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[11px] dark:border-white/10 dark:bg-white/[0.03]">
          <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <Globe className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            fintech-ledger.vercel.app
          </span>
          <span className="font-semibold text-emerald-700 dark:text-emerald-300">
            Portfolio Gate Cleared
          </span>
        </div>
      </div>
    );
  }

  if (slideIndex === 2) {
    return (
      <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-[#090D16]">
        <div>
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/10">
            <div className="flex items-center gap-2">
              <Timer className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
                75-Min Locked Placement Mock
              </span>
            </div>
            <span className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300">
              52:40 LEFT
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-[#0F1624]">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Exam Lockdown</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                <Lock className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                Proctored Single-Attempt
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-[#0F1624]">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">ATS Resume Score</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <FileText className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                94 / 100 Keyword Match
              </p>
            </div>
          </div>

          <div className="mt-3.5 space-y-2 rounded-xl border border-slate-200 bg-white p-3.5 text-xs dark:border-white/10 dark:bg-[#0F1624]">
            <div className="flex items-center justify-between">
              <span className="text-slate-700 dark:text-slate-300">
                Section A • Timed DSA (2 Problems)
              </span>
              <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                100%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-700 dark:text-slate-300">
                Section B • Quant, SQL &amp; OS
              </span>
              <span className="font-mono font-semibold text-indigo-700 dark:text-indigo-300">
                18 / 20
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-700 dark:text-slate-300">
                Section C • STAR HR Readiness
              </span>
              <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                9.2 / 10
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2.5 text-[11px] text-indigo-700 dark:border-indigo-400/20 dark:bg-indigo-500/10 dark:text-indigo-200">
          <span className="inline-flex items-center gap-1.5">
            <ClipboardCheck className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-300" />
            Real-Company Cutoff Benchmark
          </span>
          <span className="font-semibold text-slate-900 dark:text-white">Top 8% Percentile</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-[#090D16]">
      <div>
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/10">
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
              Gated Campus &amp; Off-Campus Feed
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <Unlock className="h-3 w-3" />
            75% Gate Unlocked
          </span>
        </div>

        <div className="mt-3.5 space-y-2.5">
          {[
            {
              company: 'Razorpay',
              role: 'SDE-1 • Payments Core',
              tag: 'Referral Open • 14-18 LPA',
            },
            {
              company: 'Juspay',
              role: 'Backend Engineer • Distributed Systems',
              tag: 'Capstone Match • 16-22 LPA',
            },
            {
              company: 'Deloitte India',
              role: 'Associate Software Engineer',
              tag: 'Campus Fast-Track • Active',
            },
          ].map((drive) => (
            <div
              key={drive.company}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-[#0F1624]"
            >
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">{drive.company}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{drive.role}</p>
              </div>
              <span className="shrink-0 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-300">
                {drive.tag}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[11px] dark:border-emerald-400/25 dark:bg-emerald-500/10">
        <span className="inline-flex items-center gap-1.5 text-emerald-800 dark:text-emerald-200">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          Eligibility Verified: 192/240 DSA • 2 Capstones
        </span>
        <span className="font-semibold text-slate-900 dark:text-white">Apply Ready</span>
      </div>
    </div>
  );
}

export function RoadmapCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSlide = SLIDES[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % SLIDES.length);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlePrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNext();
    }
  };

  return (
    <section
      id="roadmap"
      onKeyDown={handleKeyDown}
      tabIndex={-1}
      aria-label="12-Week Placement Training Roadmap"
      className="border-b border-slate-200/80 py-20 focus:outline-none sm:py-24 dark:border-white/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              4-Phase Execution System
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              Interactive 12-Week Placement Roadmap
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
              Click any phase or use the left/right arrow keys to inspect each milestone from Day 1
              setup through verified job offers.
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-auto">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous roadmap phase"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-white/25 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next roadmap phase"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-white/25 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Interactive Phase Tabs */}
        <div
          role="tablist"
          aria-label="Roadmap phases"
          className="mt-8 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {SLIDES.map((slide, index) => {
            const isSelected = index === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`tabpanel-${slide.id}`}
                onClick={() => setActiveIndex(index)}
                className={`group rounded-xl border p-4 text-left transition ${
                  isSelected
                    ? 'border-indigo-500/60 bg-indigo-50 shadow-md shadow-indigo-100 dark:border-indigo-400/50 dark:bg-indigo-500/15 dark:shadow-lg dark:shadow-indigo-950/40'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-white/20 dark:hover:bg-white/[0.05]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span
                    className={
                      isSelected
                        ? 'text-indigo-700 dark:text-indigo-300'
                        : 'text-slate-500 dark:text-slate-400'
                    }
                  >
                    {slide.phase}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                      isSelected
                        ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-400/20 dark:text-indigo-200'
                        : 'bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-400'
                    }`}
                  >
                    {slide.weeks}
                  </span>
                </div>
                <p
                  className={`mt-1.5 text-sm font-bold ${
                    isSelected
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-700 group-hover:text-slate-900 dark:text-slate-300 dark:group-hover:text-white'
                  }`}
                >
                  {slide.title}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Slide Split Content Card */}
        <div
          id={`tabpanel-${activeSlide.id}`}
          role="tabpanel"
          className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 transition-all duration-300 sm:p-8 lg:p-10 dark:border-white/10 dark:bg-[#0F1624]/90 dark:shadow-2xl dark:shadow-black/40"
        >
          <div className="grid items-stretch gap-8 lg:grid-cols-12">
            {/* Left Details & Deliverables Checklist */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 font-mono text-xs font-semibold text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                    {activeSlide.weeks}
                  </span>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-300">
                    {activeSlide.badge}
                  </span>
                </div>

                <h3 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                  {activeSlide.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                  {activeSlide.subtitle}
                </p>

                <div className="mt-6">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Phase Deliverables
                  </p>
                  <ul className="mt-3.5 space-y-3">
                    {activeSlide.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
                <span>
                  Step {activeIndex + 1} of {SLIDES.length}
                </span>
                <div className="flex items-center gap-1.5">
                  {SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Go to ${s.phase}: ${s.title}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === activeIndex
                          ? 'w-7 bg-indigo-600 dark:bg-indigo-400'
                          : 'w-2 bg-slate-300 hover:bg-slate-400 dark:bg-white/15 dark:hover:bg-white/30'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Right Module Preview Card */}
            <div className="lg:col-span-6">
              <SlidePreview slideIndex={activeIndex} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import {
  Briefcase,
  CheckCircle2,
  Code2,
  Flame,
  FolderGit2,
  Layers,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { CURRICULUM_WEEKS } from '@/modules/dsa/data/curriculum';

const PLATFORM_PILLARS = [
  {
    icon: Terminal,
    accent:
      'text-indigo-600 bg-indigo-50 border-indigo-200 dark:text-indigo-400 dark:bg-indigo-500/15 dark:border-indigo-400/25',
    title: '4-Tab Problem Studio + Judge0',
    description:
      'Study the pattern concept, reveal 3 progressive hints without spoilers, walk through visual dry runs, and run C++, Java, Python, or JS code against sample + hidden tests.',
    highlight: 'Multi-language isolated sandbox',
  },
  {
    icon: Flame,
    accent:
      'text-emerald-600 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-500/15 dark:border-emerald-400/25',
    title: '12-Week IST Streak & Spaced Rep',
    description:
      'Every solve is timestamped in Asia/Kolkata (IST). Problems solved with hints are scheduled back cleanly until you solve them independently.',
    highlight: '240 Core & Stretch problems',
  },
  {
    icon: FolderGit2,
    accent:
      'text-sky-600 bg-sky-50 border-sky-200 dark:text-sky-400 dark:bg-sky-500/15 dark:border-sky-400/25',
    title: '5-Check GitHub Capstone Auditor',
    description:
      'Point CodeVerse at your repository and deployed URL. We audit commit depth, zero leaked .env secrets, architecture README depth, and HTTP 200 uptime.',
    highlight: 'Zero tutorial clones allowed',
  },
  {
    icon: Briefcase,
    accent:
      'text-amber-600 bg-amber-50 border-amber-200 dark:text-amber-400 dark:bg-amber-500/15 dark:border-amber-400/25',
    title: '75-Min Mocks & Gated Hiring',
    description:
      'Practice with locked 75-minute campus test timers, ATS resume templates, and STAR behavioral prep—then unlock partner referrals once you cross 75% mastery.',
    highlight: 'Real exam pressure simulation',
  },
] as const;

export function PlatformPreview() {
  return (
    <section
      id="platform-features"
      className="border-b border-slate-200/80 py-20 sm:py-24 dark:border-white/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            Inside The Workspace
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            One Operating System for Placements—No Tab Chaos
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            Every diagnostic, coding submission, GitHub capstone audit, and timed placement mock
            feeds one unified readiness score.
          </p>
        </div>

        {/* 4 Core Platform Pillars */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PLATFORM_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-md dark:border-white/10 dark:bg-[#0F1624]/80 dark:shadow-none dark:hover:border-white/20 dark:hover:bg-[#131C2E]"
              >
                <div>
                  <div
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${pillar.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                    {pillar.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-1.5 border-t border-slate-200 pt-3.5 text-[11px] font-semibold text-emerald-700 dark:border-white/10 dark:text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{pillar.highlight}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Compact 12-Week Curriculum Index Preview */}
        <div className="mt-12 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#0F1624]/60 dark:shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-white/10">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-600 dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-400">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  12-Week Pattern Syllabus (20 Problems / Week)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Every topic pairs 10 Must-Do Core questions with 10 Stretch interview drills.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              12 Topics • 240 Problems Total
            </span>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CURRICULUM_WEEKS.map((week) => (
              <div
                key={week.week_number}
                className="rounded-xl border border-slate-200 bg-slate-50/75 p-4 transition hover:border-indigo-300 dark:border-white/10 dark:bg-[#090D16]/85 dark:hover:border-indigo-400/35"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-indigo-100 px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                    <Code2 className="h-3 w-3" />
                    Week {String(week.week_number).padStart(2, '0')}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {week.problem_quota.core + week.problem_quota.stretch} Qs
                  </span>
                </div>
                <h4 className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-white">
                  {week.theme}
                </h4>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                  {week.core_patterns.join(' • ')}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

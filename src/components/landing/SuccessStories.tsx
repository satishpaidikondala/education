import { Award, CheckCircle2, Quote } from 'lucide-react';

interface StudentStory {
  name: string;
  initials: string;
  background: string;
  role: string;
  company: string;
  metrics: string;
  quote: string;
  accentBg: string;
}

const STORIES: readonly StudentStory[] = [
  {
    name: 'Ananya Sharma',
    initials: 'AS',
    background: 'Final Year CSE • Tier-3 Engineering College',
    role: 'SDE-1',
    company: 'Razorpay',
    metrics: '198/240 DSA Solved • 94% Mock Score',
    quote:
      'I kept abandoning random DSA sheets in Week 2. Watching my 12-week daily IST streak climb and grinding the 240-problem track took me from struggling on basic arrays to clearing all three technical rounds.',
    accentBg:
      'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-400/30',
  },
  {
    name: 'Rohan Kulkarni',
    initials: 'RK',
    background: 'Final Year IT • Pune University',
    role: 'Backend Engineer',
    company: 'Juspay',
    metrics: '5/5 Audit Checks • 2 Live APIs',
    quote:
      'My resume only had generic to-do clones before CodeVerse. The 5-Check GitHub Capstone Auditor rejected shallow commits and forced me to deploy a clean, well-documented Go/Node ledger service that interviewers grilled for 35 minutes.',
    accentBg:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-400/30',
  },
  {
    name: 'Meghana Reddy',
    initials: 'MR',
    background: 'Final Year ECE • Non-CS Branch',
    role: 'Associate Software Engineer',
    company: 'Deloitte',
    metrics: '92% Locked Mock • STAR HR Ready',
    quote:
      'Coming from Electronics, campus OAs used to intimidate me. The speed & pattern tracker pinned down my exact weak spots, and practicing with 75-minute locked mocks plus STAR HR scripts helped me land my first day-zero offer.',
    accentBg:
      'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-400/30',
  },
];

export function SuccessStories() {
  return (
    <section
      id="success-stories"
      className="border-b border-slate-200/80 py-20 sm:py-24 dark:border-white/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Illustrative Student Journeys (Sample Preview)
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              Built for Real Campus &amp; Off-Campus Journeys
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
              Whether you are from a Tier-3 campus or transitioning from a non-CS branch, structured
              execution beats endless tutorial watching.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 sm:self-auto dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
            <Award className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span>Campus &amp; Off-Campus Placement Outcomes</span>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {STORIES.map((story) => (
            <article
              key={story.name}
              className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-md dark:border-white/10 dark:bg-[#0F1624]/85 dark:shadow-xl dark:hover:border-white/20 dark:hover:bg-[#131C2E]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-sm font-bold ${story.accentBg}`}
                    >
                      {story.initials}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {story.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {story.background}
                      </p>
                    </div>
                  </div>
                  <Quote className="h-5 w-5 shrink-0 text-slate-200 transition group-hover:text-indigo-400/60 dark:text-white/15 dark:group-hover:text-indigo-400/40" />
                </div>

                <div className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-300">
                  <span>
                    {story.role} at {story.company}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  &ldquo;{story.quote}&rdquo;
                </p>
              </div>

              <div className="mt-6 flex items-center gap-2 border-t border-slate-200 pt-4 font-mono text-xs font-semibold text-indigo-700 dark:border-white/10 dark:text-indigo-300">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{story.metrics}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

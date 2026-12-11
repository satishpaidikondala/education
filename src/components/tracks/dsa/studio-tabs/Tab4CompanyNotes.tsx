'use client';

import { Briefcase, CheckCircle2, FileText, Sparkles } from 'lucide-react';
import type { ProblemRecord } from '@shared/types';

interface Tab4CompanyNotesProps {
  problem: ProblemRecord;
  notes: string;
  savingNotes: boolean;
  notesSavedAt: string | null;
  onChangeNotes: (val: string) => void;
}

export function Tab4CompanyNotes({
  problem,
  notes,
  savingNotes,
  notesSavedAt,
  onChangeNotes,
}: Tab4CompanyNotesProps) {
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* Indian Placement & Product Company Tags */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          <Briefcase className="h-4 w-4 text-blue-600" />
          Recruiter &amp; Company Frequency
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {problem.company_tags.map((company) => (
            <span
              key={company}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
            >
              {company}
            </span>
          ))}
        </div>
      </div>

      {/* Real Interview Follow-Up & Variations */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700">
            <Sparkles className="h-4 w-4" />
            Real Interview Follow-Up Constraint
          </div>
          <p className="mt-2 text-sm font-medium leading-relaxed text-slate-900">
            {problem.interview_followup}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Common Candidate Twists
          </h3>
          <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-700">
            {problem.interview_variations.map((v, i) => (
              <li key={i}>{v}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Auto-Saved Personal Notes Scratchpad */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
            <FileText className="h-4 w-4 text-indigo-600" />
            Personal Revision Scratchpad
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
            {savingNotes ? (
              'Saving notes...'
            ) : notesSavedAt ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Auto-saved at {notesSavedAt}
              </>
            ) : (
              'Auto-saves after 1.5s pause'
            )}
          </span>
        </div>

        <textarea
          rows={7}
          value={notes}
          onChange={(e) => onChangeNotes(e.target.value)}
          placeholder="Record your key insight, edge cases to watch out for, or why your brute-force TLE'd..."
          className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
        />
      </div>
    </div>
  );
}

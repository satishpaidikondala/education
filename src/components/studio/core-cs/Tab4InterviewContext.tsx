'use client';

import { useEffect, useState } from 'react';
import { Briefcase, Check, MessageSquare, Save } from 'lucide-react';
import type { CoreCsProblem } from '@/modules/core-cs/types';

export function Tab4InterviewContext({
  problem,
  initialNotes,
  onSaveNotes,
}: {
  problem: CoreCsProblem;
  initialNotes: string;
  onSaveNotes: (notes: string) => Promise<void>;
}) {
  const [notes, setNotes] = useState(initialNotes);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setNotes(initialNotes);
  }, [initialNotes, problem.problem_id]);

  const handleSave = async () => {
    setSaving(true);
    await onSaveNotes(notes);
    setSaving(false);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
          <Briefcase className="h-4 w-4 text-blue-600" />
          Company Frequency &amp; Interview Context
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {problem.company_tags.map((tag) => (
            <span
              key={tag}
              className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
            <MessageSquare className="h-4 w-4 text-amber-600" />
            Classic Interview Follow-Up Question
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-amber-900">
            {problem.interview_followup}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-700">
              Personal Revision Notes
            </h4>
            <p className="text-[11px] text-slate-500">
              Save query edge-case reminders, SOLID trade-offs, or Git CLI shortcuts for 3d/7d/14d reviews.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            {saved ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Saved
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                {saving ? 'Saving...' : 'Save Notes'}
              </>
            )}
          </button>
        </div>
        <textarea
          rows={5}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Write edge-case traps or interview talking points..."
          className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:bg-white"
        />
      </div>
    </div>
  );
}

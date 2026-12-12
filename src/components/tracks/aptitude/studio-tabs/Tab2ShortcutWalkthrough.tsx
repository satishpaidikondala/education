'use client';

import { useEffect, useState } from 'react';
import { BookOpen, Check, Save, Zap } from 'lucide-react';
import type { AptitudeQuestion } from '@/modules/aptitude/types';

interface Tab2ShortcutWalkthroughProps {
  question: AptitudeQuestion;
  initialNotes: string;
  onSaveNotes: (notes: string) => Promise<void>;
}

export function Tab2ShortcutWalkthrough({
  question,
  initialNotes,
  onSaveNotes,
}: Tab2ShortcutWalkthroughProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setNotes(initialNotes);
  }, [initialNotes, question.id]);

  useEffect(() => {
    if (notes === initialNotes) return;
    const handle = window.setTimeout(async () => {
      setSaving(true);
      await onSaveNotes(notes);
      setSaving(false);
      setSavedToast(true);
      window.setTimeout(() => setSavedToast(false), 1600);
    }, 1500);
    return () => window.clearTimeout(handle);
  }, [initialNotes, notes, onSaveNotes]);

  const handleManualSave = async () => {
    setSaving(true);
    await onSaveNotes(notes);
    setSaving(false);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1600);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5 p-6">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
            <BookOpen className="h-4 w-4 text-slate-500" />
            Standard Textbook Approach
          </div>
          <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700">
            {question.standard_method_md}
          </pre>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-emerald-700">
            <Zap className="h-4 w-4 text-emerald-600" />
            30-Second Placement Shortcut
          </div>
          <pre className="mt-3 whitespace-pre-wrap font-sans text-sm font-medium leading-relaxed text-slate-900">
            {question.shortcut_method_md}
          </pre>
        </div>
      </div>

      {/* Personal Shortcut & Mistake Scratchpad */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
              Personal Shortcut Notes (Auto-Saved)
            </h3>
            <p className="text-[11px] text-slate-500">
              Record mental math tricks or calculation traps you want to remember for 3d/7d/14d reviews.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleManualSave()}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            {savedToast ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Saved
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                {saving ? 'Saving...' : 'Save Note'}
              </>
            )}
          </button>
        </div>
        <textarea
          rows={4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="e.g. Convert +25% to +1/4 immediately -> consume -1/5 = -20%..."
          className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:bg-white"
        />
      </div>
    </div>
  );
}

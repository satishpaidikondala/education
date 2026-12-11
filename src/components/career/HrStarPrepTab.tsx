'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, MessageSquare } from 'lucide-react';
import { HR_STAR_PROMPTS } from '@/modules/career/catalog';
import type { HrStarDraft } from '@/modules/career/localStore';

interface HrStarPrepTabProps {
  initialDrafts: Record<string, HrStarDraft>;
}

export function HrStarPrepTab({ initialDrafts }: HrStarPrepTabProps) {
  const [drafts, setDrafts] = useState<Record<string, HrStarDraft>>(initialDrafts);
  const [selectedId, setSelectedId] = useState<string>(HR_STAR_PROMPTS[0].id);
  const [saving, setSaving] = useState(false);
  const [savedLabel, setSavedLabel] = useState<string | null>(null);
  const skipFirstRef = useRef(true);

  const activePrompt = useMemo(
    () => HR_STAR_PROMPTS.find((p) => p.id === selectedId) ?? HR_STAR_PROMPTS[0],
    [selectedId]
  );

  const activeDraft: HrStarDraft = drafts[activePrompt.id] ?? { s: '', t: '', a: '', r: '' };

  const wordCount = useMemo(() => {
    const combined = `${activeDraft.s} ${activeDraft.t} ${activeDraft.a} ${activeDraft.r}`.trim();
    if (!combined) return 0;
    return combined.split(/\s+/).length;
  }, [activeDraft]);

  useEffect(() => {
    skipFirstRef.current = true;
  }, [selectedId]);

  useEffect(() => {
    if (skipFirstRef.current) {
      skipFirstRef.current = false;
      return;
    }

    const timer = setTimeout(() => {
      setSaving(true);
      void fetch('/api/career/hr-drafts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt_id: activePrompt.id,
          s: activeDraft.s,
          t: activeDraft.t,
          a: activeDraft.a,
          r: activeDraft.r,
        }),
      })
        .then(() => {
          setSavedLabel(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        })
        .finally(() => {
          setSaving(false);
        });
    }, 1000);

    return () => clearTimeout(timer);
  }, [activePrompt.id, activeDraft.s, activeDraft.t, activeDraft.a, activeDraft.r]);

  const updateField = (key: 's' | 't' | 'a' | 'r', value: string) => {
    setDrafts((prev) => ({
      ...prev,
      [activePrompt.id]: {
        ...(prev[activePrompt.id] ?? { s: '', t: '', a: '', r: '' }),
        [key]: value,
      },
    }));
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Left 25-Prompt Selector */}
      <aside className="max-h-[620px] space-y-1 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-2xs lg:col-span-4">
        <div className="px-2 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          25 High-Frequency HR Prompts
        </div>
        {HR_STAR_PROMPTS.map((p, idx) => {
          const d = drafts[p.id];
          const hasContent = Boolean(d && (d.s || d.t || d.a || d.r));
          const active = p.id === activePrompt.id;

          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={`flex w-full items-start justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition ${
                active
                  ? 'bg-blue-50 font-semibold text-blue-700'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="line-clamp-2">
                {idx + 1}. {p.question}
              </span>
              {hasContent && <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />}
            </button>
          );
        })}
      </aside>

      {/* Right STAR Editor */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-8">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
              {activePrompt.category}
            </span>
            <h3 className="mt-1.5 text-base font-bold text-slate-900">{activePrompt.question}</h3>
          </div>

          <div className="flex items-center gap-2 text-xs tabular-nums">
            <span
              className={`rounded-md px-2.5 py-1 font-semibold ${
                wordCount >= 120 && wordCount <= 180
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {wordCount} words (Target: 120–180)
            </span>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-rose-100 bg-rose-50/40 p-3 text-xs">
            <span className="font-bold text-rose-700">Avoid Weak Framing:</span>
            <p className="mt-1 text-slate-600">{activePrompt.weakExample}</p>
          </div>
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3 text-xs">
            <span className="font-bold text-emerald-700">Strong STAR Outline:</span>
            <p className="mt-1 text-slate-700">{activePrompt.strongOutline}</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {(
            [
              { key: 's', label: 'Situation (Context)' },
              { key: 't', label: 'Task (Your Goal / Ownership)' },
              { key: 'a', label: 'Action (Technical Steps Taken)' },
              { key: 'r', label: 'Result (Measurable Outcome)' },
            ] as const
          ).map(({ key, label }) => (
            <div key={key}>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <MessageSquare className="h-3 w-3 text-blue-600" />
                {label}
              </label>
              <textarea
                rows={4}
                value={activeDraft[key]}
                onChange={(e) => updateField(key, e.target.value)}
                placeholder={`Draft the ${label.split(' ')[0]} portion...`}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
          ))}
        </div>

        <div className="text-right text-[11px] text-slate-400">
          {saving
            ? 'Auto-saving STAR draft...'
            : savedLabel
              ? `Saved at ${savedLabel}`
              : 'Auto-saves after 1s pause'}
        </div>
      </div>
    </div>
  );
}

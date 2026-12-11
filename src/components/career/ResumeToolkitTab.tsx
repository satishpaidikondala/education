'use client';

import { useState } from 'react';
import { CheckCircle2, Download, ExternalLink, FileText, Sparkles } from 'lucide-react';
import {
  CAREER_PROFILE_CHECKLIST,
  RESUME_TEMPLATES,
  XYZ_BULLET_EXAMPLES,
  type ResumeTemplateSpec,
} from '@/modules/career/catalog';

interface ResumeToolkitTabProps {
  initialChecklist: string[];
}

export function ResumeToolkitTab({ initialChecklist }: ResumeToolkitTabProps) {
  const [completed, setCompleted] = useState<string[]>(initialChecklist);
  const [saving, setSaving] = useState(false);

  const handleDownloadTex = (tpl: ResumeTemplateSpec) => {
    const blob = new Blob([tpl.texContent], { type: 'application/x-tex;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = tpl.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleToggle = async (id: string) => {
    const next = completed.includes(id)
      ? completed.filter((x) => x !== id)
      : [...completed, id];
    setCompleted(next);
    setSaving(true);
    try {
      await fetch('/api/career/checklist', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checklist_completed: next }),
      });
    } finally {
      setSaving(false);
    }
  };

  const categories = ['ATS Formatting', 'GitHub Portfolio', 'LinkedIn Optimization'] as const;

  return (
    <div className="space-y-6">
      {/* 3 ATS LaTeX Templates */}
      <div className="grid gap-4 md:grid-cols-3">
        {RESUME_TEMPLATES.map((tpl) => (
          <div
            key={tpl.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
          >
            <div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <FileText className="h-4 w-4" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-slate-900">{tpl.title}</h3>
              <p className="mt-1 text-xs text-slate-500">{tpl.targetAudience}</p>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => handleDownloadTex(tpl)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Download className="h-3.5 w-3.5" />
                Download .tex
              </button>
              <a
                href={tpl.overleafUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Overleaf
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* XYZ Impact Bullet Formula */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-amber-500" />
          <h3 className="text-sm font-bold text-slate-900">
            XYZ Impact Bullet Guide: Accomplished [X] measured by [Y] by doing [Z]
          </h3>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {XYZ_BULLET_EXAMPLES.map((ex, idx) => (
            <div
              key={idx}
              className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs"
            >
              <div>
                <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                  Weak
                </span>
                <p className="mt-1 text-slate-500 line-through">{ex.weak}</p>
              </div>
              <div>
                <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                  Quantified XYZ
                </span>
                <p className="mt-1 font-medium text-slate-800">{ex.strong}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 12-Point Readiness Checklist */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              12-Point Profile Readiness Checklist
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Verify ATS parseability, pinned GitHub capstones, and LinkedIn alignment.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 tabular-nums">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : `${completed.length} / ${CAREER_PROFILE_CHECKLIST.length} Done`}
          </span>
        </div>

        <div className="mt-4 grid gap-5 md:grid-cols-3">
          {categories.map((cat) => (
            <div key={cat} className="space-y-2.5">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {cat}
              </h4>
              {CAREER_PROFILE_CHECKLIST.filter((i) => i.category === cat).map((item) => {
                const checked = completed.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-start gap-2 rounded-xl border border-slate-100 bg-slate-50/60 p-3 text-xs text-slate-700 transition hover:border-slate-200"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => void handleToggle(item.id)}
                      className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className={checked ? 'line-through text-slate-400' : ''}>{item.label}</span>
                  </label>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

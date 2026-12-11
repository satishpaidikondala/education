'use client';

import { useState } from 'react';
import { Archive, CheckCircle2, Edit3, Plus } from 'lucide-react';
import { CapstoneBriefForm } from './CapstoneBriefForm';

export interface AdminCapstoneRow {
  id: string;
  slug?: string;
  title: string;
  target_role: string;
  difficulty: string;
  estimated_hours?: number;
  requires_live_url?: boolean;
  tech_stack?: string[];
  summary: string;
  specs_md?: string;
  requirements_md: string;
  checklist_items: string[];
  is_active: boolean;
}

export function AdminProjectsClient({ initialBriefs }: { initialBriefs: AdminCapstoneRow[] }) {
  const [briefs, setBriefs] = useState<AdminCapstoneRow[]>(initialBriefs);
  const [showForm, setShowForm] = useState(false);
  const [editingBrief, setEditingBrief] = useState<AdminCapstoneRow | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const toggleActive = async (brief: AdminCapstoneRow) => {
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/projects/${encodeURIComponent(brief.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !brief.is_active }),
      });
      const data = (await res.json()) as { error?: string; brief?: { is_active: boolean } };
      if (!res.ok) {
        throw new Error(data.error ?? 'Failed to toggle brief status.');
      }
      setBriefs((prev) =>
        prev.map((b) =>
          b.id === brief.id ? { ...b, is_active: data.brief?.is_active ?? !brief.is_active } : b
        )
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update brief.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Capstone Briefs Manager</h1>
          <p className="text-xs text-slate-500">
            Author role-aligned capstone specs, milestones, and self-audit checklists.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingBrief(null);
            setShowForm((v) => !v);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" />
          {showForm ? 'Close Form' : 'Publish Capstone Brief'}
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
          {errorMsg}
        </div>
      )}

      {showForm && (
        <CapstoneBriefForm
          initialBrief={editingBrief}
          onCancel={() => {
            setShowForm(false);
            setEditingBrief(null);
          }}
          onSaved={(saved) => {
            setBriefs((prev) => {
              const exists = prev.some((b) => b.id === saved.id);
              return exists ? prev.map((b) => (b.id === saved.id ? saved : b)) : [saved, ...prev];
            });
            setShowForm(false);
            setEditingBrief(null);
          }}
        />
      )}

      <div className="space-y-3">
        {briefs.map((brief) => (
          <div
            key={brief.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-slate-900">{brief.title}</span>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                  {brief.target_role}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold ${
                    brief.is_active
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {brief.is_active ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <Archive className="h-3 w-3" />
                  )}
                  {brief.is_active ? 'Active' : 'Archived'}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600">{brief.summary}</p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingBrief(brief);
                  setShowForm(true);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Edit3 className="h-3 w-3" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => void toggleActive(brief)}
                className="rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {brief.is_active ? 'Archive' : 'Activate'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

'use client';

import { ShieldCheck } from 'lucide-react';
import type { CapstoneChecklistItem } from '@/modules/placement/catalog';

interface EngineeringChecklistProps {
  items: CapstoneChecklistItem[];
  completedIds: string[];
  auditPassed: boolean;
  saving: boolean;
  onToggleItem: (itemId: string) => void;
}

export function EngineeringChecklist({
  items,
  completedIds,
  auditPassed,
  saving,
  onToggleItem,
}: EngineeringChecklistProps) {
  const completedCount = items.filter((item) => completedIds.includes(item.id)).length;
  const allChecked = items.length > 0 && completedCount === items.length;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Engineering Self-Audit Checklist</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Verify all engineering standards after passing the automated GitHub audit to mark this
            capstone Verified.
          </p>
        </div>

        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 tabular-nums">
          {saving ? 'Saving...' : `${completedCount} / ${items.length}`}
        </span>
      </div>

      <div className="mt-3.5 space-y-2">
        {items.map((item) => {
          const checked = completedIds.includes(item.id);
          return (
            <label
              key={item.id}
              className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs text-slate-800 transition hover:border-slate-200"
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggleItem(item.id)}
                className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className={checked ? 'line-through text-slate-400' : ''}>{item.label}</span>
            </label>
          );
        })}
      </div>

      {allChecked && auditPassed && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          Capstone Verified! Your portfolio count has been updated on your Dashboard.
        </div>
      )}
    </div>
  );
}

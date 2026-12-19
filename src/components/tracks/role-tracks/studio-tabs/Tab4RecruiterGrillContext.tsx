'use client';

import { useEffect, useState } from 'react';
import { Briefcase, Check, HelpCircle, Save } from 'lucide-react';
import type {
  RoleMilestone,
  RoleTrackDefinition,
  UserRoleMilestoneProgress,
} from '@/modules/role-tracks/types';

export function Tab4RecruiterGrillContext({
  track,
  milestone,
  progress,
  onMilestoneUpdated,
}: {
  track: RoleTrackDefinition;
  milestone: RoleMilestone;
  progress?: UserRoleMilestoneProgress;
  onMilestoneUpdated: (updated: UserRoleMilestoneProgress) => void;
}) {
  const [notes, setNotes] = useState(progress?.personal_notes ?? '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setNotes(progress?.personal_notes ?? '');
  }, [milestone.milestone_id, progress?.personal_notes]);

  const handleSaveNotes = async () => {
    setSaving(true);
    try {
      const resp = await fetch('/api/v1/role-tracks/milestone/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          milestoneId: milestone.milestone_id,
          personalNotes: notes,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.progress) {
        onMilestoneUpdated(data.progress as UserRoleMilestoneProgress);
        setSaved(true);
        window.setTimeout(() => setSaved(false), 1500);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
          <Briefcase className="h-4 w-4 text-blue-600" />
          Target Recruiters ({track.salary_band})
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {milestone.company_tags.map((tag) => (
            <span
              key={tag}
              className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Top 5 Interviewer Grill Questions */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
          <HelpCircle className="h-4 w-4 text-amber-600" />
          Top 5 Technical Grill Questions for Week {milestone.week_number}
        </div>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-xs leading-relaxed text-slate-800">
          {milestone.grill_questions.map((gq, i) => (
            <li key={i} className="font-medium">
              {gq}
            </li>
          ))}
        </ol>
      </div>

      {/* Personal Architecture Notes */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-700">
              Private Architecture Revision Notes
            </h4>
            <p className="text-[11px] text-slate-500">
              Capture your system trade-offs and responses to the 5 grill questions above.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSaveNotes()}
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
          placeholder="Document why you chose pgvector HNSW, Redis cache TTLs, or Terraform remote state..."
          className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:bg-white"
        />
      </div>
    </div>
  );
}

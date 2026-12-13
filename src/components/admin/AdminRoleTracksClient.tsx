'use client';

import { useState } from 'react';
import { CheckCircle2, Layers, Plus, Upload } from 'lucide-react';
import type { RoleMilestone, RoleTrackDefinition } from '@/modules/role-tracks/types';

export function AdminRoleTracksClient({
  tracks,
  initialMilestones,
}: {
  tracks: RoleTrackDefinition[];
  initialMilestones: RoleMilestone[];
}) {
  const [milestones, setMilestones] = useState<RoleMilestone[]>(initialMilestones);
  const [trackId, setTrackId] = useState(tracks[0]?.track_id ?? '');
  const [weekNumber, setWeekNumber] = useState(1);
  const [title, setTitle] = useState('');
  const [milestoneType, setMilestoneType] =
    useState<RoleMilestone['milestone_type']>('feature_build');
  const [pitch, setPitch] = useState('');
  const [jsonInput, setJsonInput] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    const milestoneId = `role-cms-${Date.now()}`;
    try {
      const resp = await fetch('/api/admin/curriculum/role-tracks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          milestone_id: milestoneId,
          track_id: trackId,
          week_number: weekNumber,
          title,
          milestone_type: milestoneType,
          interview_pitch: pitch,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error ?? 'Save failed');
      setStatusMsg(`Saved milestone "${title}" (${data.mode} mode).`);
      setMilestones((prev) => [
        {
          milestone_id: milestoneId,
          track_id: trackId,
          week_number: weekNumber,
          title,
          milestone_type: milestoneType,
          interview_pitch: pitch,
          architecture_mermaid: 'Client -> API -> Database',
          api_or_schema_spec: {},
          walkthrough_diff: { tutorial_clone: '', production_ready: pitch },
          acceptance_checklist: [{ id: 'c1', label: 'Verified cleanly' }],
          hints: ['', '', ''],
          grill_questions: [],
          company_tags: ['TCS Digital'],
        },
        ...prev,
      ]);
      setTitle('');
      setPitch('');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Save error');
    } finally {
      setSaving(false);
    }
  };

  const handleBulkImport = async () => {
    if (!jsonInput.trim()) return;
    setSaving(true);
    setStatusMsg(null);
    try {
      const parsed = JSON.parse(jsonInput);
      const resp = await fetch('/api/admin/curriculum/role-tracks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Array.isArray(parsed) ? { milestones: parsed } : parsed),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error ?? 'Import failed');
      setStatusMsg(`Bulk imported ${data.upserted} milestones (${data.mode} mode).`);
      setJsonInput('');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Invalid JSON');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          Track 05 CMS: Role-Based Specializations (05A-05E)
        </h1>
        <p className="text-xs text-slate-500">
          Author weekly milestones, capstone briefs &amp; Wave 1/Wave 2 architecture specs
        </p>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          {statusMsg}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <form
          onSubmit={(e) => void handleCreate(e)}
          className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-700">
            <Plus className="h-4 w-4 text-indigo-600" />
            Add / Update Role Milestone
          </div>

          <select
            value={trackId}
            onChange={(e) => setTrackId(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
          >
            {tracks.map((t) => (
              <option key={t.track_id} value={t.track_id}>
                {t.badge} — {t.title}
              </option>
            ))}
          </select>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <select
              value={weekNumber}
              onChange={(e) => setWeekNumber(Number(e.target.value))}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((w) => (
                <option key={w} value={w}>
                  Week {w}
                </option>
              ))}
            </select>

            <select
              value={milestoneType}
              onChange={(e) =>
                setMilestoneType(e.target.value as RoleMilestone['milestone_type'])
              }
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
            >
              <option value="micro_lab">micro_lab</option>
              <option value="feature_build">feature_build</option>
              <option value="capstone_audit">capstone_audit</option>
            </select>
          </div>

          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Milestone Title (e.g. Redis Rate Limiting Filter)"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
          />

          <textarea
            required
            rows={3}
            value={pitch}
            onChange={(e) => setPitch(e.target.value)}
            placeholder="3-Second Architecture Interview Pitch..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
          />

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Milestone'}
          </button>
        </form>

        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-700">
            <Upload className="h-4 w-4 text-indigo-600" />
            JSON Bulk Importer
          </div>
          <textarea
            rows={9}
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder='[{"milestone_id":"05d-w9","track_id":"track-05d-cloud-devops","week_number":8,"title":"...","milestone_type":"capstone_audit","interview_pitch":"..."}]'
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs outline-none focus:border-indigo-500 focus:bg-white"
          />
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleBulkImport()}
            className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
          >
            Import Milestones JSON
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3.5 text-sm font-bold text-slate-900">
          <Layers className="h-4 w-4 text-indigo-600" />
          Seeded Specialization Milestones ({milestones.length})
        </div>
        <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
          {milestones.map((m) => (
            <div key={m.milestone_id} className="flex items-center justify-between px-5 py-2.5 text-xs">
              <div>
                <span className="font-bold text-slate-900">{m.title}</span>
                <span className="ml-2 text-slate-500">
                  {m.track_id} • Week {m.week_number}
                </span>
              </div>
              <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                {m.milestone_type}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

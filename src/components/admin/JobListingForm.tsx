'use client';

import { useState } from 'react';
import type { AdminJobRow } from './AdminJobsClient';

interface JobListingFormProps {
  onPublished: (job: AdminJobRow) => void;
  onCancel: () => void;
}

export function JobListingForm({ onPublished, onCancel }: JobListingFormProps) {
  const [companyName, setCompanyName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [targetRole, setTargetRole] = useState('SDE-1 (Product / Core)');
  const [stackText, setStackText] = useState('Java, PostgreSQL, DSA');
  const [ctcRange, setCtcRange] = useState('12 – 18 LPA');
  const [location, setLocation] = useState('Bengaluru');
  const [applyUrl, setApplyUrl] = useState('https://');
  const [minPct, setMinPct] = useState(75);
  const [deadline, setDeadline] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/admin/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company_name: companyName,
          role_title: roleTitle,
          target_role: targetRole || null,
          required_stack: stackText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          ctc_lpa_range: ctcRange,
          location,
          apply_url: applyUrl,
          min_completion_pct: minPct,
          deadline: deadline || null,
        }),
      });
      const data = (await res.json()) as { error?: string; job?: AdminJobRow };
      if (!res.ok || !data.job) {
        throw new Error(data.error ?? 'Failed to publish job listing.');
      }
      onPublished(data.job);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to publish job.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-2xl border border-indigo-200 bg-white p-5 text-xs shadow-2xs sm:grid-cols-2"
    >
      <input
        type="text"
        required
        value={companyName}
        onChange={(e) => setCompanyName(e.target.value)}
        placeholder="Company Name"
        className="rounded-xl border border-slate-200 px-3 py-2"
      />
      <input
        type="text"
        required
        value={roleTitle}
        onChange={(e) => setRoleTitle(e.target.value)}
        placeholder="Role Title"
        className="rounded-xl border border-slate-200 px-3 py-2"
      />
      <input
        type="text"
        value={targetRole}
        onChange={(e) => setTargetRole(e.target.value)}
        placeholder="Target Track Role"
        className="rounded-xl border border-slate-200 px-3 py-2"
      />
      <input
        type="text"
        required
        value={stackText}
        onChange={(e) => setStackText(e.target.value)}
        placeholder="Required Stack (comma-separated)"
        className="rounded-xl border border-slate-200 px-3 py-2"
      />
      <input
        type="text"
        required
        value={ctcRange}
        onChange={(e) => setCtcRange(e.target.value)}
        placeholder="CTC Range (e.g. 12 – 18 LPA)"
        className="rounded-xl border border-slate-200 px-3 py-2"
      />
      <input
        type="text"
        required
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        placeholder="Location"
        className="rounded-xl border border-slate-200 px-3 py-2"
      />
      <input
        type="number"
        min={0}
        max={100}
        value={minPct}
        onChange={(e) => setMinPct(Number(e.target.value))}
        placeholder="Unlock Threshold %"
        className="rounded-xl border border-slate-200 px-3 py-2"
      />
      <input
        type="date"
        value={deadline}
        onChange={(e) => setDeadline(e.target.value)}
        className="rounded-xl border border-slate-200 px-3 py-2"
      />
      <input
        type="url"
        required
        value={applyUrl}
        onChange={(e) => setApplyUrl(e.target.value)}
        placeholder="https://company.com/careers"
        className="rounded-xl border border-slate-200 px-3 py-2 sm:col-span-2"
      />

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700 sm:col-span-2">
          {errorMsg}
        </div>
      )}

      <div className="flex justify-end gap-2 sm:col-span-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-700"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {saving ? 'Publishing...' : 'Publish Listing'}
        </button>
      </div>
    </form>
  );
}

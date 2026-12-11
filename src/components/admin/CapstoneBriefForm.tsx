'use client';

import { useState } from 'react';
import type { AdminCapstoneRow } from './AdminProjectsClient';

interface CapstoneBriefFormProps {
  initialBrief: AdminCapstoneRow | null;
  onSaved: (brief: AdminCapstoneRow) => void;
  onCancel: () => void;
}

export function CapstoneBriefForm({
  initialBrief,
  onSaved,
  onCancel,
}: CapstoneBriefFormProps) {
  const [slug, setSlug] = useState(initialBrief?.slug ?? '');
  const [title, setTitle] = useState(initialBrief?.title ?? '');
  const [targetRole, setTargetRole] = useState(initialBrief?.target_role ?? 'Full-Stack Web');
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(
    initialBrief?.difficulty === 'Beginner' ||
      initialBrief?.difficulty === 'Advanced'
      ? initialBrief.difficulty
      : 'Intermediate'
  );
  const [estimatedHours, setEstimatedHours] = useState(initialBrief?.estimated_hours ?? 25);
  const [requiresLiveUrl, setRequiresLiveUrl] = useState(
    initialBrief?.requires_live_url ?? true
  );
  const [techStackText, setTechStackText] = useState(
    (initialBrief?.tech_stack ?? ['Next.js', 'PostgreSQL', 'TypeScript']).join(', ')
  );
  const [summary, setSummary] = useState(initialBrief?.summary ?? '');
  const [specsMd, setSpecsMd] = useState(initialBrief?.specs_md ?? '');
  const [checklistText, setChecklistText] = useState(
    initialBrief?.checklist_items?.length
      ? initialBrief.checklist_items.join('\n')
      : 'All protected routes validate tokens cleanly\nREADME documents local setup and ERD\n.gitignore prevents leaked .env files'
  );
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const payload = {
        slug:
          slug.trim() ||
          title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, ''),
        title: title.trim(),
        target_role: targetRole.trim(),
        difficulty,
        estimated_hours: estimatedHours,
        requires_live_url: requiresLiveUrl,
        tech_stack: techStackText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        summary: summary.trim(),
        specs_md: specsMd.trim(),
        checklist_items: checklistText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean)
          .map((label, idx) => ({ id: `chk-${idx + 1}`, label })),
        is_active: initialBrief?.is_active ?? true,
      };

      const url = initialBrief
        ? `/api/admin/projects/${encodeURIComponent(initialBrief.id)}`
        : '/api/admin/projects';
      const method = initialBrief ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string; brief?: Record<string, unknown> };
      if (!res.ok || !data.brief) {
        throw new Error(data.error ?? 'Failed to save capstone brief.');
      }

      const b = data.brief;
      onSaved({
        id: String(b.id),
        slug: String(b.slug ?? payload.slug),
        title: String(b.title),
        target_role: String(b.target_role),
        difficulty: String(b.difficulty ?? 'Intermediate'),
        estimated_hours: Number(b.estimated_hours ?? 25),
        requires_live_url: Boolean(b.requires_live_url ?? true),
        tech_stack: Array.isArray(b.tech_stack) ? b.tech_stack.map(String) : [],
        summary: String(b.summary),
        specs_md: String(b.specs_md ?? ''),
        requirements_md: String(b.requirements_md ?? ''),
        checklist_items: payload.checklist_items.map((c) => c.label),
        is_active: Boolean(b.is_active ?? true),
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save brief.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3.5 rounded-2xl border border-indigo-200 bg-white p-5 text-xs shadow-2xs sm:grid-cols-2"
    >
      <input
        type="text"
        required
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Capstone Title"
        className="rounded-xl border border-slate-200 px-3 py-2"
      />
      <input
        type="text"
        value={slug}
        onChange={(e) => setSlug(e.target.value)}
        placeholder="URL Slug (e.g. fullstack-sla-tracker)"
        className="rounded-xl border border-slate-200 px-3 py-2 font-mono"
      />
      <input
        type="text"
        required
        value={targetRole}
        onChange={(e) => setTargetRole(e.target.value)}
        placeholder="Target Role (e.g. Full-Stack Web)"
        className="rounded-xl border border-slate-200 px-3 py-2"
      />
      <div className="flex gap-2">
        <select
          value={difficulty}
          onChange={(e) =>
            setDifficulty(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')
          }
          className="flex-1 rounded-xl border border-slate-200 px-3 py-2"
        >
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
        <input
          type="number"
          min={1}
          max={200}
          value={estimatedHours}
          onChange={(e) => setEstimatedHours(Number(e.target.value))}
          placeholder="Hours"
          className="w-24 rounded-xl border border-slate-200 px-3 py-2"
        />
      </div>
      <input
        type="text"
        value={techStackText}
        onChange={(e) => setTechStackText(e.target.value)}
        placeholder="Tech Stack (comma-separated)"
        className="rounded-xl border border-slate-200 px-3 py-2"
      />
      <label className="flex items-center gap-2 px-1 font-semibold text-slate-700">
        <input
          type="checkbox"
          checked={requiresLiveUrl}
          onChange={(e) => setRequiresLiveUrl(e.target.checked)}
        />
        Requires Public Live URL / Swagger Health Check
      </label>
      <textarea
        required
        rows={2}
        value={summary}
        onChange={(e) => setSummary(e.target.value)}
        placeholder="Executive Summary"
        className="rounded-xl border border-slate-200 p-3 sm:col-span-2"
      />
      <textarea
        required
        rows={4}
        value={specsMd}
        onChange={(e) => setSpecsMd(e.target.value)}
        placeholder="Specs Markdown (User stories, Schema, API Endpoints)"
        className="rounded-xl border border-slate-200 p-3 font-mono sm:col-span-2"
      />
      <textarea
        required
        rows={3}
        value={checklistText}
        onChange={(e) => setChecklistText(e.target.value)}
        placeholder="Self-audit checklist items (one per line)"
        className="rounded-xl border border-slate-200 p-3 sm:col-span-2"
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
          {saving ? 'Saving...' : initialBrief ? 'Update Brief' : 'Publish Brief'}
        </button>
      </div>
    </form>
  );
}

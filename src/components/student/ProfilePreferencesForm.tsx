'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Save } from 'lucide-react';

interface ProfilePreferencesFormProps {
  initialTargetRole: string;
  initialWeeklyHours: number;
  initialDailyTarget: number;
  initialSkillLevel: 'beginner' | 'intermediate' | 'advanced';
}

const ROLE_OPTIONS = [
  'SDE-1 (Product / Core)',
  'Full-Stack Web',
  'Java Backend',
  'Python AI / Backend',
  'Cloud / DevOps',
  'Data Analyst / ML',
];

export function ProfilePreferencesForm({
  initialTargetRole,
  initialWeeklyHours,
  initialDailyTarget,
  initialSkillLevel,
}: ProfilePreferencesFormProps) {
  const router = useRouter();
  const [targetRole, setTargetRole] = useState(initialTargetRole);
  const [weeklyHours, setWeeklyHours] = useState(initialWeeklyHours);
  const [dailyTarget, setDailyTarget] = useState(initialDailyTarget);
  const [skillLevel, setSkillLevel] = useState<'beginner' | 'intermediate' | 'advanced'>(
    initialSkillLevel
  );
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedOk(false);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/student/preferences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target_role: targetRole,
          weekly_study_hours: weeklyHours,
          daily_problem_target: dailyTarget,
          skill_level: skillLevel,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? 'Failed to update preferences.');
      }
      setSavedOk(true);
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save preferences.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4 border-t border-slate-100 pt-5">
      <div>
        <h2 className="text-sm font-bold text-slate-900">Study Plan &amp; Target Preferences</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Updates immediately reflect in your Dashboard Daily Goal Banner and Capstone
          recommendations.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Target IT Role</label>
          <select
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
          >
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
            {!ROLE_OPTIONS.includes(targetRole) && (
              <option value={targetRole}>{targetRole}</option>
            )}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Skill Level</label>
          <select
            value={skillLevel}
            onChange={(e) =>
              setSkillLevel(e.target.value as 'beginner' | 'intermediate' | 'advanced')
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs capitalize text-slate-800 focus:border-blue-500 focus:outline-none"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Daily Problem Target (problems / day)
          </label>
          <input
            type="number"
            min={1}
            max={10}
            value={dailyTarget}
            onChange={(e) => setDailyTarget(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Weekly Study Commitment (hrs / week)
          </label>
          <input
            type="number"
            min={1}
            max={80}
            value={weeklyHours}
            onChange={(e) => setWeeklyHours(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {errorMsg}
        </div>
      )}

      {savedOk && (
        <div className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Preferences saved and synced to your dashboard.
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" />
          {saving ? 'Saving...' : 'Save Preferences'}
        </button>
      </div>
    </form>
  );
}

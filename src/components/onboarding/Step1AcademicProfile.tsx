'use client';

import { ArrowRight } from 'lucide-react';
import {
  GRADUATION_YEARS,
  TARGET_ROLES,
  type SKILL_LEVELS,
} from '@/lib/validations/auth-onboarding';

const COLLEGE_SUGGESTIONS = [
  'JNTU Hyderabad',
  'JNTU Kakinada',
  'Anna University',
  'VTU Belagavi',
  'SRM Institute of Science and Technology',
  'VIT Vellore',
  'BITS Pilani',
  'NIT Trichy',
  'IIIT Hyderabad',
  'Delhi Technological University',
];

const CODING_LEVELS: Array<{
  id: (typeof SKILL_LEVELS)[number];
  title: string;
  desc: string;
}> = [
  {
    id: 'beginner',
    title: 'Beginner',
    desc: 'Knows basic syntax, loops, and functions',
  },
  {
    id: 'intermediate',
    title: 'Intermediate',
    desc: 'Solved 30–100 basic array/string problems',
  },
  {
    id: 'advanced',
    title: 'Advanced',
    desc: 'Comfortable with trees, graphs, and DP',
  },
];

export interface Step1Data {
  college_name: string;
  graduation_year: number;
  skill_level: (typeof SKILL_LEVELS)[number];
  target_role: (typeof TARGET_ROLES)[number];
  weekly_study_hours: number;
}

interface Step1AcademicProfileProps {
  value: Step1Data;
  onChange: (next: Step1Data) => void;
  onNext: () => void;
  error: string | null;
}

export function Step1AcademicProfile({
  value,
  onChange,
  onNext,
  error,
}: Step1AcademicProfileProps) {
  return (
    <div className="space-y-6 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs sm:p-8">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Academic &amp; Career Profile</h2>
        <p className="mt-1 text-xs text-slate-500">
          Tell us about your background and target placement role so we can calibrate your weekly
          pace.
        </p>
      </div>

      {/* College / University */}
      <div>
        <label htmlFor="collegeName" className="mb-1.5 block text-xs font-semibold text-slate-700">
          College / University
        </label>
        <input
          id="collegeName"
          list="college-suggestions"
          type="text"
          required
          minLength={3}
          maxLength={150}
          value={value.college_name}
          onChange={(e) => onChange({ ...value, college_name: e.target.value })}
          placeholder="e.g., JNTU Kakinada, VIT Vellore, NIT..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
        />
        <datalist id="college-suggestions">
          {COLLEGE_SUGGESTIONS.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </div>

      {/* Graduation Year */}
      <div>
        <span className="mb-2 block text-xs font-semibold text-slate-700">Graduation Year</span>
        <div className="flex flex-wrap gap-2">
          {GRADUATION_YEARS.map((yr) => {
            const active = value.graduation_year === yr;
            return (
              <button
                key={yr}
                type="button"
                onClick={() => onChange({ ...value, graduation_year: yr })}
                className={`rounded-xl border px-4 py-2 text-xs font-semibold tabular-nums transition ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white shadow-2xs'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {yr}
              </button>
            );
          })}
        </div>
      </div>

      {/* Current Coding Level */}
      <div>
        <span className="mb-2 block text-xs font-semibold text-slate-700">
          Current Coding Level
        </span>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {CODING_LEVELS.map((lvl) => {
            const active = value.skill_level === lvl.id;
            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => onChange({ ...value, skill_level: lvl.id })}
                className={`rounded-xl border p-3.5 text-left transition ${
                  active
                    ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-600'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="text-xs font-bold text-slate-900">{lvl.title}</div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{lvl.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Target IT Role */}
      <div>
        <span className="mb-2 block text-xs font-semibold text-slate-700">Target IT Role</span>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {TARGET_ROLES.map((role) => {
            const active = value.target_role === role;
            return (
              <button
                key={role}
                type="button"
                onClick={() => onChange({ ...value, target_role: role })}
                className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white shadow-2xs'
                    : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {role}
              </button>
            );
          })}
        </div>
      </div>

      {/* Weekly Study Commitment */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-700">Weekly Study Commitment</span>
          <span className="rounded-lg bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700 tabular-nums">
            {value.weekly_study_hours} hrs / week
          </span>
        </div>
        <input
          type="range"
          min={5}
          max={40}
          step={1}
          value={value.weekly_study_hours}
          onChange={(e) => onChange({ ...value, weekly_study_hours: Number(e.target.value) })}
          className="h-2 w-full cursor-pointer accent-blue-600"
        />
        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
          <span>5 hrs</span>
          <div className="flex gap-1.5">
            {[10, 15, 25].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onChange({ ...value, weekly_study_hours: preset })}
                className={`rounded-md border px-2 py-0.5 font-semibold transition ${
                  value.weekly_study_hours === preset
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {preset} hrs
              </button>
            ))}
          </div>
          <span>40 hrs</span>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          {error}
        </div>
      )}

      <div className="flex justify-end border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700"
        >
          Continue to 12-Question Baseline Check
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

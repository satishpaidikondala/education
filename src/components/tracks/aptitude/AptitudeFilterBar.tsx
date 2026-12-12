'use client';

import { RotateCcw, Search, X } from 'lucide-react';
import type { AptitudeDifficulty, AptitudeQuestionFormat } from '@/modules/aptitude/types';

interface AptitudeFilterBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  dueRevisionOnly: boolean;
  dueRevisionCount: number;
  onToggleDueRevision: () => void;
  companyFilter: string;
  companies: string[];
  onCompanyChange: (c: string) => void;
  formatFilter: AptitudeQuestionFormat | null;
  onFormatChange: (f: AptitudeQuestionFormat | null) => void;
  difficultyFilter: AptitudeDifficulty | null;
  onDifficultyChange: (d: AptitudeDifficulty | null) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

const FORMAT_OPTIONS: Array<{ value: AptitudeQuestionFormat; label: string }> = [
  { value: 'mcq', label: 'MCQ' },
  { value: 'fub', label: 'FUB' },
  { value: 'di_set', label: 'DI Set' },
  { value: 'essay', label: 'Essay' },
];

const DIFFICULTY_OPTIONS: AptitudeDifficulty[] = ['Easy', 'Moderate', 'Difficult'];

export function AptitudeFilterBar({
  searchQuery,
  onSearchChange,
  dueRevisionOnly,
  dueRevisionCount,
  onToggleDueRevision,
  companyFilter,
  companies,
  onCompanyChange,
  formatFilter,
  onFormatChange,
  difficultyFilter,
  onDifficultyChange,
  hasActiveFilters,
  onResetFilters,
}: AptitudeFilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-2xs">
      <div className="relative min-w-[240px] flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search topic, cue, company, or question keyword..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pr-8 pl-8 text-xs text-slate-800 outline-none focus:border-blue-500 focus:bg-white"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onToggleDueRevision}
        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition tabular-nums ${
          dueRevisionOnly
            ? 'border-amber-400 bg-amber-50 text-amber-900'
            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
        }`}
      >
        <RotateCcw className="h-3.5 w-3.5 text-amber-600" />
        Due Revision ({dueRevisionCount})
      </button>

      <select
        value={companyFilter}
        onChange={(e) => onCompanyChange(e.target.value)}
        aria-label="Filter by target company"
        className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-blue-500"
      >
        <option value="all">All Companies</option>
        {companies.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-0.5">
        {FORMAT_OPTIONS.map((opt) => {
          const active = formatFilter === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onFormatChange(active ? null : opt.value)}
              className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                active
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-white hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-0.5">
        {DIFFICULTY_OPTIONS.map((diff) => {
          const active = difficultyFilter === diff;
          return (
            <button
              key={diff}
              type="button"
              onClick={() => onDifficultyChange(active ? null : diff)}
              className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                active
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-white hover:text-slate-900'
              }`}
            >
              {diff}
            </button>
          );
        })}
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onResetFilters}
          className="rounded-xl px-2.5 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50"
        >
          Reset
        </button>
      )}
    </div>
  );
}

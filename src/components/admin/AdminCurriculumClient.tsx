'use client';

import { useMemo, useState } from 'react';
import { Archive, CheckCircle2, Download, Plus, Search, Upload } from 'lucide-react';
import type { DsaComparatorMode, TestCase, WeekCurriculum } from '@/shared/types';
import { JsonBulkImportModal } from './JsonBulkImportModal';
import { ProblemEditorDrawer } from './ProblemEditorDrawer';

export interface AdminCurriculumProblemRow {
  id: string;
  week_number: number;
  topic_title: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  is_core_120: boolean;
  is_top_100: boolean;
  pattern_tag: string;
  pattern_trigger?: string;
  statement_md?: string;
  constraints_md?: string;
  hints?: [string, string, string];
  starter_code?: { cpp?: string; java?: string; python?: string };
  driver_harness?: { cpp?: string; java?: string; python?: string };
  test_cases?: TestCase[];
  company_tags?: string[];
  interview_followup?: string;
  sheet_sources?: string[];
  comparator_mode?: DsaComparatorMode;
  function_name?: string;
  signature_meta?: Record<string, unknown>;
  is_active?: boolean;
}

interface AdminCurriculumClientProps {
  weeks: WeekCurriculum[];
  initialProblems: AdminCurriculumProblemRow[];
}

export function AdminCurriculumClient({
  weeks,
  initialProblems,
}: AdminCurriculumClientProps) {
  const [problems, setProblems] = useState<AdminCurriculumProblemRow[]>(initialProblems);
  const [weekFilter, setWeekFilter] = useState<number | 'all'>('all');
  const [tierFilter, setTierFilter] = useState<'all' | 'core' | 'stretch'>('all');
  const [diffFilter, setDiffFilter] = useState<'all' | 'Easy' | 'Medium' | 'Hard'>('all');
  const [top100Only, setTop100Only] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [editingProblem, setEditingProblem] = useState<AdminCurriculumProblemRow | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return problems.filter((p) => {
      if (weekFilter !== 'all' && p.week_number !== weekFilter) return false;
      if (tierFilter === 'core' && !p.is_core_120) return false;
      if (tierFilter === 'stretch' && p.is_core_120) return false;
      if (diffFilter !== 'all' && p.difficulty !== diffFilter) return false;
      if (top100Only && !p.is_top_100) return false;
      if (!q) return true;
      return (
        p.id.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.pattern_tag.toLowerCase().includes(q)
      );
    });
  }, [problems, weekFilter, tierFilter, diffFilter, top100Only, searchQuery]);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify({ problems }, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'track01-dsa-problems-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleToggleArchive = async (p: AdminCurriculumProblemRow) => {
    const nextActive = !(p.is_active ?? true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/admin/curriculum', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: p.id, is_active: nextActive }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? 'Failed to toggle archive status.');
      }
      setProblems((prev) =>
        prev.map((row) => (row.id === p.id ? { ...row, is_active: nextActive } : row))
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update problem.');
    }
  };

  const handleRefreshList = async () => {
    const res = await fetch('/api/admin/curriculum');
    if (res.ok) {
      const data = (await res.json()) as { problems?: AdminCurriculumProblemRow[] };
      if (data.problems) setProblems(data.problems);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Track 01 Curriculum CMS</h1>
          <p className="text-xs text-slate-500">
            Edit statements, multi-language driver harnesses, test cases, and JSON bulk imports (
            {problems.length} total).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => setBulkOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Upload className="h-3.5 w-3.5" />
            Bulk Import
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingProblem(null);
              setDrawerOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-3.5 w-3.5" />
            New Problem
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
          {errorMsg}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/90 bg-white p-3.5 text-xs shadow-2xs">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ID, title, or pattern..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={weekFilter}
          onChange={(e) =>
            setWeekFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
          }
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700"
        >
          <option value="all">All 12 Weeks</option>
          {weeks.map((w) => (
            <option key={w.week_number} value={w.week_number}>
              W{w.week_number}: {w.theme}
            </option>
          ))}
        </select>

        <select
          value={tierFilter}
          onChange={(e) => setTierFilter(e.target.value as 'all' | 'core' | 'stretch')}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700"
        >
          <option value="all">Core + Stretch</option>
          <option value="core">Core 120</option>
          <option value="stretch">Stretch 120</option>
        </select>

        <select
          value={diffFilter}
          onChange={(e) =>
            setDiffFilter(e.target.value as 'all' | 'Easy' | 'Medium' | 'Hard')
          }
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700"
        >
          <option value="all">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        <button
          type="button"
          onClick={() => setTop100Only((v) => !v)}
          className={`rounded-lg border px-2.5 py-1.5 font-semibold ${
            top100Only
              ? 'border-indigo-600 bg-indigo-600 text-white'
              : 'border-slate-200 bg-white text-slate-600'
          }`}
        >
          Top 100
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
        <div className="divide-y divide-slate-100">
          {filtered.map((p) => {
            const active = p.is_active ?? true;
            return (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-xs hover:bg-slate-50/70"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-slate-400">
                      {p.id}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProblem(p);
                        setDrawerOpen(true);
                      }}
                      className="text-left font-bold text-slate-900 hover:text-indigo-700"
                    >
                      {p.title}
                    </button>
                    <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                      {p.pattern_tag}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                      W{p.week_number} • {p.is_core_120 ? 'Core' : 'Stretch'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {p.is_top_100 && (
                    <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                      Top 100
                    </span>
                  )}
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                    {p.difficulty}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleToggleArchive(p)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                      active
                        ? 'border-slate-200 text-slate-600 hover:bg-slate-100'
                        : 'border-amber-200 bg-amber-50 text-amber-800'
                    }`}
                  >
                    {active ? (
                      <>
                        <Archive className="h-3 w-3" />
                        Archive
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3 w-3" />
                        Restore
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {drawerOpen && (
        <ProblemEditorDrawer
          weeks={weeks}
          initialProblem={editingProblem}
          onClose={() => setDrawerOpen(false)}
          onSaved={(saved) =>
            setProblems((prev) => {
              const exists = prev.some((x) => x.id === saved.id);
              return exists
                ? prev.map((x) => (x.id === saved.id ? saved : x))
                : [saved, ...prev];
            })
          }
        />
      )}

      {bulkOpen && (
        <JsonBulkImportModal
          onClose={() => setBulkOpen(false)}
          onImported={() => void handleRefreshList()}
        />
      )}
    </div>
  );
}

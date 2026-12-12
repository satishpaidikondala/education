'use client';

import { useState } from 'react';
import { CheckCircle2, Database, Plus, Upload } from 'lucide-react';
import type { CoreCsProblem, CoreCsSqlSchema } from '@/modules/core-cs/types';

export function AdminCoreCsClient({
  initialProblems,
  schemas,
}: {
  initialProblems: CoreCsProblem[];
  schemas: CoreCsSqlSchema[];
}) {
  const [problems, setProblems] = useState<CoreCsProblem[]>(initialProblems);
  const [jsonInput, setJsonInput] = useState('');
  const [topic, setTopic] = useState('');
  const [domain, setDomain] = useState<CoreCsProblem['domain']>('SQL');
  const [weekNumber, setWeekNumber] = useState(3);
  const [difficulty, setDifficulty] = useState<CoreCsProblem['difficulty']>('Moderate');
  const [schemaSeedId, setSchemaSeedId] = useState(schemas[0]?.schema_seed_id ?? '');
  const [hook, setHook] = useState('');
  const [promptText, setPromptText] = useState('');
  const [referenceSql, setReferenceSql] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleCreateSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    const problemId = `core-cms-${Date.now()}`;
    try {
      const resp = await fetch('/api/admin/curriculum/core-cs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problem_id: problemId,
          week_number: weekNumber,
          domain,
          topic,
          difficulty,
          sandbox_type: domain === 'SQL' ? 'multi_engine_sql' : 'scenario_drill',
          interview_hook: hook,
          schema_seed_id: domain === 'SQL' ? schemaSeedId || null : null,
          prompt_text: promptText,
          validation_payload:
            domain === 'SQL'
              ? { referenceSql }
              : { scenarioCorrectIndex: 0, scenarioExplanations: ['Verified answer'] },
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error ?? 'Failed to save problem');
      setStatusMsg(`Saved "${topic}" cleanly (${data.mode} mode).`);
      setProblems((prev) => [
        {
          problem_id: problemId,
          week_number: weekNumber,
          domain,
          benchmark_source_style: 'Admin CMS Entry',
          topic,
          difficulty,
          sandbox_type: domain === 'SQL' ? 'multi_engine_sql' : 'scenario_drill',
          supported_dialects: ['sqlite', 'postgresql', 'mysql'],
          show_side_by_side_diff: true,
          interview_hook: hook,
          lmn_summary_md: '',
          schema_seed_id: domain === 'SQL' ? schemaSeedId || null : null,
          prompt_text: promptText,
          starter_payload: {},
          validation_payload: {},
          hints: ['', '', ''],
          approaches: {
            naive: { title: '', summary: '', code: '' },
            optimal: { title: '', summary: '', code: '' },
          },
          company_tags: ['TCS Digital'],
          interview_followup: '',
        },
        ...prev,
      ]);
      setTopic('');
      setHook('');
      setPromptText('');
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
      const resp = await fetch('/api/admin/curriculum/core-cs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Array.isArray(parsed) ? { problems: parsed } : parsed),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error ?? 'Bulk import failed');
      setStatusMsg(`Imported ${data.upserted} Core CS problems (${data.mode} mode).`);
      setJsonInput('');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Invalid JSON payload');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          Track 04 CMS: Core CS, Live SQL &amp; Git Labs
        </h1>
        <p className="text-xs text-slate-500">
          Manage relational SQL schemas, OOP refactoring labs, Git DAG challenges &amp; OS/CN drills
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
          onSubmit={(e) => void handleCreateSingle(e)}
          className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-700">
            <Plus className="h-4 w-4 text-indigo-600" />
            Add Core CS / SQL Problem
          </div>

          <div className="grid gap-2.5 sm:grid-cols-3">
            <select
              value={domain}
              onChange={(e) => setDomain(e.target.value as CoreCsProblem['domain'])}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
            >
              {(['SQL', 'OOPs', 'DBMS', 'OS', 'CN', 'Git'] as const).map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              value={weekNumber}
              onChange={(e) => setWeekNumber(Number(e.target.value))}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
            >
              {[1, 2, 3, 4, 5, 6].map((w) => (
                <option key={w} value={w}>
                  Week {w}
                </option>
              ))}
            </select>

            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as CoreCsProblem['difficulty'])}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
            >
              {(['Easy', 'Moderate', 'Difficult'] as const).map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <input
            required
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Topic Title (e.g. Monthly Active Users Retention)"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
          />

          <input
            required
            value={hook}
            onChange={(e) => setHook(e.target.value)}
            placeholder="3-Second Interview Hook..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
          />

          {domain === 'SQL' && (
            <>
              <select
                value={schemaSeedId}
                onChange={(e) => setSchemaSeedId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
              >
                {schemas.map((s) => (
                  <option key={s.schema_seed_id} value={s.schema_seed_id}>
                    {s.title}
                  </option>
                ))}
              </select>
              <input
                value={referenceSql}
                onChange={(e) => setReferenceSql(e.target.value)}
                placeholder="Reference SQL query..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs outline-none focus:border-indigo-500 focus:bg-white"
              />
            </>
          )}

          <textarea
            required
            rows={3}
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            placeholder="Problem prompt statement..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
          />

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Problem'}
          </button>
        </form>

        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-700">
            <Upload className="h-4 w-4 text-indigo-600" />
            JSON Bulk Importer
          </div>
          <p className="text-xs text-slate-500">
            Paste a JSON array of Core CS problems (`problem_id`, `week_number`, `domain`, `topic`, `difficulty`, `sandbox_type`, `interview_hook`, `prompt_text`, `validation_payload`).
          </p>
          <textarea
            rows={9}
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder='[{"problem_id":"core-custom-1","week_number":3,"domain":"SQL","topic":"Order Totals","difficulty":"Easy","sandbox_type":"multi_engine_sql","interview_hook":"SUM with GROUP BY","prompt_text":"...","validation_payload":{"referenceSql":"SELECT ..."}}]'
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs outline-none focus:border-indigo-500 focus:bg-white"
          />
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleBulkImport()}
            className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
          >
            Run JSON Bulk Import
          </button>
        </div>
      </div>

      {/* Catalog Inventory Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3.5 text-sm font-bold text-slate-900">
          <Database className="h-4 w-4 text-indigo-600" />
          Seeded &amp; Custom Problems ({problems.length})
        </div>
        <div className="divide-y divide-slate-100">
          {problems.map((p) => (
            <div key={p.problem_id} className="flex items-center justify-between px-5 py-3 text-xs">
              <div>
                <span className="font-bold text-slate-900">{p.topic}</span>
                <span className="ml-2 rounded bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
                  {p.domain}
                </span>
                <span className="ml-2 text-slate-500">Week {p.week_number}</span>
              </div>
              <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                {p.difficulty}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { CheckCircle2, Database, Plus, Upload } from 'lucide-react';
import {
  CORE_CS_DOMAINS,
  CORE_CS_PILLARS,
  CORE_CS_PROGRESSION_LEVELS,
  getPillarIdForDomain,
} from '@/modules/core-cs/data/pillars';
import type {
  CoreCsDomain,
  CoreCsProblem,
  CoreCsProgressionLevel,
  CoreCsSqlSchema,
} from '@/modules/core-cs/types';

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
  const [domain, setDomain] = useState<CoreCsDomain>('DBMS');
  const [progressionLevel, setProgressionLevel] =
    useState<CoreCsProgressionLevel>('Foundation');
  const [isSqlSandbox, setIsSqlSandbox] = useState(true);
  const [weekNumber, setWeekNumber] = useState(2);
  const [difficulty, setDifficulty] =
    useState<CoreCsProblem['difficulty']>('Easy');
  const [schemaSeedId, setSchemaSeedId] = useState(schemas[0]?.schema_seed_id ?? '');
  const [hook, setHook] = useState('');
  const [analogy, setAnalogy] = useState('');
  const [conceptMd, setConceptMd] = useState('');
  const [workedExampleMd, setWorkedExampleMd] = useState('');
  const [promptText, setPromptText] = useState('');
  const [referenceSql, setReferenceSql] = useState('');
  const [filterDomain, setFilterDomain] = useState<CoreCsDomain | 'All'>('All');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const useSqlMode = domain === 'DBMS' && isSqlSandbox;

  const handleCreateSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    const problemId = `core-cms-${Date.now()}`;
    const sandboxType: CoreCsProblem['sandbox_type'] = useSqlMode
      ? 'multi_engine_sql'
      : 'scenario_drill';

    try {
      const resp = await fetch('/api/admin/curriculum/core-cs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problem_id: problemId,
          week_number: weekNumber,
          domain,
          progression_level: progressionLevel,
          topic,
          difficulty,
          sandbox_type: sandboxType,
          interview_hook: hook,
          real_world_analogy: analogy || undefined,
          concept_explanation_md: conceptMd || hook,
          worked_example_md: workedExampleMd || hook,
          lmn_summary_md: hook,
          schema_seed_id: useSqlMode ? schemaSeedId || null : null,
          prompt_text: promptText,
          validation_payload: useSqlMode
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
          pillar_id: getPillarIdForDomain(domain),
          progression_level: progressionLevel,
          benchmark_source_style: 'Admin CMS Entry',
          topic,
          difficulty,
          sandbox_type: sandboxType,
          supported_dialects: ['sqlite', 'postgresql', 'mysql'],
          show_side_by_side_diff: true,
          interview_hook: hook,
          real_world_analogy: analogy || undefined,
          concept_explanation_md: conceptMd || hook,
          worked_example_md: workedExampleMd || hook,
          lmn_summary_md: hook,
          schema_seed_id: useSqlMode ? schemaSeedId || null : null,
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
      setAnalogy('');
      setConceptMd('');
      setWorkedExampleMd('');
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
          Track 04 CMS: 6-Pillar Core CS Studio
        </h1>
        <p className="text-xs text-slate-500">
          Manage DBMS &amp; Live SQL schemas, CN, OS, Git DAG challenges, System Design, and OOPs labs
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
            Add Core CS Module
          </div>

          <div className="grid gap-2.5 sm:grid-cols-4">
            <select
              value={domain}
              onChange={(e) => {
                const nextDomain = e.target.value as CoreCsDomain;
                setDomain(nextDomain);
                setIsSqlSandbox(nextDomain === 'DBMS');
                const matchedPillar = CORE_CS_PILLARS.find(
                  (p) => p.domain === nextDomain
                );
                if (matchedPillar) setWeekNumber(matchedPillar.week_number);
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
            >
              {CORE_CS_DOMAINS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              value={progressionLevel}
              onChange={(e) =>
                setProgressionLevel(e.target.value as CoreCsProgressionLevel)
              }
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
            >
              {CORE_CS_PROGRESSION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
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
              onChange={(e) =>
                setDifficulty(e.target.value as CoreCsProblem['difficulty'])
              }
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
            >
              {(['Easy', 'Moderate', 'Difficult'] as const).map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {domain === 'DBMS' && (
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={isSqlSandbox}
                onChange={(e) => setIsSqlSandbox(e.target.checked)}
                className="rounded border-slate-300"
              />
              Attach Live SQL Multi-Engine Sandbox
            </label>
          )}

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

          <input
            value={analogy}
            onChange={(e) => setAnalogy(e.target.value)}
            placeholder="Real-world analogy (optional)..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
          />

          <textarea
            rows={2}
            value={conceptMd}
            onChange={(e) => setConceptMd(e.target.value)}
            placeholder="Structured concept notes / Markdown explanation (optional)..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
          />

          <textarea
            rows={2}
            value={workedExampleMd}
            onChange={(e) => setWorkedExampleMd(e.target.value)}
            placeholder="Step-by-step worked example (optional)..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
          />

          {useSqlMode && (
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
            placeholder='[{"problem_id":"core-custom-1","week_number":2,"domain":"DBMS","topic":"Order Totals","difficulty":"Easy","sandbox_type":"multi_engine_sql","interview_hook":"SUM with GROUP BY","prompt_text":"...","validation_payload":{"referenceSql":"SELECT ..."}}]'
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
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5 text-sm font-bold text-slate-900">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-indigo-600" />
            Seeded &amp; Custom Modules ({problems.length})
          </div>
          <div className="flex flex-wrap items-center gap-1 text-[11px]">
            {(['All', ...CORE_CS_DOMAINS] as const).map((dom) => (
              <button
                key={dom}
                type="button"
                onClick={() => setFilterDomain(dom)}
                className={`rounded-lg px-2.5 py-1 font-semibold ${
                  filterDomain === dom
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {dom}
              </button>
            ))}
          </div>
        </div>
        <div className="divide-y divide-slate-100">
          {problems
            .filter((p) => filterDomain === 'All' || p.domain === filterDomain)
            .map((p) => (
              <div
                key={p.problem_id}
                className="flex items-center justify-between px-5 py-3 text-xs"
              >
                <div>
                  <span className="font-bold text-slate-900">{p.topic}</span>
                  <span className="ml-2 rounded bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
                    {p.domain}
                  </span>
                  {p.progression_level && (
                    <span className="ml-1.5 rounded bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700">
                      {p.progression_level}
                    </span>
                  )}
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

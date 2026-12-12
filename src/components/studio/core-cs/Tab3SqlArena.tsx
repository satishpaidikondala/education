'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Play,
  Send,
  XCircle,
} from 'lucide-react';
import {
  verifySqlSubmission,
  type SqlDialect,
  type SqlExecutionOutput,
  type SqlVerificationResult,
} from '@/lib/core-cs/sql-engine';
import type {
  CoreCsProblem,
  CoreCsSqlSchema,
  UserCoreCsProgress,
} from '@/modules/core-cs/types';

function ResultTable({
  title,
  output,
  accent,
}: {
  title: string;
  output: SqlExecutionOutput;
  accent: 'slate' | 'emerald';
}) {
  return (
    <div
      className={`overflow-hidden rounded-xl border ${
        accent === 'emerald' ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200 bg-white'
      }`}
    >
      <div className="border-b border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-800">
        {title} ({output.rows.length} rows)
      </div>
      {output.error ? (
        <div className="p-3.5 text-xs font-semibold text-rose-700">{output.error}</div>
      ) : output.columns.length === 0 ? (
        <div className="p-3.5 text-xs text-slate-500">No columns returned.</div>
      ) : (
        <div className="max-h-56 overflow-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-100/80 font-semibold text-slate-700">
              <tr>
                {output.columns.map((c) => (
                  <th key={c} className="px-3 py-1.5">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {output.rows.map((row, idx) => (
                <tr key={idx}>
                  {output.columns.map((c) => (
                    <td key={c} className="px-3 py-1.5 text-slate-800">
                      {row[c] === null || row[c] === undefined ? (
                        <span className="italic text-slate-400">NULL</span>
                      ) : (
                        String(row[c])
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function Tab3SqlArena({
  problem,
  schema,
  progress,
  hintsUsed,
  onProgressUpdated,
}: {
  problem: CoreCsProblem;
  schema: CoreCsSqlSchema;
  progress?: UserCoreCsProgress;
  hintsUsed: number;
  onProgressUpdated: (updated: UserCoreCsProgress) => void;
}) {
  const [dialect, setDialect] = useState<SqlDialect>(
    (progress?.dialect_or_lang_used as SqlDialect) || 'postgresql'
  );
  const [sql, setSql] = useState(
    progress?.submitted_code_or_query || problem.starter_payload.sql || ''
  );
  const [showSchemaPreview, setShowSchemaPreview] = useState(false);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<SqlVerificationResult | null>(null);
  const [submittedEdgeStatus, setSubmittedEdgeStatus] = useState<string | null>(null);
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    setSql(progress?.submitted_code_or_query || problem.starter_payload.sql || '');
    setResult(null);
    setSubmittedEdgeStatus(null);
  }, [problem.problem_id, problem.starter_payload.sql, progress?.submitted_code_or_query]);

  useEffect(() => {
    if (typeof Worker !== 'undefined') {
      try {
        workerRef.current = new Worker(
          new URL('../../../workers/sql-sandbox.worker.ts', import.meta.url)
        );
      } catch {
        workerRef.current = null;
      }
    }
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  const runSampleInWorker = async () => {
    setRunning(true);
    setSubmittedEdgeStatus(null);
    const refSql = problem.validation_payload.referenceSql ?? '';

    try {
      if (workerRef.current) {
        const res = await new Promise<SqlVerificationResult>((resolve) => {
          const worker = workerRef.current!;
          const reqId = String(Date.now());
          const handler = (ev: MessageEvent<{ requestId: string; result: SqlVerificationResult }>) => {
            if (ev.data.requestId === reqId) {
              worker.removeEventListener('message', handler);
              resolve(ev.data.result);
            }
          };
          worker.addEventListener('message', handler);
          worker.postMessage({
            requestId: reqId,
            studentSql: sql,
            referenceSql: refSql,
            sampleDataset: schema.sample_dataset,
            edgeCaseDataset: schema.edge_case_dataset,
            dialect,
          });
        });
        setResult(res);
      } else {
        setResult(
          verifySqlSubmission({
            studentSql: sql,
            referenceSql: refSql,
            sampleDataset: schema.sample_dataset,
            edgeCaseDataset: schema.edge_case_dataset,
            dialect,
          })
        );
      }
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    setRunning(true);
    try {
      const resp = await fetch('/api/v1/core-cs/sql/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemId: problem.problem_id,
          sql,
          dialect,
          hintsUsed,
          mode: 'submit',
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error ?? 'SQL verify failed');
      setResult(data as SqlVerificationResult);
      setSubmittedEdgeStatus(data.edgeCaseDiffSummary);
      if (data.progress) {
        onProgressUpdated(data.progress as UserCoreCsProgress);
      }
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <Database className="h-4 w-4 text-blue-600" />
          <span className="text-xs font-bold text-slate-800">{schema.title}</span>
          <button
            type="button"
            onClick={() => setShowSchemaPreview((v) => !v)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
          >
            {showSchemaPreview ? 'Hide Tables' : 'Inspect Tables'}
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-0.5">
          {problem.supported_dialects.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDialect(d)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold uppercase ${
                dialect === d
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-white hover:text-slate-900'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {showSchemaPreview && (
        <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
          {Object.entries(schema.sample_dataset.tables).map(([tbl, rows]) => (
            <div key={tbl} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
              <p className="font-mono font-bold text-slate-900">
                {tbl} ({rows.length} sample rows)
              </p>
              <p className="mt-1 font-mono text-[11px] text-slate-600">
                Columns: {rows[0] ? Object.keys(rows[0]).join(', ') : '-'}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <p className="mb-3 text-sm font-medium text-slate-800">{problem.prompt_text}</p>
        <textarea
          rows={7}
          value={sql}
          onChange={(e) => setSql(e.target.value)}
          spellCheck={false}
          className="w-full rounded-xl border border-slate-300 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-emerald-300 outline-none focus:border-blue-500"
        />

        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={running}
            onClick={() => void runSampleInWorker()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5 text-blue-600" />
            Run Sample (In-Browser Worker)
          </button>

          <button
            type="button"
            disabled={running}
            onClick={() => void handleSubmit()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            Submit &amp; Verify Hidden Edge Cases
          </button>
        </div>
      </div>

      {result && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {result.passedSample && result.passedEdgeCases ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              ) : (
                <XCircle className="h-5 w-5 text-rose-600" />
              )}
              <span className="text-xs font-bold text-slate-900">
                {submittedEdgeStatus || result.edgeCaseDiffSummary}
              </span>
            </div>

            {result.studentSample.explainPlan.length > 0 && (
              <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-[11px] text-slate-700">
                {result.studentSample.explainPlan[0]}
              </span>
            )}
          </div>

          {result.studentSample.scanWarnings.length > 0 && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-900">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>{result.studentSample.scanWarnings.join(' ')}</span>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <ResultTable
              title="Your Query Output"
              output={result.studentSample}
              accent="slate"
            />
            <ResultTable
              title="Expected Output"
              output={result.expectedSample}
              accent="emerald"
            />
          </div>
        </div>
      )}
    </div>
  );
}

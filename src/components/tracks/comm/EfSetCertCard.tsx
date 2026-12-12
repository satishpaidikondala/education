'use client';

import { useState } from 'react';
import { Award, CheckCircle2, ExternalLink, ShieldCheck } from 'lucide-react';
import type { CefrLevel } from '@/lib/comm/speech-evaluator';
import type { CefrBenchmarkRecord } from '@/modules/comm/types';

export function EfSetCertCard({
  latestCert,
  onSaved,
}: {
  latestCert: CefrBenchmarkRecord | null;
  onSaved: (record: CefrBenchmarkRecord) => void;
}) {
  const [certUrl, setCertUrl] = useState(latestCert?.external_efset_cert_url ?? '');
  const [cefrLevel, setCefrLevel] = useState<CefrLevel>(
    latestCert?.estimated_cefr ?? 'B2'
  );
  const [score100, setScore100] = useState('68');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedNotice(false);
    try {
      const parsedScore = Number(score100);
      const res = await fetch('/api/v1/comm/benchmarks/efset-cert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          certUrl,
          cefrLevel,
          efSetScore100: Number.isFinite(parsedScore) ? parsedScore : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to verify EF SET URL.');
      onSaved(data.benchmark as CefrBenchmarkRecord);
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification error.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Award className="h-4.5 w-4.5 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-900">
            EF SET Verified CEFR Certificate
          </h3>
        </div>
        {latestCert && (
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified {latestCert.estimated_cefr} (GSE {latestCert.overall_gse})
          </span>
        )}
      </div>

      <p className="mt-1 text-xs text-slate-500">
        Take the free 50-minute EF SET English Test and link your public certificate (`https://cert.efset.org/...`) to lock your verified CEFR badge.
      </p>

      <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 grid gap-3 sm:grid-cols-12">
        <input
          type="url"
          required
          value={certUrl}
          onChange={(e) => setCertUrl(e.target.value)}
          placeholder="https://cert.efset.org/your-cert-id"
          className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-blue-500 focus:bg-white sm:col-span-6"
        />

        <select
          value={cefrLevel}
          onChange={(e) => setCefrLevel(e.target.value as CefrLevel)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-blue-500 sm:col-span-2"
        >
          {(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as CefrLevel[]).map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>

        <input
          type="number"
          min={1}
          max={100}
          value={score100}
          onChange={(e) => setScore100(e.target.value)}
          placeholder="Score /100"
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500 focus:bg-white sm:col-span-2"
        />

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 sm:col-span-2"
        >
          {saving ? 'Saving...' : 'Verify Link'}
        </button>
      </form>

      {error && <p className="mt-2 text-xs font-semibold text-rose-600">{error}</p>}
      {savedNotice && (
        <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" />
          EF SET certificate verified and added to your readiness benchmarks.
        </p>
      )}
      {latestCert?.external_efset_cert_url && (
        <a
          href={latestCert.external_efset_cert_url}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
        >
          View Linked Certificate <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </div>
  );
}

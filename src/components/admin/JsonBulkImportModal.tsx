'use client';

import { useState } from 'react';
import { Upload, X } from 'lucide-react';

interface JsonBulkImportModalProps {
  onClose: () => void;
  onImported: () => void;
}

export function JsonBulkImportModal({ onClose, onImported }: JsonBulkImportModalProps) {
  const [jsonText, setJsonText] = useState('');
  const [importing, setImporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setJsonText(text);
    setErrorMsg(null);
  };

  const handleImport = async () => {
    setImporting(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const parsed = JSON.parse(jsonText) as unknown;
      const problems = Array.isArray(parsed)
        ? parsed
        : parsed && typeof parsed === 'object' && 'problems' in parsed
          ? (parsed as { problems: unknown[] }).problems
          : null;

      if (!problems) {
        throw new Error('JSON must be an array of problems or `{ "problems": [...] }`.');
      }

      const res = await fetch('/api/admin/curriculum/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problems }),
      });
      const data = (await res.json()) as { error?: string; imported_count?: number };
      if (!res.ok) {
        throw new Error(data.error ?? 'Bulk import validation failed.');
      }
      setStatusMsg(`Imported ${data.imported_count ?? problems.length} problems into Supabase.`);
      onImported();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid JSON payload.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">JSON Bulk Curriculum Import</h2>
            <p className="text-xs text-slate-500">
              Validates starter code, driver harnesses, and sample tests via Zod before upserting.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-xs font-semibold text-slate-700 hover:border-indigo-400 hover:bg-indigo-50/40">
            <Upload className="h-4 w-4 text-indigo-600" />
            Choose `.json` Problem Bank File
            <input type="file" accept=".json,application/json" onChange={handleFileChange} className="hidden" />
          </label>

          <textarea
            rows={10}
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            placeholder='Paste `{ "problems": [ ... ] }` or a JSON array of problem objects...'
            className="w-full rounded-xl border border-slate-200 bg-slate-950 p-3 font-mono text-[11px] text-slate-100"
          />

          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-700">
              {errorMsg}
            </div>
          )}
          {statusMsg && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
              {statusMsg}
            </div>
          )}
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
          >
            Close
          </button>
          <button
            type="button"
            disabled={importing || !jsonText.trim()}
            onClick={() => void handleImport()}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {importing ? 'Validating & Upserting...' : 'Validate & Bulk Import'}
          </button>
        </div>
      </div>
    </div>
  );
}

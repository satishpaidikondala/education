'use client';

import { useEffect, useState } from 'react';
import { BookOpen, Download, X } from 'lucide-react';
import type { CheatSheet } from '@shared/types';
import { fetchCheatSheet } from '@/lib/api/dsa-client';

interface CheatSheetDrawerProps {
  open: boolean;
  initialSheetId: 'week-1' | 'week-6' | 'week-12';
  onClose: () => void;
}

export function CheatSheetDrawer({ open, initialSheetId, onClose }: CheatSheetDrawerProps) {
  const [sheetId, setSheetId] = useState<'week-1' | 'week-6' | 'week-12'>(initialSheetId);
  const [sheet, setSheet] = useState<CheatSheet | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSheetId(initialSheetId);
  }, [initialSheetId]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    fetchCheatSheet(sheetId)
      .then((data) => {
        if (!cancelled) setSheet(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, sheetId]);

  if (!open) return null;

  const handleDownloadMarkdown = () => {
    if (!sheet) return;
    const lines: string[] = [`# ${sheet.title}`, `_${sheet.subtitle}_`, ''];
    for (const sec of sheet.sections) {
      lines.push(`## ${sec.heading}`, '', sec.markdownOrTable, '');
      if (sec.codeSnippet) {
        lines.push(`\`\`\`${sec.codeSnippet.language}`, sec.codeSnippet.code, '```', '');
      }
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sheet.id}-reference-sheet.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-slate-900/40 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Concept &amp; Syntax Cheat Sheets
              </h2>
              <p className="text-xs text-slate-500">
                Quick-reference templates &amp; standard library syntax
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadMarkdown}
              disabled={!sheet}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              Download .md
            </button>
            <button
              onClick={onClose}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              aria-label="Close cheat sheet drawer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex gap-2 border-b border-slate-200 bg-slate-50 px-6 py-3">
          {(['week-1', 'week-6', 'week-12'] as const).map((id) => (
            <button
              key={id}
              onClick={() => setSheetId(id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                sheetId === id
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-300'
              }`}
            >
              {id === 'week-1'
                ? 'Complexity & STL'
                : id === 'week-6'
                  ? 'Core Templates'
                  : 'Graphs & DP Matrix'}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {loading || !sheet ? (
            <div className="py-12 text-center text-xs text-slate-500">Loading cheat sheet...</div>
          ) : (
            <>
              <div>
                <h3 className="text-base font-bold text-slate-900">{sheet.title}</h3>
                <p className="mt-1 text-xs text-slate-500">{sheet.subtitle}</p>
              </div>
              {sheet.sections.map((sec) => (
                <div
                  key={sec.heading}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
                    {sec.heading}
                  </h4>
                  <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700">
                    {sec.markdownOrTable}
                  </pre>
                  {sec.codeSnippet && (
                    <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-900 p-3 font-mono text-xs text-emerald-300">
                      <code>{sec.codeSnippet.code}</code>
                    </pre>
                  )}
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

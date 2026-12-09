import { useEffect, useState } from 'react';
import { BookOpen, Download, X } from 'lucide-react';
import type { CheatSheet } from '@shared/types';
import { fetchCheatSheet } from '../api';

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
    a.download = `${sheet.id}-revision-cheat-sheet.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/75 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-2xl flex-col border-l border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-100">Concept &amp; Syntax Cheat Sheet</h2>
              <p className="text-xs text-slate-400">Quick-reference placement templates &amp; STL/Collections</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadMarkdown}
              disabled={!sheet}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              Download .md
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              aria-label="Close cheat sheet drawer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex gap-2 border-b border-slate-800 bg-slate-900/60 px-6 py-3">
          {(['week-1', 'week-6', 'week-12'] as const).map((id) => (
            <button
              key={id}
              onClick={() => setSheetId(id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                sheetId === id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {id === 'week-1'
                ? 'Week 1: Complexity & STL'
                : id === 'week-6'
                  ? 'Week 6: Core Templates'
                  : 'Week 12: Graphs & DP Matrix'}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {loading || !sheet ? (
            <div className="py-12 text-center text-sm text-slate-400">Loading cheat sheet...</div>
          ) : (
            <>
              <div>
                <h3 className="text-lg font-bold text-slate-100">{sheet.title}</h3>
                <p className="mt-1 text-sm text-slate-400">{sheet.subtitle}</p>
              </div>
              {sheet.sections.map((sec) => (
                <div key={sec.heading} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <h4 className="mb-2 text-sm font-semibold text-indigo-300">{sec.heading}</h4>
                  <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-300">
                    {sec.markdownOrTable}
                  </pre>
                  {sec.codeSnippet && (
                    <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-emerald-300">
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

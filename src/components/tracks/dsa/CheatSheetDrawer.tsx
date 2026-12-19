'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { BookOpen, Check, Copy, Download, X } from 'lucide-react';
import type { CheatSheet } from '@shared/types';
import { fetchCheatSheet } from '@/lib/api/dsa-client';
import { CHEAT_SHEET_META, type CheatSheetId } from '@/lib/dsa/catalog-utils';

interface CheatSheetDrawerProps {
  open: boolean;
  initialSheetId: CheatSheetId;
  onClose: () => void;
}

function renderInlineCodeAndBold(text: string): ReactNode[] {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
      return (
        <code
          key={i}
          className="rounded bg-slate-200/70 px-1 py-0.5 font-mono text-[11px] text-blue-700 dark:bg-white/10 dark:text-blue-300"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
      return (
        <strong key={i} className="font-semibold text-slate-900 dark:text-white">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{tok}</span>;
  });
}

function MarkdownSectionBody({ content }: { content: string }) {
  const lines = content.split('\n').map((l) => l.trimEnd());
  const isTableBlock =
    lines.length >= 2 &&
    lines[0].trim().startsWith('|') &&
    lines[1].trim().startsWith('|') &&
    lines[1].includes('---');

  if (isTableBlock) {
    const parseRow = (row: string) =>
      row
        .trim()
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((c) => c.trim());

    const headers = parseRow(lines[0]);
    const rows = lines.slice(2).filter((l) => l.trim().startsWith('|')).map(parseRow);

    return (
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-white/10 dark:bg-[#090D16]">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-100/80 dark:border-white/10 dark:bg-white/5">
              {headers.map((h, idx) => (
                <th
                  key={idx}
                  className="px-3 py-2 font-semibold text-slate-700 dark:text-slate-200"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/5">
            {rows.map((cells, rIdx) => (
              <tr key={rIdx} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                {cells.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className="px-3 py-2 leading-relaxed text-slate-700 dark:text-slate-300"
                  >
                    {renderInlineCodeAndBold(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
      {lines
        .filter((l) => l.trim().length > 0)
        .map((line, idx) => {
          const clean = line.replace(/^-\s+/, '');
          const isBullet = line.trimStart().startsWith('- ');
          return (
            <p key={idx} className={isBullet ? 'pl-3 relative' : undefined}>
              {isBullet && <span className="absolute left-0 text-blue-600">•</span>}
              {renderInlineCodeAndBold(clean)}
            </p>
          );
        })}
    </div>
  );
}

export function CheatSheetDrawer({ open, initialSheetId, onClose }: CheatSheetDrawerProps) {
  const [sheetId, setSheetId] = useState<CheatSheetId>(initialSheetId);
  const [sheet, setSheet] = useState<CheatSheet | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiedHeading, setCopiedHeading] = useState<string | null>(null);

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

  const handleCopySnippet = async (heading: string, code: string) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedHeading(heading);
      setTimeout(() => setCopiedHeading(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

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
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Concept and Syntax Cheat Sheets"
      className="fixed inset-0 z-[60] flex justify-end bg-slate-900/50 backdrop-blur-xs"
    >
      <div className="flex h-full w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0F1624]">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-white/10">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Concept &amp; Syntax Cheat Sheets
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Quick-reference templates &amp; standard library syntax
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              disabled={!sheet}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <Download className="h-3.5 w-3.5" />
              Download .md
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
              aria-label="Close cheat sheet drawer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-slate-200 bg-slate-50 px-6 py-3 dark:border-white/10 dark:bg-[#0B101B]">
          {CHEAT_SHEET_META.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSheetId(item.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                sheetId === item.id
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-300 dark:border-white/10 dark:bg-[#0F1624] dark:text-slate-200'
              }`}
            >
              {item.tabLabel}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {loading || !sheet ? (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              Loading cheat sheet...
            </div>
          ) : (
            <>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{sheet.title}</h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sheet.subtitle}</p>
              </div>
              {sheet.sections.map((sec) => (
                <div
                  key={sec.heading}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-[#0B101B]"
                >
                  <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                    {sec.heading}
                  </h4>
                  <MarkdownSectionBody content={sec.markdownOrTable} />
                  {sec.codeSnippet && (
                    <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-[#090D16] dark:border-white/10">
                      <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                          {sec.codeSnippet.language}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            void handleCopySnippet(sec.heading, sec.codeSnippet!.code)
                          }
                          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                        >
                          {copiedHeading === sec.heading ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-400" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="overflow-x-auto p-3 font-mono text-xs text-emerald-300">
                        <code>{sec.codeSnippet.code}</code>
                      </pre>
                    </div>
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

'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Download, Eye, Lightbulb, Puzzle } from 'lucide-react';
import { APTITUDE_CHEAT_SHEETS } from '@/modules/aptitude/data/cheatSheets';
import type { CheatSheetDoc, InterviewPuzzle } from '@/modules/aptitude/types';

export function CheatSheetsHubClient({ puzzles }: { puzzles: InterviewPuzzle[] }) {
  const [selectedSheetId, setSelectedSheetId] =
    useState<CheatSheetDoc['id']>('quant-speed-sheet');
  const [puzzleCategory, setPuzzleCategory] = useState<string>('all');
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});

  const activeSheet =
    APTITUDE_CHEAT_SHEETS.find((s) => s.id === selectedSheetId) ?? APTITUDE_CHEAT_SHEETS[0];

  const filteredPuzzles = useMemo(
    () =>
      puzzleCategory === 'all'
        ? puzzles
        : puzzles.filter((p) => p.category === puzzleCategory),
    [puzzleCategory, puzzles]
  );

  const handleDownload = (sheet: CheatSheetDoc) => {
    const blob = new Blob([sheet.markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sheet.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-5 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/tracks/aptitude"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Track 02
          </Link>
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              Speed Cheat Sheets &amp; 1-on-1 Interview Puzzles Vault
            </h1>
            <p className="text-xs text-slate-500">
              Downloadable revision handbooks + {puzzles.length} curated placement puzzles
            </p>
          </div>
        </div>
      </div>

      {/* Cheat Sheets Viewer */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {APTITUDE_CHEAT_SHEETS.map((sheet) => (
              <button
                key={sheet.id}
                type="button"
                onClick={() => setSelectedSheetId(sheet.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  sheet.id === activeSheet.id
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                {sheet.title.split('(')[0].trim()}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleDownload(activeSheet)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-blue-600" />
            Download Markdown (.md)
          </button>
        </div>

        <div className="mt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
              {activeSheet.badge}
            </span>
            <span className="text-xs text-slate-500">
              ~{activeSheet.estimatedReadMin} min revision
            </span>
          </div>
          <h2 className="mt-1.5 text-base font-bold text-slate-900">{activeSheet.title}</h2>
          <p className="text-xs text-slate-500">{activeSheet.subtitle}</p>
          <pre className="mt-3 max-h-[420px] overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800">
            {activeSheet.markdown}
          </pre>
        </div>
      </section>

      {/* Interview Puzzles Vault */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Puzzle className="h-4.5 w-4.5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">
              1-on-1 Interview Puzzles Vault ({filteredPuzzles.length})
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['all', 'Strategy', 'Lateral Thinking', 'Probability'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setPuzzleCategory(cat)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  puzzleCategory === cat
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {cat === 'all' ? 'All Categories' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {filteredPuzzles.map((puz) => {
            const hintShown = Boolean(openHints[puz.puzzle_id]);
            const solShown = Boolean(openSolutions[puz.puzzle_id]);

            return (
              <div
                key={puz.puzzle_id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                      {puz.category}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {puz.difficulty} • {puz.company_tags.slice(0, 2).join(', ')}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-slate-900">{puz.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                    {puz.problem_statement}
                  </p>
                </div>

                <div className="mt-4 space-y-2.5">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenHints((prev) => ({
                          ...prev,
                          [puz.puzzle_id]: !hintShown,
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800"
                    >
                      <Lightbulb className="h-3 w-3" />
                      {hintShown ? 'Hide Hint' : 'Hint'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenSolutions((prev) => ({
                          ...prev,
                          [puz.puzzle_id]: !solShown,
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700"
                    >
                      <Eye className="h-3 w-3" />
                      {solShown ? 'Hide Solution' : 'Solution'}
                    </button>
                  </div>

                  {hintShown && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
                      {puz.hint_text}
                    </div>
                  )}

                  {solShown && (
                    <pre className="whitespace-pre-wrap rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 font-sans text-xs leading-relaxed text-slate-800">
                      {puz.solution_md}
                    </pre>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

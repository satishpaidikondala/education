'use client';

import { BookOpen, Download, Lock, X } from 'lucide-react';
import { APTITUDE_CHEAT_SHEETS, CHEAT_SHEET_MAP } from '@/modules/aptitude/data/cheatSheets';
import type { CheatSheetDoc } from '@/modules/aptitude/types';

interface QuickFormulaDrawerProps {
  open: boolean;
  activeSheetId: CheatSheetDoc['id'];
  lockedForMock?: boolean;
  onSelectSheet: (id: CheatSheetDoc['id']) => void;
  onClose: () => void;
}

export function QuickFormulaDrawer({
  open,
  activeSheetId,
  lockedForMock = false,
  onSelectSheet,
  onClose,
}: QuickFormulaDrawerProps) {
  if (!open) return null;

  const sheet = CHEAT_SHEET_MAP.get(activeSheetId) ?? APTITUDE_CHEAT_SHEETS[0];

  const handleDownload = () => {
    const blob = new Blob([sheet.markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sheet.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">Quick Formula & Shortcut Sheet</h3>
          </div>
          <div className="flex items-center gap-2">
            {!lockedForMock && (
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" />
                Download .MD
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex gap-1.5 overflow-x-auto border-b border-slate-200 bg-slate-50 px-5 py-2.5">
          {APTITUDE_CHEAT_SHEETS.map((doc) => (
            <button
              key={doc.id}
              type="button"
              onClick={() => onSelectSheet(doc.id)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                doc.id === sheet.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {doc.title.split('(')[0].trim()}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {lockedForMock ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
              <Lock className="h-8 w-8 text-amber-600" />
              <p className="mt-3 text-sm font-bold text-amber-900">
                Formula Drawer Locked During Timed Mock
              </p>
              <p className="mt-1 text-xs text-amber-800">
                Exit or submit the active sectional simulator to unlock reference sheets.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                  {sheet.badge}
                </span>
                <h4 className="mt-1.5 text-base font-bold text-slate-900">{sheet.title}</h4>
                <p className="text-xs text-slate-500">{sheet.subtitle}</p>
              </div>
              <pre className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800">
                {sheet.markdown}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

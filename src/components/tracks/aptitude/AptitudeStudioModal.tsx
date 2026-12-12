'use client';

import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
  Zap,
} from 'lucide-react';
import type {
  AptitudeQuestion,
  CheatSheetDoc,
  InterviewPuzzle,
  UserAptitudeProgress,
} from '@/modules/aptitude/types';
import { Tab1FormulaCard } from './studio-tabs/Tab1FormulaCard';
import { Tab2ShortcutWalkthrough } from './studio-tabs/Tab2ShortcutWalkthrough';
import { Tab3TimedSpeedArena } from './studio-tabs/Tab3TimedSpeedArena';
import { Tab4CompanyContext } from './studio-tabs/Tab4CompanyContext';

export type AptitudeStudioSection = 'formula' | 'shortcut' | 'arena' | 'company';

interface AptitudeStudioModalProps {
  question: AptitudeQuestion;
  progress?: UserAptitudeProgress;
  linkedPuzzle: InterviewPuzzle | null;
  initialSection?: AptitudeStudioSection;
  hasPrev?: boolean;
  hasNext?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  onBack: () => void;
  onOpenCheatSheet: (sheetId?: CheatSheetDoc['id']) => void;
  onProgressUpdated: (updated: UserAptitudeProgress) => void;
}

const STUDIO_NAV: Array<{
  id: AptitudeStudioSection;
  label: string;
  icon: typeof Sparkles;
}> = [
  { id: 'formula', label: 'Formula & Cue', icon: Sparkles },
  { id: 'shortcut', label: '30s Shortcut', icon: Zap },
  { id: 'arena', label: 'Timed Arena', icon: Clock },
  { id: 'company', label: 'Company & Puzzle', icon: Briefcase },
];

export function AptitudeStudioModal({
  question,
  progress,
  linkedPuzzle,
  initialSection = 'arena',
  hasPrev = false,
  hasNext = false,
  onPrev,
  onNext,
  onBack,
  onOpenCheatSheet,
  onProgressUpdated,
}: AptitudeStudioModalProps) {
  const [section, setSection] = useState<AptitudeStudioSection>(initialSection);

  const patchProgress = async (payload: {
    markedForPass2?: boolean;
    personalNotes?: string;
  }) => {
    const res = await fetch('/api/aptitude/progress', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        questionId: question.id,
        ...payload,
      }),
    });
    const data = await res.json();
    if (res.ok && data.progress) {
      onProgressUpdated(data.progress as UserAptitudeProgress);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex h-screen w-screen flex-col bg-[#F8FAFC] text-slate-900">
      {/* Studio Top Bar */}
      <header className="flex h-13 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5">
        <div className="flex items-center gap-3 overflow-hidden">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Topics
          </button>

          <div className="hidden h-4 w-px bg-slate-200 sm:block" />

          <div className="truncate">
            <span className="text-xs font-bold text-slate-900">
              Week {question.week_number} • {question.topic}
            </span>
            <span className="ml-2 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {question.difficulty}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenCheatSheet()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <BookOpen className="h-3.5 w-3.5 text-blue-600" />
            Formula Sheet
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={onPrev}
              aria-label="Previous question"
              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={!hasNext}
              onClick={onNext}
              aria-label="Next question"
              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Body: Vertical Left Sub-Bar + Content Pane */}
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <aside className="flex shrink-0 gap-1 overflow-x-auto border-b border-slate-200 bg-white p-2.5 md:w-52 md:flex-col md:border-r md:border-b-0">
          {STUDIO_NAV.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-blue-600' : 'text-slate-400'}`} />
                {item.label}
              </button>
            );
          })}
        </aside>

        <main className="min-h-0 flex-1 overflow-y-auto">
          {section === 'formula' && (
            <Tab1FormulaCard
              question={question}
              onStartArena={() => setSection('arena')}
            />
          )}
          {section === 'shortcut' && (
            <Tab2ShortcutWalkthrough
              question={question}
              initialNotes={progress?.personal_notes ?? ''}
              onSaveNotes={(notes) => patchProgress({ personalNotes: notes })}
            />
          )}
          {section === 'arena' && (
            <Tab3TimedSpeedArena
              question={question}
              progress={progress}
              onAttemptSubmitted={onProgressUpdated}
              onTogglePass2={(nextFlag) => patchProgress({ markedForPass2: nextFlag })}
            />
          )}
          {section === 'company' && (
            <Tab4CompanyContext question={question} linkedPuzzle={linkedPuzzle} />
          )}
        </main>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import {
  BookOpen,
  Briefcase,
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
import {
  UnifiedStudioShell,
  type StudioNavItem,
} from '@/components/shared/UnifiedStudioShell';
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

const STUDIO_NAV: ReadonlyArray<StudioNavItem<AptitudeStudioSection>> = [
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
    <UnifiedStudioShell
      dialogLabel={`Aptitude studio: Week ${question.week_number} ${question.topic}`}
      backLabel="Back to Topics"
      onBack={onBack}
      title={`Week ${question.week_number} • ${question.topic}`}
      badges={
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/5 dark:text-slate-300">
          {question.difficulty}
        </span>
      }
      hasPrev={hasPrev}
      hasNext={hasNext}
      onPrev={onPrev}
      onNext={onNext}
      prevAriaLabel="Previous question"
      nextAriaLabel="Next question"
      navItems={STUDIO_NAV}
      activeNav={section}
      onSelectNav={setSection}
      headerActions={
        <button
          type="button"
          onClick={() => onOpenCheatSheet()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
        >
          <BookOpen className="h-3.5 w-3.5 text-blue-600 dark:text-indigo-400" />
          Formula Sheet
        </button>
      }
    >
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
    </UnifiedStudioShell>
  );
}

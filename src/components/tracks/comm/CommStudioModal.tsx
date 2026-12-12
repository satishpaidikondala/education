'use client';

import { useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Mic,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { CommAttemptRecord, CommPrompt } from '@/modules/comm/types';
import { Tab1FrameworkPhrasebook } from './studio-tabs/Tab1FrameworkPhrasebook';
import { Tab2ShadowingPlayer } from './studio-tabs/Tab2ShadowingPlayer';
import { Tab3TimedVoiceArena } from './studio-tabs/Tab3TimedVoiceArena';
import { Tab4CompanyCutoffs } from './studio-tabs/Tab4CompanyCutoffs';

export type CommStudioSection = 'framework' | 'shadowing' | 'arena' | 'company';

interface CommStudioModalProps {
  prompt: CommPrompt;
  latestAttempt?: CommAttemptRecord;
  initialSection?: CommStudioSection;
  hasPrev?: boolean;
  hasNext?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  onBack: () => void;
  onAttemptCompleted: (attempt: CommAttemptRecord) => void;
}

const STUDIO_NAV: Array<{
  id: CommStudioSection;
  label: string;
  icon: typeof Sparkles;
}> = [
  { id: 'framework', label: 'Framework & Cue', icon: Sparkles },
  { id: 'shadowing', label: 'Model & Shadowing', icon: Volume2 },
  { id: 'arena', label: 'Unstop Pacer', icon: Mic },
  { id: 'company', label: 'Company Cutoffs', icon: Briefcase },
];

export function CommStudioModal({
  prompt,
  latestAttempt,
  initialSection = 'arena',
  hasPrev = false,
  hasNext = false,
  onPrev,
  onNext,
  onBack,
  onAttemptCompleted,
}: CommStudioModalProps) {
  const [section, setSection] = useState<CommStudioSection>(initialSection);

  return (
    <div className="fixed inset-0 z-50 flex h-screen w-screen flex-col bg-[#F8FAFC] text-slate-900">
      <header className="flex h-13 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5">
        <div className="flex items-center gap-3 overflow-hidden">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Roadmap
          </button>
          <div className="hidden h-4 w-px bg-slate-200 sm:block" />
          <div className="truncate">
            <span className="text-xs font-bold text-slate-900">
              Week {prompt.week_number} • {prompt.title}
            </span>
            <span className="ml-2 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
              {prompt.framework}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={onPrev}
            aria-label="Previous prompt"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={!hasNext}
            onClick={onNext}
            aria-label="Next prompt"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </header>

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
          {section === 'framework' && (
            <Tab1FrameworkPhrasebook
              prompt={prompt}
              onStartSpeaking={() => setSection('arena')}
            />
          )}
          {section === 'shadowing' && <Tab2ShadowingPlayer prompt={prompt} />}
          {section === 'arena' && (
            <Tab3TimedVoiceArena
              prompt={prompt}
              latestAttempt={latestAttempt}
              onAttemptCompleted={onAttemptCompleted}
            />
          )}
          {section === 'company' && <Tab4CompanyCutoffs prompt={prompt} />}
        </main>
      </div>
    </div>
  );
}

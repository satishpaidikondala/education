'use client';

import { useState } from 'react';
import { Briefcase, Mic, Sparkles, Volume2 } from 'lucide-react';
import type { CommAttemptRecord, CommPrompt } from '@/modules/comm/types';
import {
  UnifiedStudioShell,
  type StudioNavItem,
} from '@/components/shared/UnifiedStudioShell';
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

const STUDIO_NAV: ReadonlyArray<StudioNavItem<CommStudioSection>> = [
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
    <UnifiedStudioShell
      dialogLabel={`Communication studio: ${prompt.title}`}
      backLabel="Back to Roadmap"
      onBack={onBack}
      title={`Week ${prompt.week_number} • ${prompt.title}`}
      badges={
        <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-indigo-500/15 dark:text-indigo-300">
          {prompt.framework}
        </span>
      }
      hasPrev={hasPrev}
      hasNext={hasNext}
      onPrev={onPrev}
      onNext={onNext}
      prevAriaLabel="Previous prompt"
      nextAriaLabel="Next prompt"
      navItems={STUDIO_NAV}
      activeNav={section}
      onSelectNav={setSection}
    >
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
    </UnifiedStudioShell>
  );
}

'use client';

import { useState } from 'react';
import { Briefcase, GitCompare, ShieldCheck, Sparkles } from 'lucide-react';
import type {
  RoleMilestone,
  RoleTrackDefinition,
  UserRoleCapstoneSubmission,
  UserRoleMilestoneProgress,
} from '@/modules/role-tracks/types';
import {
  UnifiedStudioShell,
  type StudioNavItem,
} from '@/components/shared/UnifiedStudioShell';
import { Tab1ArchitectureBlueprint } from './studio-tabs/Tab1ArchitectureBlueprint';
import { Tab2ProductionWalkthrough } from './studio-tabs/Tab2ProductionWalkthrough';
import { Tab3MilestoneAndRepoAuditor } from './studio-tabs/Tab3MilestoneAndRepoAuditor';
import { Tab4RecruiterGrillContext } from './studio-tabs/Tab4RecruiterGrillContext';

type StudioTab = 'blueprint' | 'walkthrough' | 'builder' | 'context';

const NAV_ITEMS: ReadonlyArray<StudioNavItem<StudioTab>> = [
  { id: 'blueprint', label: 'Architecture & Spec', icon: Sparkles },
  { id: 'walkthrough', label: 'Clone vs Production', icon: GitCompare },
  { id: 'builder', label: 'Checklist & Repo Audit', icon: ShieldCheck },
  { id: 'context', label: 'Grill Qs & Notes', icon: Briefcase },
];

export function RoleStudioModal({
  track,
  milestone,
  progress,
  capstoneSubmission,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onBack,
  onMilestoneUpdated,
  onCapstoneVerified,
}: {
  track: RoleTrackDefinition;
  milestone: RoleMilestone;
  progress?: UserRoleMilestoneProgress;
  capstoneSubmission: UserRoleCapstoneSubmission | null;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onBack: () => void;
  onMilestoneUpdated: (updated: UserRoleMilestoneProgress) => void;
  onCapstoneVerified: (sub: UserRoleCapstoneSubmission) => void;
}) {
  const [tab, setTab] = useState<StudioTab>(
    milestone.milestone_type === 'capstone_audit' ? 'builder' : 'blueprint'
  );
  const [hintsUsed, setHintsUsed] = useState(progress?.hints_used ?? 0);

  return (
    <UnifiedStudioShell
      dialogLabel={`Role specialization studio: ${milestone.title}`}
      backLabel={`Back to ${track.title}`}
      onBack={onBack}
      title={`Week ${milestone.week_number} • ${milestone.title}`}
      hasPrev={hasPrev}
      hasNext={hasNext}
      onPrev={onPrev}
      onNext={onNext}
      prevAriaLabel="Previous week"
      nextAriaLabel="Next week"
      navItems={NAV_ITEMS}
      activeNav={tab}
      onSelectNav={setTab}
    >
      {tab === 'blueprint' && (
        <Tab1ArchitectureBlueprint
          track={track}
          milestone={milestone}
          onLaunchBuilder={() => setTab('builder')}
        />
      )}
      {tab === 'walkthrough' && (
        <Tab2ProductionWalkthrough
          milestone={milestone}
          hintsUsed={hintsUsed}
          onRevealHint={setHintsUsed}
        />
      )}
      {tab === 'builder' && (
        <Tab3MilestoneAndRepoAuditor
          track={track}
          milestone={milestone}
          progress={progress}
          capstoneSubmission={capstoneSubmission}
          hintsUsed={hintsUsed}
          onMilestoneUpdated={onMilestoneUpdated}
          onCapstoneVerified={onCapstoneVerified}
        />
      )}
      {tab === 'context' && (
        <Tab4RecruiterGrillContext
          track={track}
          milestone={milestone}
          progress={progress}
          onMilestoneUpdated={onMilestoneUpdated}
        />
      )}
    </UnifiedStudioShell>
  );
}

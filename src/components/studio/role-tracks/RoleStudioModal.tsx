'use client';

import { useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  GitCompare,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type {
  RoleMilestone,
  RoleTrackDefinition,
  UserRoleCapstoneSubmission,
  UserRoleMilestoneProgress,
} from '@/modules/role-tracks/types';
import { Tab1ArchitectureBlueprint } from './Tab1ArchitectureBlueprint';
import { Tab2ProductionWalkthrough } from './Tab2ProductionWalkthrough';
import { Tab3MilestoneAndRepoAuditor } from './Tab3MilestoneAndRepoAuditor';
import { Tab4RecruiterGrillContext } from './Tab4RecruiterGrillContext';

type StudioTab = 'blueprint' | 'walkthrough' | 'builder' | 'context';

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

  const navItems: Array<{ id: StudioTab; label: string; icon: typeof Sparkles }> = [
    { id: 'blueprint', label: 'Architecture & Spec', icon: Sparkles },
    { id: 'walkthrough', label: 'Clone vs Production', icon: GitCompare },
    { id: 'builder', label: 'Checklist & Repo Audit', icon: ShieldCheck },
    { id: 'context', label: 'Grill Qs & Notes', icon: Briefcase },
  ];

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
            Back to {track.title}
          </button>
          <div className="hidden h-4 w-px bg-slate-200 sm:block" />
          <div className="truncate">
            <span className="text-xs font-bold text-slate-900">
              Week {milestone.week_number} • {milestone.title}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={onPrev}
            aria-label="Previous week"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={!hasNext}
            onClick={onNext}
            aria-label="Next week"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <aside className="flex shrink-0 gap-1 overflow-x-auto border-b border-slate-200 bg-white p-2.5 md:w-56 md:flex-col md:border-r md:border-b-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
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
        </main>
      </div>
    </div>
  );
}

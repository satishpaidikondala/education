'use client';

import { useEffect, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Layers,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { getProgressionLevelForProblem } from '@/modules/core-cs/data/pillars';
import type {
  CoreCsProblem,
  CoreCsSqlSchema,
  UserCoreCsProgress,
} from '@/modules/core-cs/types';
import {
  UnifiedStudioShell,
  type StudioNavItem,
} from '@/components/shared/UnifiedStudioShell';
import { Tab1ConceptLmnCard } from './studio-tabs/Tab1ConceptLmnCard';
import { Tab2WalkthroughDiff } from './studio-tabs/Tab2WalkthroughDiff';
import { Tab3GitDagSandbox } from './studio-tabs/Tab3GitDagSandbox';
import { Tab3OopsEditor } from './studio-tabs/Tab3OopsEditor';
import { Tab3ScenarioDrill } from './studio-tabs/Tab3ScenarioDrill';
import { Tab3SqlArena } from './studio-tabs/Tab3SqlArena';
import { Tab4InterviewContext } from './studio-tabs/Tab4InterviewContext';

export type CoreCsStudioTab = 'concept' | 'walkthrough' | 'sandbox' | 'context';

export function CoreCsStudioModal({
  problem,
  schema,
  progress,
  initialTab = 'concept',
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onBack,
  onOpenLmnDrawer,
  onProgressUpdated,
}: {
  problem: CoreCsProblem;
  schema: CoreCsSqlSchema | null;
  progress?: UserCoreCsProgress;
  initialTab?: CoreCsStudioTab;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onBack: () => void;
  onOpenLmnDrawer: () => void;
  onProgressUpdated: (updated: UserCoreCsProgress) => void;
}) {
  const [tab, setTab] = useState<CoreCsStudioTab>(initialTab);
  const [hintsUsed, setHintsUsed] = useState(progress?.hints_used ?? 0);

  useEffect(() => {
    setHintsUsed(progress?.hints_used ?? 0);
  }, [problem.problem_id, progress?.hints_used]);

  const progression = getProgressionLevelForProblem(problem);

  const handleSaveNotes = async (personalNotes: string) => {
    const resp = await fetch('/api/v1/core-cs/drills/submit', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ problemId: problem.problem_id, personalNotes }),
    });
    const data = await resp.json();
    if (!resp.ok) {
      throw new Error(data.error ?? 'Failed to save personal notes.');
    }
    if (data.progress) {
      onProgressUpdated(data.progress as UserCoreCsProgress);
    }
  };

  const statusBadge =
    progress?.status === 'mastered'
      ? {
          label: 'Mastered',
          cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/25',
        }
      : progress?.status === 'passed_with_hint'
        ? {
            label: 'Passed w/ Hint',
            cls: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/25',
          }
        : progress?.status === 'needs_revision'
          ? {
              label: 'Needs Review',
              cls: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-400/25',
            }
          : null;

  const sandboxLabel =
    problem.sandbox_type === 'multi_engine_sql'
      ? 'Live SQL Arena'
      : problem.sandbox_type === 'judge0_oops'
        ? 'OOP Code Arena'
        : problem.sandbox_type === 'git_dag_cli'
          ? 'Git DAG CLI'
          : 'Scenario Solver';

  const navItems: ReadonlyArray<StudioNavItem<CoreCsStudioTab>> = [
    { id: 'concept', label: 'Concept & Guide', icon: Sparkles },
    { id: 'walkthrough', label: 'Naive vs Optimal', icon: Layers },
    { id: 'sandbox', label: sandboxLabel, icon: Terminal },
    { id: 'context', label: 'Interview & Notes', icon: Briefcase },
  ];

  return (
    <UnifiedStudioShell
      dialogLabel={`Core CS studio: ${problem.topic}`}
      backLabel="Back to Track 04"
      onBack={onBack}
      title={problem.topic}
      leadingBadge={
        <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-indigo-500/15 dark:text-indigo-300">
          {problem.domain}
        </span>
      }
      badges={
        <span className="hidden rounded bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 sm:inline dark:bg-white/5 dark:text-slate-300">
          {progression}
        </span>
      }
      hasPrev={hasPrev}
      hasNext={hasNext}
      onPrev={onPrev}
      onNext={onNext}
      prevAriaLabel="Previous problem"
      nextAriaLabel="Next problem"
      navItems={navItems}
      activeNav={tab}
      onSelectNav={setTab}
      headerActions={
        <>
          {statusBadge && (
            <span
              className={`hidden rounded-md border px-2 py-0.5 text-[11px] font-bold sm:inline ${statusBadge.cls}`}
            >
              {statusBadge.label}
            </span>
          )}
          <button
            type="button"
            onClick={onOpenLmnDrawer}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <BookOpen className="h-3.5 w-3.5 text-blue-600 dark:text-indigo-400" />
            Pillar Handbook
          </button>
        </>
      }
    >
      {tab === 'concept' && (
        <Tab1ConceptLmnCard
          problem={problem}
          schema={schema}
          onStartSandbox={() => setTab('sandbox')}
          onOpenWalkthrough={() => setTab('walkthrough')}
        />
      )}

      {tab === 'walkthrough' && (
        <Tab2WalkthroughDiff
          problem={problem}
          hintsUsed={hintsUsed}
          onRevealHint={setHintsUsed}
          onStartSandbox={() => setTab('sandbox')}
        />
      )}

      {tab === 'sandbox' && (
        <>
          {problem.sandbox_type === 'multi_engine_sql' &&
            (schema ? (
              <Tab3SqlArena
                problem={problem}
                schema={schema}
                progress={progress}
                hintsUsed={hintsUsed}
                onProgressUpdated={onProgressUpdated}
              />
            ) : (
              <div className="mx-auto max-w-3xl p-6">
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-xs font-semibold text-amber-900 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-200">
                  Schema dataset for this SQL module is unavailable.
                </div>
              </div>
            ))}
          {problem.sandbox_type === 'judge0_oops' && (
            <Tab3OopsEditor
              problem={problem}
              progress={progress}
              hintsUsed={hintsUsed}
              onProgressUpdated={onProgressUpdated}
            />
          )}
          {problem.sandbox_type === 'git_dag_cli' && (
            <Tab3GitDagSandbox
              problem={problem}
              hintsUsed={hintsUsed}
              onProgressUpdated={onProgressUpdated}
            />
          )}
          {problem.sandbox_type === 'scenario_drill' && (
            <Tab3ScenarioDrill
              problem={problem}
              hintsUsed={hintsUsed}
              onProgressUpdated={onProgressUpdated}
            />
          )}
        </>
      )}

      {tab === 'context' && (
        <Tab4InterviewContext
          problem={problem}
          initialNotes={progress?.personal_notes ?? ''}
          onSaveNotes={handleSaveNotes}
        />
      )}
    </UnifiedStudioShell>
  );
}

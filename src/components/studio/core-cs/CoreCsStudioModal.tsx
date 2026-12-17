'use client';

import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  ChevronLeft,
  ChevronRight,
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
import { Tab1ConceptLmnCard } from './Tab1ConceptLmnCard';
import { Tab2WalkthroughDiff } from './Tab2WalkthroughDiff';
import { Tab3GitDagSandbox } from './Tab3GitDagSandbox';
import { Tab3OopsEditor } from './Tab3OopsEditor';
import { Tab3ScenarioDrill } from './Tab3ScenarioDrill';
import { Tab3SqlArena } from './Tab3SqlArena';
import { Tab4InterviewContext } from './Tab4InterviewContext';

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
      ? { label: 'Mastered', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
      : progress?.status === 'passed_with_hint'
        ? { label: 'Passed w/ Hint', cls: 'bg-amber-50 text-amber-800 border-amber-200' }
        : progress?.status === 'needs_revision'
          ? { label: 'Needs Review', cls: 'bg-rose-50 text-rose-700 border-rose-200' }
          : null;

  const sandboxLabel =
    problem.sandbox_type === 'multi_engine_sql'
      ? 'Live SQL Arena'
      : problem.sandbox_type === 'judge0_oops'
        ? 'OOP Code Arena'
        : problem.sandbox_type === 'git_dag_cli'
          ? 'Git DAG CLI'
          : 'Scenario Solver';

  const navItems: Array<{
    id: CoreCsStudioTab;
    label: string;
    icon: typeof Sparkles;
  }> = [
    { id: 'concept', label: 'Concept & Guide', icon: Sparkles },
    { id: 'walkthrough', label: 'Naive vs Optimal', icon: Layers },
    { id: 'sandbox', label: sandboxLabel, icon: Terminal },
    { id: 'context', label: 'Interview & Notes', icon: Briefcase },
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
            Back to Track 04
          </button>
          <div className="hidden h-4 w-px bg-slate-200 sm:block" />
          <div className="flex items-center gap-2 truncate">
            <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
              {problem.domain}
            </span>
            <span className="hidden rounded bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 sm:inline">
              {progression}
            </span>
            <span className="truncate text-xs font-bold text-slate-900">
              {problem.topic}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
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
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <BookOpen className="h-3.5 w-3.5 text-blue-600" />
            Pillar Handbook
          </button>
          <button
            type="button"
            disabled={!hasPrev}
            onClick={onPrev}
            aria-label="Previous problem"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={!hasNext}
            onClick={onNext}
            aria-label="Next problem"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <aside className="flex shrink-0 gap-1 overflow-x-auto border-b border-slate-200 bg-white p-2.5 md:w-52 md:flex-col md:border-r md:border-b-0">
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
                <Icon
                  className={`h-4 w-4 ${active ? 'text-blue-600' : 'text-slate-400'}`}
                />
                {item.label}
              </button>
            );
          })}
        </aside>

        <main className="min-h-0 flex-1 overflow-y-auto">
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
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-xs font-semibold text-amber-900">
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
        </main>
      </div>
    </div>
  );
}

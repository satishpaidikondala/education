'use client';

import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Database,
  Layers,
  Lightbulb,
  Sparkles,
  Terminal,
  Workflow,
} from 'lucide-react';
import { getProgressionLevelForProblem } from '@/modules/core-cs/data/pillars';
import type { CoreCsProblem, CoreCsSqlSchema } from '@/modules/core-cs/types';
import { CoreCsMarkdown, renderInlineMarkdown } from './CoreCsMarkdown';

export function Tab1ConceptLmnCard({
  problem,
  schema,
  onStartSandbox,
  onOpenWalkthrough,
}: {
  problem: CoreCsProblem;
  schema: CoreCsSqlSchema | null;
  onStartSandbox: () => void;
  onOpenWalkthrough?: () => void;
}) {
  const progression = getProgressionLevelForProblem(problem);
  const levelBadgeClass =
    progression === 'Foundation'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : progression === 'Core'
        ? 'bg-blue-50 text-blue-700 border-blue-200'
        : 'bg-indigo-50 text-indigo-700 border-indigo-200';

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
            {problem.domain}
          </span>
          <span
            className={`rounded-md border px-2.5 py-1 text-xs font-bold ${levelBadgeClass}`}
          >
            {progression}
          </span>
          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            {problem.benchmark_source_style}
          </span>
          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
            {problem.difficulty}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenWalkthrough && (
            <button
              type="button"
              onClick={onOpenWalkthrough}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Layers className="h-3.5 w-3.5 text-slate-500" />
              Walkthrough &amp; Hints
            </button>
          )}
          <button
            type="button"
            onClick={onStartSandbox}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
          >
            <Terminal className="h-3.5 w-3.5" />
            Practice in Interactive Sandbox
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* 3-Second Interview Hook */}
      <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-blue-800">
          <Sparkles className="h-4 w-4" />
          3-Second Core Intuition &amp; Interview Hook
        </div>
        <p className="mt-2 text-sm font-medium leading-relaxed text-slate-900">
          {problem.interview_hook}
        </p>
      </div>

      {/* Real-World Analogy */}
      {problem.real_world_analogy && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-amber-800">
            <Lightbulb className="h-4 w-4 text-amber-600" />
            Real-World Mental Model
          </div>
          <div className="mt-2">
            <CoreCsMarkdown content={problem.real_world_analogy} />
          </div>
        </div>
      )}

      {/* Rich Structured Concept Notes */}
      {problem.concept_explanation_md && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
            <BookOpen className="h-4 w-4 text-blue-600" />
            Concept Breakdown: {problem.topic}
          </div>
          <CoreCsMarkdown content={problem.concept_explanation_md} />
        </div>
      )}

      {/* ASCII Flow / Memory / Topology Diagram */}
      {problem.concept_diagram && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
            <Workflow className="h-4 w-4 text-indigo-600" />
            Visual Flow &amp; Architecture Diagram
          </div>
          <pre className="overflow-x-auto rounded-xl border border-slate-300 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-emerald-300">
            {problem.concept_diagram}
          </pre>
        </div>
      )}

      {/* Key Terms */}
      {problem.key_terms && problem.key_terms.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
            Essential Definitions &amp; Key Terms
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {problem.key_terms.map((kt) => (
              <div
                key={kt.term}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5"
              >
                <p className="text-xs font-bold text-slate-900">{kt.term}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {renderInlineMarkdown(kt.definition)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step-by-Step Worked Example */}
      {problem.worked_example_md && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Step-by-Step Worked Example
          </div>
          <CoreCsMarkdown content={problem.worked_example_md} />
        </div>
      )}

      {/* Common Mistakes */}
      {problem.common_mistakes && problem.common_mistakes.length > 0 && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-rose-800">
            <AlertTriangle className="h-4 w-4 text-rose-600" />
            Common Traps &amp; Mistakes to Avoid
          </div>
          <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-rose-900">
            {problem.common_mistakes.map((mistake, idx) => (
              <li key={idx}>{renderInlineMarkdown(mistake)}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Challenge Prompt */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
          Practice Challenge Prompt
        </h3>
        <h4 className="mt-1.5 text-base font-bold text-slate-900">{problem.topic}</h4>
        <div className="mt-2">
          <CoreCsMarkdown content={problem.prompt_text} />
        </div>
      </div>

      {/* LMN Card */}
      {problem.lmn_summary_md && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
            Last-Minute Revision Cheat-Card
          </h3>
          <CoreCsMarkdown content={problem.lmn_summary_md} />
        </div>
      )}

      {schema && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
              <Database className="h-4 w-4 text-blue-600" />
              Relational Schema: {schema.title}
            </div>
            <button
              type="button"
              onClick={onStartSandbox}
              className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
            >
              Open in Live SQL Arena
            </button>
          </div>
          <p className="mt-1 text-xs text-slate-500">{schema.description}</p>
          <pre className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs text-slate-800">
            {schema.ddl_sql}
          </pre>
          {Object.keys(schema.sample_dataset.tables).length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
              {Object.entries(schema.sample_dataset.tables).map(([tbl, rows]) => (
                <span
                  key={tbl}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-slate-700"
                >
                  {tbl} ({rows.length} sample rows)
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

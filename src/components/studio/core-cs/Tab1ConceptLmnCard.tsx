'use client';

import { ArrowRight, Database, Sparkles, Terminal } from 'lucide-react';
import type { CoreCsProblem, CoreCsSqlSchema } from '@/modules/core-cs/types';

export function Tab1ConceptLmnCard({
  problem,
  schema,
  onStartSandbox,
}: {
  problem: CoreCsProblem;
  schema: CoreCsSqlSchema | null;
  onStartSandbox: () => void;
}) {
  return (
    <div className="mx-auto max-w-4xl space-y-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
            {problem.domain}
          </span>
          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            {problem.benchmark_source_style}
          </span>
          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
            {problem.difficulty}
          </span>
        </div>

        <button
          type="button"
          onClick={onStartSandbox}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
        >
          <Terminal className="h-3.5 w-3.5" />
          Open Interactive Sandbox
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* 3-Second Interview Hook */}
      <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-blue-800">
          <Sparkles className="h-4 w-4" />
          3-Second Interview Hook
        </div>
        <p className="mt-2 text-sm font-medium leading-relaxed text-slate-900">
          {problem.interview_hook}
        </p>
      </div>

      {/* Problem Specification */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
          Challenge Prompt
        </h3>
        <h4 className="mt-1.5 text-base font-bold text-slate-900">{problem.topic}</h4>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
          {problem.prompt_text}
        </p>
      </div>

      {/* LMN Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
          Last-Minute Revision Summary
        </h3>
        <pre className="mt-2 whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700">
          {problem.lmn_summary_md}
        </pre>
      </div>

      {schema && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
            <Database className="h-4 w-4 text-blue-600" />
            Relational Schema: {schema.title}
          </div>
          <p className="mt-1 text-xs text-slate-500">{schema.description}</p>
          <pre className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs text-slate-800">
            {schema.ddl_sql}
          </pre>
        </div>
      )}
    </div>
  );
}

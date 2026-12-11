import { Briefcase } from 'lucide-react';
import type { ProblemRecord } from '@shared/types';
import { StateVisualizer } from '../StateVisualizer';

export function Tab1ProblemPattern({ problem }: { problem: ProblemRecord }) {
  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
          Pattern Recognition Trigger
        </p>
        <p className="mt-1 text-sm font-medium text-slate-900">{problem.pattern_trigger}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Problem Statement
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{problem.description}</p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Key Concept
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {problem.concept_summary}
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Examples
            </h4>
            {problem.examples.map((ex, i) => (
              <div
                key={i}
                className="rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs"
              >
                <div className="text-slate-700">Input: {ex.input}</div>
                <div className="mt-1 font-semibold text-blue-700">Output: {ex.output}</div>
                {ex.explanation && (
                  <div className="mt-1 font-sans text-slate-500">{ex.explanation}</div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <StateVisualizer visualizerType={problem.visualizer_type} />

          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Briefcase className="h-3.5 w-3.5 text-blue-600" />
              Constraints &amp; Bounds
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-5 font-mono text-[11px] text-slate-600">
              {problem.constraints.map((c, idx) => (
                <li key={idx}>{c}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

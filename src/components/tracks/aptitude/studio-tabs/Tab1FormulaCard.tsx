'use client';

import { ArrowRight, Clock, Sparkles, Zap } from 'lucide-react';
import type { AptitudeQuestion } from '@/modules/aptitude/types';
import { DiChartBlock } from '../tools/DiChartBlock';

interface Tab1FormulaCardProps {
  question: AptitudeQuestion;
  onStartArena: () => void;
}

export function Tab1FormulaCard({ question, onStartArena }: Tab1FormulaCardProps) {
  return (
    <div className="mx-auto max-w-4xl space-y-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
            {question.category}
          </span>
          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            {question.topic}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 tabular-nums">
            <Clock className="h-3.5 w-3.5" />
            Target Pace: &le; {question.target_time_sec}s
          </span>
        </div>

        <button
          type="button"
          onClick={onStartArena}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
        >
          <Zap className="h-3.5 w-3.5" />
          Jump to Timed Speed Arena
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* 3-Second Recognition Cue */}
      <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-blue-700">
          <Sparkles className="h-4 w-4" />
          3-Second Pattern Recognition Cue
        </div>
        <p className="mt-2 text-sm font-medium leading-relaxed text-slate-900">
          {question.recognition_cue}
        </p>
      </div>

      {/* Problem Preview */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
          Question Prompt Preview
        </h3>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-900">
          {question.question_text}
        </p>
        {question.di_passage_or_chart && (
          <div className="mt-4">
            <DiChartBlock config={question.di_passage_or_chart} />
          </div>
        )}
      </div>

      {/* Core Formula Notes */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
          Core Formula & Unit Rules
        </h3>
        <pre className="mt-2 whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700">
          {question.formula_notes_md || 'Apply standard ratio/constraint checks before calculation.'}
        </pre>
      </div>
    </div>
  );
}

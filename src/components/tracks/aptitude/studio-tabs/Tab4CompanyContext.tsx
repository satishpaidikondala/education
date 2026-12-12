'use client';

import { useState } from 'react';
import { AlertCircle, Briefcase, Eye, Lightbulb, Puzzle } from 'lucide-react';
import type { AptitudeQuestion, InterviewPuzzle } from '@/modules/aptitude/types';

interface Tab4CompanyContextProps {
  question: AptitudeQuestion;
  linkedPuzzle: InterviewPuzzle | null;
}

export function Tab4CompanyContext({ question, linkedPuzzle }: Tab4CompanyContextProps) {
  const [showPuzzleHint, setShowPuzzleHint] = useState(false);
  const [showPuzzleSolution, setShowPuzzleSolution] = useState(false);

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-6">
      {/* Company Tags & Exam Alerts */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
          <Briefcase className="h-4 w-4 text-blue-600" />
          Recruiter Blueprint & Exam Pattern Notes
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {question.company_tags.map((tag) => (
            <span
              key={tag}
              className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-4 space-y-2 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900">
          <div className="flex items-center gap-1.5 font-bold">
            <AlertCircle className="h-4 w-4 text-amber-600" />
            Placement Testing Guardrails
          </div>
          {question.question_format === 'fub' ? (
            <p>
              <strong>Fill-Up-the-Box (FUB) Alert:</strong> No negative marking options to eliminate by plugging! Verify rounding strictly to 2 decimals or simple fractions before locking your response.
            </p>
          ) : (
            <p>
              <strong>Non-Revisitable Navigation Alert:</strong> In TCS NQT and Infosys sectional tests, once you submit or advance past a question you cannot return. Use the 45s checkpoint before guessing or skipping.
            </p>
          )}
        </div>
      </div>

      {/* Linked 1-on-1 Interview Puzzle */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
          <Puzzle className="h-4 w-4 text-indigo-600" />
          Linked 1-on-1 Technical Interview Puzzle
        </div>

        {linkedPuzzle ? (
          <div className="mt-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-slate-900">{linkedPuzzle.title}</h4>
              <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                {linkedPuzzle.category} • {linkedPuzzle.difficulty}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-slate-700">
              {linkedPuzzle.problem_statement}
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowPuzzleHint((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
              >
                <Lightbulb className="h-3.5 w-3.5" />
                {showPuzzleHint ? 'Hide Hint' : 'Reveal Interview Hint'}
              </button>
              <button
                type="button"
                onClick={() => setShowPuzzleSolution((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <Eye className="h-3.5 w-3.5" />
                {showPuzzleSolution ? 'Hide Solution' : 'Reveal Solution'}
              </button>
            </div>

            {showPuzzleHint && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
                <strong>Hint:</strong> {linkedPuzzle.hint_text}
              </div>
            )}

            {showPuzzleSolution && (
              <pre className="whitespace-pre-wrap rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 font-sans text-xs leading-relaxed text-slate-800">
                {linkedPuzzle.solution_md}
              </pre>
            )}
          </div>
        ) : (
          <p className="mt-2 text-xs text-slate-500">
            No interview puzzle is linked to this drill. Browse all 25 classic 1-on-1 puzzles inside the Cheat Sheets &amp; Puzzles Vault.
          </p>
        )}
      </div>
    </div>
  );
}

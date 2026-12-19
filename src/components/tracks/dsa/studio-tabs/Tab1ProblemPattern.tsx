'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownToLine,
  BookOpen,
  Briefcase,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Gauge,
  HelpCircle,
  Layers,
  Lightbulb,
  ListChecks,
  Play,
} from 'lucide-react';
import type { ProblemRecord, ProblemStatus, SupportedLanguage } from '@shared/types';
import { getEvolutionChainForProblem } from '@/modules/dsa/data/evolution-chains';
import { StateVisualizer } from '../StateVisualizer';

export type ApproachTier = 'brute' | 'better' | 'optimal';

interface Tab1ProblemPatternProps {
  problem: ProblemRecord;
  status?: ProblemStatus;
  section?: 'description' | 'editorial' | 'solutions' | 'all';
  preferredLang?: SupportedLanguage;
  onChangePreferredLang?: (lang: SupportedLanguage) => void;
  approachTier?: ApproachTier;
  onChangeApproachTier?: (tier: ApproachTier) => void;
  selectedAlgoStepIdx?: number | null;
  onSelectAlgoStep?: (idx: number) => void;
  onRequestVisualizer?: () => void;
  onLoadIntoEditor?: (snippet: string, lang: SupportedLanguage) => void;
  onSelectProblem?: (problemId: string) => void;
}

const APPROACH_LABELS: Array<{ id: ApproachTier; label: string }> = [
  { id: 'brute', label: 'Brute Force' },
  { id: 'better', label: 'Better' },
  { id: 'optimal', label: 'Optimal' },
];

const LANG_TABS: Array<{ id: SupportedLanguage; label: string }> = [
  { id: 'python', label: 'Python' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'cpp', label: 'C++' },
  { id: 'java', label: 'Java' },
];

function summarizeConstraintScale(
  constraints: string[],
  bruteTime: string,
  optimalTime: string
): string | null {
  const joined = constraints.join(' ');
  const expMatch = joined.match(/10\^(\d+)/);
  if (!expMatch) return null;
  const exp = Number(expMatch[1]);
  if (Number.isNaN(exp) || exp < 3) return null;
  const isQuadraticBrute = /N\^2|N\^3|2\^N|N!/i.test(bruteTime);
  const verdict =
    exp >= 5 && isQuadraticBrute
      ? 'Brute risks TLE under 10^8 ops/sec budget -> optimize below O(N^2)'
      : `Input up to 10^${exp} -> target ${optimalTime}`;
  return `At N <= 10^${exp}: ${verdict}`;
}

export function Tab1ProblemPattern({
  problem,
  status = 'unsolved',
  section = 'all',
  preferredLang = 'python',
  onChangePreferredLang,
  approachTier: controlledTier,
  onChangeApproachTier,
  selectedAlgoStepIdx = null,
  onSelectAlgoStep,
  onRequestVisualizer,
  onLoadIntoEditor,
  onSelectProblem,
}: Tab1ProblemPatternProps) {
  const evolutionChain = getEvolutionChainForProblem(problem.problem_id);
  const alreadyAttempted =
    status === 'solved_independently' ||
    status === 'solved_with_hint' ||
    status === 'needs_revision';

  const [internalTier, setInternalTier] = useState<ApproachTier>('optimal');
  const [snippetLang, setSnippetLang] = useState<SupportedLanguage>(preferredLang);
  const [revealPatternCue, setRevealPatternCue] = useState<boolean>(alreadyAttempted);
  const [revealCode, setRevealCode] = useState<boolean>(alreadyAttempted);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const approachTier = controlledTier ?? internalTier;
  const setApproachTier = (next: ApproachTier) => {
    setInternalTier(next);
    onChangeApproachTier?.(next);
  };

  useEffect(() => {
    setSnippetLang(preferredLang);
  }, [preferredLang]);

  useEffect(() => {
    setRevealPatternCue(alreadyAttempted);
    setRevealCode(alreadyAttempted);
  }, [problem.problem_id, alreadyAttempted]);

  const activeApproach = problem.approaches[approachTier];

  const availableLangs = useMemo(
    () =>
      LANG_TABS.filter((lang) => {
        const snippet = activeApproach.code[lang.id];
        return Boolean(snippet && snippet.trim().length > 0);
      }),
    [activeApproach.code]
  );

  const resolvedLang = availableLangs.some((l) => l.id === snippetLang)
    ? snippetLang
    : availableLangs[0]?.id;
  const activeSnippet = resolvedLang ? activeApproach.code[resolvedLang] : undefined;

  const constraintInsight = useMemo(
    () =>
      summarizeConstraintScale(
        problem.constraints,
        problem.approaches.brute.time,
        problem.approaches.optimal.time
      ),
    [problem.constraints, problem.approaches.brute.time, problem.approaches.optimal.time]
  );

  const handleCopyCode = async () => {
    if (!activeSnippet || typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(activeSnippet);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // ignore clipboard write errors
    }
  };

  const showDescription = section === 'all' || section === 'description';
  const showEditorial = section === 'all' || section === 'editorial';
  const showSolutions = section === 'all' || section === 'solutions';

  return (
    <div className="space-y-4">
      {showDescription && (
        <>
          {/* Problem Statement + Inline Active Recall Pattern Cue */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#0F1624]">
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-800 dark:text-slate-100">
              {problem.description}
            </p>

            {/* Compact Pattern Cue Toggle Chip (Replaces giant distracting banner) */}
            <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-[#0B101B]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>Pattern Cue &amp; Invariant</span>
                </div>
                <button
                  type="button"
                  onClick={() => setRevealPatternCue((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                >
                  {revealPatternCue ? (
                    <>
                      <EyeOff className="h-3 w-3" />
                      Hide Cue
                    </>
                  ) : (
                    <>
                      <Eye className="h-3 w-3" />
                      Reveal Cue
                    </>
                  )}
                </button>
              </div>

              {revealPatternCue ? (
                <div className="mt-2 space-y-1.5 border-t border-slate-200/70 pt-2 text-xs dark:border-white/10">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {problem.pattern_trigger}
                  </p>
                  <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                    {problem.concept_summary}
                  </p>
                </div>
              ) : (
                <p className="mt-1.5 text-[11.5px] text-slate-500 dark:text-slate-400">
                  Read examples and constraints below first, predict the pattern &amp; complexity target, then reveal.
                </p>
              )}
            </div>
          </div>

          {/* Worked Examples */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#0F1624]">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Examples
            </h3>
            <div className="mt-2.5 space-y-2.5">
              {problem.examples.map((ex, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-slate-200/90 bg-slate-50/70 p-3 font-mono text-xs dark:border-white/10 dark:bg-[#0B101B]"
                >
                  <div className="text-[10px] font-sans font-bold uppercase tracking-wider text-slate-400">
                    Example {i + 1}
                  </div>
                  <div className="mt-1 text-slate-800 dark:text-slate-200">
                    <span className="font-semibold text-slate-400">Input: </span>
                    {ex.input}
                  </div>
                  <div className="mt-0.5 font-semibold text-blue-700 dark:text-blue-300">
                    <span className="text-slate-400">Output: </span>
                    {ex.output}
                  </div>
                  {ex.explanation && (
                    <div className="mt-1.5 font-sans text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Explanation:{' '}
                      </span>
                      {ex.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {problem.constraints.length > 0 && (
              <div className="mt-3.5 border-t border-slate-100 pt-3 dark:border-white/10">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <ListChecks className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                  Constraints
                </div>
                <ul className="mt-2 list-disc space-y-1 pl-5 font-mono text-xs text-slate-600 dark:text-slate-300">
                  {problem.constraints.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
                {constraintInsight && (
                  <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-blue-200/70 bg-blue-50/50 px-2.5 py-1.5 text-[11px] font-medium text-blue-900 dark:border-blue-400/20 dark:bg-blue-500/10 dark:text-blue-200">
                    <Gauge className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                    <span>{constraintInsight}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Interview Context & Pattern Evolution Ladder */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#0F1624]">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Briefcase className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              Company Follow-Ups &amp; Progression
            </div>

            {problem.company_tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {problem.company_tags.map((company) => (
                  <span
                    key={company}
                    className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                  >
                    {company}
                  </span>
                ))}
              </div>
            )}

            <p className="mt-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              {problem.interview_followup}
            </p>

            {problem.interview_variations.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px] text-slate-600 dark:text-slate-400">
                {problem.interview_variations.map((v, idx) => (
                  <li key={idx}>{v}</li>
                ))}
              </ul>
            )}

            {evolutionChain && (
              <div className="mt-3.5 border-t border-slate-100 pt-3 dark:border-white/10">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5" />
                    Pattern Evolution Ladder
                  </span>
                  <span className="text-[10px] font-medium normal-case tracking-normal text-slate-400">
                    {evolutionChain.familyTitle}
                  </span>
                </div>
                <div className="mt-2 space-y-1.5">
                  {evolutionChain.steps.map((step, idx) => {
                    const isCurrent = step.problemId === problem.problem_id;
                    return (
                      <button
                        key={step.problemId}
                        type="button"
                        disabled={!onSelectProblem || isCurrent}
                        onClick={() => onSelectProblem?.(step.problemId)}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                          isCurrent
                            ? 'border-blue-500 bg-blue-50/70 dark:border-blue-400/60 dark:bg-blue-500/15'
                            : 'border-slate-200 bg-slate-50/60 hover:border-blue-300 hover:bg-white dark:border-white/10 dark:bg-[#0B101B]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {idx + 1}. {step.label}
                          </div>
                          <div className="line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
                            {step.invariantShift}
                          </div>
                        </div>
                        <span className="shrink-0 text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                          {isCurrent ? 'Current' : 'Open →'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {showEditorial && (
        <>
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#0F1624]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-white/10">
              <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs dark:border-white/10 dark:bg-[#0B101B]">
                {APPROACH_LABELS.map((item) => {
                  const active = approachTier === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setApproachTier(item.id)}
                      className={`rounded-md px-2.5 py-1 font-semibold transition ${
                        active
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {onRequestVisualizer && (
                <button
                  type="button"
                  onClick={onRequestVisualizer}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 dark:border-blue-400/30 dark:bg-blue-500/15 dark:text-blue-200"
                >
                  <Play className="h-3 w-3" />
                  <span>Sync Dry-Run Visualizer</span>
                </button>
              )}
            </div>

            {/* Approach Mental Model */}
            <div className="mt-3.5">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Approach &amp; Invariant
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                {activeApproach.approachProse ?? activeApproach.summary}
              </p>
            </div>

            {/* Clickable Numbered Algorithm Steps */}
            {activeApproach.algorithmSteps && activeApproach.algorithmSteps.length > 0 && (
              <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-[#0B101B]">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                    <BookOpen className="h-3.5 w-3.5" />
                    Step-by-Step Algorithm
                  </span>
                  {onSelectAlgoStep && (
                    <span className="text-[10px] font-medium text-slate-400">
                      Click step to jump visualizer
                    </span>
                  )}
                </div>
                <ol className="mt-2 space-y-1.5">
                  {activeApproach.algorithmSteps.map((stepText, idx) => {
                    const isActive = selectedAlgoStepIdx === idx;
                    return (
                      <li key={idx}>
                        <button
                          type="button"
                          onClick={() => onSelectAlgoStep?.(idx)}
                          className={`flex w-full items-start gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs leading-relaxed transition ${
                            isActive
                              ? 'border-l-2 border-blue-600 bg-blue-50 font-semibold text-blue-900 dark:bg-blue-500/15 dark:text-blue-100'
                              : 'text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-white/[0.04]'
                          }`}
                        >
                          <span className="shrink-0 font-mono font-bold text-blue-600 dark:text-blue-400">
                            {idx + 1}.
                          </span>
                          <span>{stepText}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}

            {/* Complexity Proof Cards */}
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="font-mono text-xs font-bold text-blue-700 dark:text-blue-300">
                  Time: {activeApproach.time}
                </div>
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                  {activeApproach.timeReason ?? activeApproach.summary}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                  Space: {activeApproach.space}
                </div>
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                  {activeApproach.spaceReason ??
                    'Auxiliary structures excluding input array and output allocation.'}
                </p>
              </div>
            </div>
          </div>

          {section === 'all' && (
            <StateVisualizer
              visualizerType={problem.visualizer_type}
              patternTag={problem.pattern_tag}
              problemTitle={problem.title}
              examples={problem.examples}
              algorithmSteps={activeApproach.algorithmSteps}
              bruteTime={problem.approaches.brute.time}
              optimalTime={problem.approaches.optimal.time}
            />
          )}

          {/* Concept FAQs */}
          {problem.faqs && problem.faqs.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#0F1624]">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <HelpCircle className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                Concept FAQs &amp; Misconceptions
              </div>
              <div className="mt-2.5 space-y-2">
                {problem.faqs.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div
                      key={idx}
                      className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50/70 dark:border-white/10 dark:bg-[#0B101B]"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-semibold text-slate-800 transition hover:bg-slate-100/70 dark:text-slate-100 dark:hover:bg-white/[0.04]"
                      >
                        <span>{faq.question}</span>
                        {isOpen ? (
                          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="border-t border-slate-200/70 px-3 py-2 text-xs leading-relaxed text-slate-600 dark:border-white/10 dark:text-slate-300">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {showSolutions && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#0F1624]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-white/10">
            <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs dark:border-white/10 dark:bg-[#0B101B]">
              {APPROACH_LABELS.map((item) => {
                const active = approachTier === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setApproachTier(item.id)}
                    className={`rounded-md px-2.5 py-1 font-semibold transition ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {activeApproach.time} • {activeApproach.space}
            </div>
          </div>

          <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 dark:border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-[#11192B]">
              <div className="flex flex-wrap items-center gap-1">
                {availableLangs.length > 0 ? (
                  availableLangs.map((lang) => (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => {
                        setSnippetLang(lang.id);
                        onChangePreferredLang?.(lang.id);
                      }}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                        resolvedLang === lang.id
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-white/10'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))
                ) : (
                  <span className="text-[11px] font-medium text-slate-500">
                    No code authored for this tier
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {revealCode && activeSnippet && resolvedLang && onLoadIntoEditor && (
                  <button
                    type="button"
                    onClick={() => onLoadIntoEditor(activeSnippet, resolvedLang)}
                    className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-blue-700"
                  >
                    <ArrowDownToLine className="h-3 w-3" />
                    Load into Editor
                  </button>
                )}

                {revealCode && activeSnippet && (
                  <button
                    type="button"
                    onClick={() => void handleCopyCode()}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </button>
                )}

                {activeSnippet && (
                  <button
                    type="button"
                    onClick={() => setRevealCode((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                  >
                    {revealCode ? 'Hide Code' : 'Reveal Code'}
                  </button>
                )}
              </div>
            </div>

            {!activeSnippet ? (
              <div className="bg-slate-50 px-4 py-4 text-xs text-slate-600 dark:bg-[#0B101B] dark:text-slate-400">
                Conceptual tier — review the algorithm steps &amp; complexity proof in{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-200">
                  Learn &amp; Dry Run
                </span>
                {approachTier !== 'optimal'
                  ? ', or switch to Optimal for reference code where authored.'
                  : '.'}
              </div>
            ) : revealCode ? (
              <pre className="overflow-x-auto bg-[#0B101B] p-4 font-mono text-xs leading-relaxed text-slate-100">
                <code>{activeSnippet}</code>
              </pre>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0B101B] px-4 py-4 text-xs text-slate-300">
                <span>Reference code hidden so you can attempt implementing the algorithm first.</span>
                <button
                  type="button"
                  onClick={() => setRevealCode(true)}
                  className="shrink-0 rounded-lg bg-blue-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-700"
                >
                  Reveal Code
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

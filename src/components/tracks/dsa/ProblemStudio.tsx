'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  Code2,
  Cpu,
  ExternalLink,
  FileText,
  Lightbulb,
  Lock,
  Save,
  Sparkles,
} from 'lucide-react';
import type {
  ProblemRecord,
  ProblemStatus,
  SupportedLanguage,
  UserProblemProgress,
} from '@shared/types';
import { patchDsaDraft } from '@/lib/api/dsa-client';
import { getLeetCodeUrl } from '@/lib/dsa/leetcode';
import {
  getCheatSheetIdForTopic,
  getDifficultyBadgeClass,
  type CheatSheetId,
} from '@/lib/dsa/catalog-utils';
import { UnifiedStudioShell } from '@/components/shared/UnifiedStudioShell';
import { StateVisualizer, type VisualizerJumpRequest } from './StateVisualizer';
import { Tab1ProblemPattern, type ApproachTier } from './studio-tabs/Tab1ProblemPattern';
import {
  Tab2CodeTestArena,
  type ExternalCodeLoadRequest,
} from './studio-tabs/Tab2CodeTestArena';

type DsaStudioTab = 'pattern' | 'code';
type LeftPaneTab = 'description' | 'editorial' | 'solutions' | 'hints';
type RightPaneMode = 'code' | 'visualizer';

const ERROR_TAGS = [
  'Wrong Logic',
  'Edge Case',
  'Time Limit Exceeded',
  'Off-by-One',
  'Syntax / API',
];

interface ProblemStudioProps {
  userId?: string;
  problem: ProblemRecord;
  progress?: UserProblemProgress;
  initialTab?: DsaStudioTab;
  launchSeq?: number;
  hasPrev?: boolean;
  hasNext?: boolean;
  escapeEnabled?: boolean;
  onPrevProblem?: () => void;
  onNextProblem?: () => void;
  onSelectProblem?: (problemId: string) => void;
  onBack: () => void;
  onOpenCheatSheet: (sheetId: CheatSheetId) => void;
  onSaveProgress: (payload: {
    problem_id: string;
    status: ProblemStatus;
  }) => Promise<void>;
  onProgressUpdated?: (updated: UserProblemProgress) => void;
}

export function ProblemStudio({
  userId,
  problem,
  progress,
  initialTab = 'pattern',
  launchSeq = 0,
  hasPrev = false,
  hasNext = false,
  escapeEnabled = true,
  onPrevProblem,
  onNextProblem,
  onSelectProblem,
  onBack,
  onOpenCheatSheet,
  onSaveProgress,
  onProgressUpdated,
}: ProblemStudioProps) {
  const [leftTab, setLeftTab] = useState<LeftPaneTab>('description');
  const [rightMode, setRightMode] = useState<RightPaneMode>('code');
  const [mobilePane, setMobilePane] = useState<LeftPaneTab | 'code'>(
    initialTab === 'code' ? 'code' : 'description'
  );

  const [preferredLang, setPreferredLang] = useState<SupportedLanguage>(
    progress?.language ?? 'python'
  );
  const [approachTier, setApproachTier] = useState<ApproachTier>('optimal');
  const [selectedAlgoStepIdx, setSelectedAlgoStepIdx] = useState<number | null>(null);
  const [algoStepJump, setAlgoStepJump] = useState<VisualizerJumpRequest | null>(null);
  const [externalLoadRequest, setExternalLoadRequest] =
    useState<ExternalCodeLoadRequest | null>(null);

  // Split ratio (Desktop left pane width %)
  const [leftWidthPct, setLeftWidthPct] = useState<number>(46);
  const splitContainerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef<boolean>(false);

  // Hints & Notes state synced with progress & Tab2CodeTestArena
  const [hintsUsed, setHintsUsed] = useState<number>(progress?.hints_used ?? 0);
  const [notes, setNotes] = useState<string>(progress?.personal_notes ?? '');
  const [errorTag, setErrorTag] = useState<string>(progress?.last_error_tag ?? '');
  const [notesSaveState, setNotesSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const notesTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leftScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLeftTab('description');
    setRightMode('code');
    setMobilePane(initialTab === 'code' ? 'code' : 'description');
    setSelectedAlgoStepIdx(null);
    setAlgoStepJump(null);
  }, [launchSeq, initialTab, problem.problem_id]);

  useEffect(() => {
    if (progress?.language) {
      setPreferredLang(progress.language);
    }
  }, [problem.problem_id, progress?.language]);

  useEffect(() => {
    setHintsUsed(progress?.hints_used ?? 0);
    setNotes(progress?.personal_notes ?? '');
    setErrorTag(progress?.last_error_tag ?? '');
    setNotesSaveState('idle');
  }, [
    problem.problem_id,
    progress?.hints_used,
    progress?.personal_notes,
    progress?.last_error_tag,
  ]);

  useEffect(() => {
    leftScrollRef.current?.scrollTo({ top: 0 });
  }, [problem.problem_id, leftTab]);

  useEffect(() => {
    return () => {
      if (notesTimerRef.current) clearTimeout(notesTimerRef.current);
    };
  }, []);

  // Desktop split handle drag listeners
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current || !splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setLeftWidthPct(Math.min(64, Math.max(32, Math.round(pct * 10) / 10)));
    };
    const handleMouseUp = () => {
      isDraggingRef.current = false;
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const status = progress?.status ?? 'unsolved';
  const isSolved = status === 'solved_independently' || status === 'solved_with_hint';
  const isBookmarked = status === 'needs_revision';
  const leetcodeUrl = getLeetCodeUrl(problem);

  const handleStatusChange = (nextStatus: ProblemStatus) => {
    void onSaveProgress({
      problem_id: problem.problem_id,
      status: nextStatus,
    });
  };

  const persistNotesDraft = async (overrides?: {
    nextNotes?: string;
    nextHints?: number;
    nextErrorTag?: string;
  }) => {
    setNotesSaveState('saving');
    try {
      const res = await patchDsaDraft({
        problem_id: problem.problem_id,
        personal_notes: overrides?.nextNotes ?? notes,
        hints_used: overrides?.nextHints ?? hintsUsed,
        last_error_tag: overrides?.nextErrorTag ?? errorTag,
      });
      onProgressUpdated?.(res.updated);
      setNotesSaveState('saved');
    } catch {
      setNotesSaveState('idle');
    }
  };

  const scheduleNotesSave = (nextNotes: string) => {
    if (notesTimerRef.current) clearTimeout(notesTimerRef.current);
    setNotesSaveState('idle');
    notesTimerRef.current = setTimeout(() => {
      void persistNotesDraft({ nextNotes });
    }, 900);
  };

  const handleRevealHint = () => {
    if (hintsUsed >= 3) return;
    const nextHints = hintsUsed + 1;
    setHintsUsed(nextHints);
    void persistNotesDraft({ nextHints });
  };

  const activeApproach = problem.approaches[approachTier];

  const handleSelectAlgoStep = (idx: number) => {
    setSelectedAlgoStepIdx(idx);
    setAlgoStepJump((prev) => ({ algoStep: idx, seq: (prev?.seq ?? 0) + 1 }));
    setRightMode('visualizer');
  };

  const handleLoadIntoEditor = (snippet: string, lang: SupportedLanguage) => {
    setPreferredLang(lang);
    setExternalLoadRequest((prev) => ({
      seq: (prev?.seq ?? 0) + 1,
      code: snippet,
      language: lang,
    }));
    setRightMode('code');
    setMobilePane('code');
  };

  const hintsNotesPanel = (
    <div className="space-y-4">
      {/* 3-Level Progressive Hint Ladder */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#0F1624]">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
            <Lightbulb className="h-3.5 w-3.5" />
            Progressive Hint Ladder ({hintsUsed}/3)
          </div>
          {hintsUsed < 3 && (
            <button
              type="button"
              onClick={handleRevealHint}
              className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 transition hover:bg-amber-100 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200"
            >
              Reveal Hint {hintsUsed + 1}
            </button>
          )}
        </div>
        <p className="mt-1 text-[11.5px] text-slate-500 dark:text-slate-400">
          Passing after unlocking hints schedules a 3d → 7d → 21d spaced-repetition review so you master it independently later.
        </p>

        <div className="mt-3 space-y-2">
          {problem.hints.map((hintText, idx) => {
            const unlocked = idx < hintsUsed;
            return (
              <div
                key={idx}
                className={`rounded-lg border px-3 py-2.5 text-xs ${
                  unlocked
                    ? 'border-amber-200 bg-amber-50/40 text-slate-800 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-slate-100'
                    : 'border-dashed border-slate-200 bg-slate-50/70 text-slate-400 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-500'
                }`}
              >
                <div className="flex items-center gap-1.5 font-semibold">
                  {unlocked ? (
                    <span className="text-amber-700 dark:text-amber-300">Hint {idx + 1}</span>
                  ) : (
                    <>
                      <Lock className="h-3 w-3" />
                      <span>Hint {idx + 1} Locked</span>
                    </>
                  )}
                </div>
                {unlocked && <p className="mt-1 leading-relaxed">{hintText}</p>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Personal Notes & Mistake Tagging */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#0F1624]">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            <FileText className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            Personal Notes &amp; Mistake Tag
          </div>
          <div className="flex items-center gap-2">
            {notesSaveState === 'saving' && (
              <span className="text-[11px] text-slate-400">Saving...</span>
            )}
            {notesSaveState === 'saved' && (
              <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                Saved
              </span>
            )}
            <button
              type="button"
              onClick={() => void persistNotesDraft()}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
            >
              <Save className="h-3 w-3" />
              Save
            </button>
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {ERROR_TAGS.map((tag) => {
            const active = errorTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  const nextTag = active ? '' : tag;
                  setErrorTag(nextTag);
                  void persistNotesDraft({ nextErrorTag: nextTag });
                }}
                className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                  active
                    ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-400/35 dark:bg-rose-500/15 dark:text-rose-200'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        <textarea
          value={notes}
          onChange={(e) => {
            const nextNotes = e.target.value;
            setNotes(nextNotes);
            scheduleNotesSave(nextNotes);
          }}
          rows={5}
          placeholder="Capture edge cases, complexity trade-offs, or mistakes to remember on revision..."
          className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0B101B] dark:text-slate-100"
        />
      </div>
    </div>
  );

  return (
    <UnifiedStudioShell
      dialogLabel={`Problem studio: ${problem.title}`}
      backLabel="Back to Topics"
      onBack={onBack}
      escapeEnabled={escapeEnabled}
      title={problem.title}
      leadingBadge={
        <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
          {problem.is_must_do ? 'Core' : 'Stretch'}
        </span>
      }
      badges={
        <>
          <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
            {problem.pattern_tag}
          </span>
          <span
            className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${getDifficultyBadgeClass(
              problem.difficulty
            )}`}
          >
            {problem.difficulty}
          </span>
        </>
      }
      hasPrev={hasPrev}
      hasNext={hasNext}
      onPrev={onPrevProblem}
      onNext={onNextProblem}
      prevAriaLabel="Previous problem"
      nextAriaLabel="Next problem"
      mainClassName="flex min-h-0 flex-1 flex-col overflow-hidden p-3 sm:p-4"
      headerActions={
        <>
          <button
            type="button"
            onClick={() => handleStatusChange(isSolved ? 'unsolved' : 'solved_independently')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
              isSolved
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isSolved ? 'Solved' : 'Mark Solved'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleStatusChange(isBookmarked ? 'unsolved' : 'needs_revision')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
              isBookmarked
                ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenCheatSheet(getCheatSheetIdForTopic(problem.week_number))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <BookOpen className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            <span className="hidden sm:inline">Ref Sheet</span>
          </button>

          <a
            href={leetcodeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${problem.title} on LeetCode`}
            title="Open on LeetCode"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-blue-300 hover:text-blue-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </>
      }
    >
      {/* Mobile / Tablet Pane Switcher (< 1024px) */}
      <div className="mb-2.5 flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 lg:hidden dark:border-white/10 dark:bg-[#0F1624]">
        {(
          [
            { id: 'description', label: 'Description', icon: FileText },
            { id: 'editorial', label: 'Learn & Dry Run', icon: Sparkles },
            { id: 'solutions', label: 'Solutions', icon: BookOpen },
            { id: 'hints', label: `Hints (${hintsUsed}/3)`, icon: Lightbulb },
            { id: 'code', label: 'Code & Test', icon: Code2 },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = mobilePane === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMobilePane(tab.id);
                if (tab.id !== 'code') setLeftTab(tab.id);
              }}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Resizable Split-Pane Workbench (Desktop >= 1024px, Single Active View on Mobile) */}
      <div
        ref={splitContainerRef}
        className="flex min-h-0 flex-1 flex-col gap-3 lg:flex-row lg:gap-0"
      >
        {/* LEFT PANE: Study / Editorial / Solutions / Hints & Notes */}
        <div
          style={{ ['--left-pane-w' as string]: `${leftWidthPct}%` } as CSSProperties}
          className={`min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC] lg:flex dark:border-white/10 dark:bg-[#0B101B] ${
            mobilePane === 'code' ? 'hidden' : 'flex flex-1 lg:flex-none'
          } lg:w-[var(--left-pane-w)]`}
        >
          {/* Left Pane 4-Tab Bar (Desktop) */}
          <div className="hidden shrink-0 items-center gap-1 border-b border-slate-200 bg-white px-2.5 py-1.5 lg:flex dark:border-white/10 dark:bg-[#0F1624]">
            {(
              [
                { id: 'description', label: 'Description', icon: FileText },
                { id: 'editorial', label: 'Learn & Dry Run', icon: Sparkles },
                { id: 'solutions', label: 'Solutions', icon: Code2 },
                { id: 'hints', label: `Hints (${hintsUsed}/3) & Notes`, icon: Lightbulb },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = leftTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setLeftTab(tab.id);
                    if (tab.id === 'editorial') {
                      setRightMode('visualizer');
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-200'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div ref={leftScrollRef} className="min-h-0 flex-1 overflow-y-auto p-3.5">
            {leftTab === 'hints' ? (
              hintsNotesPanel
            ) : (
              <Tab1ProblemPattern
                problem={problem}
                status={status}
                section={leftTab}
                preferredLang={preferredLang}
                onChangePreferredLang={setPreferredLang}
                approachTier={approachTier}
                onChangeApproachTier={setApproachTier}
                selectedAlgoStepIdx={selectedAlgoStepIdx}
                onSelectAlgoStep={handleSelectAlgoStep}
                onRequestVisualizer={() => setRightMode('visualizer')}
                onLoadIntoEditor={handleLoadIntoEditor}
                onSelectProblem={onSelectProblem}
              />
            )}

            {/* Mobile Visualizer Preview inline inside Learn & Dry Run */}
            {leftTab === 'editorial' && (
              <div className="mt-4 lg:hidden">
                <StateVisualizer
                  visualizerType={problem.visualizer_type}
                  patternTag={problem.pattern_tag}
                  problemTitle={problem.title}
                  examples={problem.examples}
                  algorithmSteps={activeApproach.algorithmSteps}
                  stepJumpRequest={algoStepJump}
                  onActiveAlgoStepChange={setSelectedAlgoStepIdx}
                  hideTraceList
                  bruteTime={problem.approaches.brute.time}
                  optimalTime={problem.approaches.optimal.time}
                />
              </div>
            )}
          </div>
        </div>

        {/* Desktop Drag Resize Divider */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize study and arena panes"
          onMouseDown={() => {
            isDraggingRef.current = true;
          }}
          className="hidden w-3 shrink-0 cursor-col-resize items-center justify-center lg:flex"
        >
          <div className="h-12 w-1 rounded-full bg-slate-300 transition hover:bg-blue-500 dark:bg-white/15 dark:hover:bg-blue-400" />
        </div>

        {/* RIGHT PANE: Code Arena <-> Interactive Dry-Run Visualizer */}
        <div
          className={`min-h-0 flex-1 flex-col overflow-hidden ${
            mobilePane === 'code' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {rightMode === 'visualizer' ? (
            <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#0F1624]">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3.5 py-2 dark:border-white/10 dark:bg-[#11192B]">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                  <Cpu className="h-3.5 w-3.5" />
                  <span>Interactive Dry-Run Visualizer</span>
                </div>
                <button
                  type="button"
                  onClick={() => setRightMode('code')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white transition hover:bg-blue-700"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>Back to Code Arena</span>
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto p-4">
                <StateVisualizer
                  visualizerType={problem.visualizer_type}
                  patternTag={problem.pattern_tag}
                  problemTitle={problem.title}
                  examples={problem.examples}
                  algorithmSteps={activeApproach.algorithmSteps}
                  stepJumpRequest={algoStepJump}
                  onActiveAlgoStepChange={setSelectedAlgoStepIdx}
                  hideTraceList
                  bruteTime={problem.approaches.brute.time}
                  optimalTime={problem.approaches.optimal.time}
                />
              </div>
            </div>
          ) : (
            <Tab2CodeTestArena
              userId={userId}
              problem={problem}
              progress={progress}
              preferredLang={preferredLang}
              hintsUsed={hintsUsed}
              hasNextProblem={hasNext}
              onNextProblem={onNextProblem}
              onOpenVisualizer={() => setRightMode('visualizer')}
              externalLoadRequest={externalLoadRequest}
              onChangePreferredLang={setPreferredLang}
              onProgressUpdated={(updated) => onProgressUpdated?.(updated)}
            />
          )}
        </div>
      </div>
    </UnifiedStudioShell>
  );
}

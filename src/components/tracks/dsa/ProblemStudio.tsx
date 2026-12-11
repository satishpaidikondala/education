'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { oneDark } from '@codemirror/theme-one-dark';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Eye,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  Send,
  Terminal,
  Unlock,
  XCircle,
} from 'lucide-react';
import type {
  ExecuteCodeResponse,
  ProblemRecord,
  ProblemStatus,
  SupportedLanguage,
  UserProblemProgress,
} from '@shared/types';
import { executeCode, patchDsaDraft } from '@/lib/api/dsa-client';
import { Tab1ProblemPattern } from './studio-tabs/Tab1ProblemPattern';
import { Tab2CodeWalkthrough } from './studio-tabs/Tab2CodeWalkthrough';
import { Tab4CompanyNotes } from './studio-tabs/Tab4CompanyNotes';

export type StudioSection = 'problem' | 'walkthrough' | 'code' | 'company_notes';

interface ProblemStudioProps {
  problem: ProblemRecord;
  progress?: UserProblemProgress;
  initialSection?: StudioSection;
  revisionMode?: boolean;
  hasPrev?: boolean;
  hasNext?: boolean;
  onPrevProblem?: () => void;
  onNextProblem?: () => void;
  onBack: () => void;
  onOpenCheatSheet: (sheetId: 'week-1' | 'week-6' | 'week-12') => void;
  onSaveProgress: (payload: {
    problem_id: string;
    status: ProblemStatus;
    hints_used?: number;
    time_taken_sec?: number;
    language?: SupportedLanguage;
    code?: string;
  }) => Promise<void>;
  onProgressUpdated: (updated: UserProblemProgress) => void;
}

const DRAFT_KEY = (problemId: string, lang: SupportedLanguage) =>
  `dsa_draft_${problemId}_${lang}`;
const NOTES_KEY = (problemId: string) => `dsa_notes_${problemId}`;

function loadDraftOrStarter(
  problem: ProblemRecord,
  progress: UserProblemProgress | undefined,
  lang: SupportedLanguage
): string {
  if (progress?.saved_code?.[lang]) {
    return progress.saved_code[lang]!;
  }
  try {
    const saved = localStorage.getItem(DRAFT_KEY(problem.problem_id, lang));
    if (saved !== null) return saved;
  } catch {
    // ignore storage errors
  }
  return problem.starter_code[lang];
}

function loadNotes(problemId: string, progress: UserProblemProgress | undefined): string {
  if (typeof progress?.personal_notes === 'string' && progress.personal_notes.length > 0) {
    return progress.personal_notes;
  }
  try {
    return localStorage.getItem(NOTES_KEY(problemId)) ?? '';
  } catch {
    return '';
  }
}

const ERROR_TAGS = ['Wrong Pattern', 'Edge Case', 'TLE', 'Syntax'] as const;

export function ProblemStudio({
  problem,
  progress,
  initialSection = 'code',
  revisionMode = false,
  hasPrev = false,
  hasNext = false,
  onPrevProblem,
  onNextProblem,
  onBack,
  onOpenCheatSheet,
  onSaveProgress,
  onProgressUpdated,
}: ProblemStudioProps) {
  const [section, setSection] = useState<StudioSection>(
    revisionMode ? 'code' : initialSection
  );
  const [language, setLanguage] = useState<SupportedLanguage>(progress?.language ?? 'python');
  const [codeByLang, setCodeByLang] = useState<Record<SupportedLanguage, string>>(() => ({
    python: loadDraftOrStarter(problem, progress, 'python'),
    javascript: loadDraftOrStarter(problem, progress, 'javascript'),
    cpp: loadDraftOrStarter(problem, progress, 'cpp'),
    java: loadDraftOrStarter(problem, progress, 'java'),
  }));
  const [notes, setNotes] = useState<string>(() => loadNotes(problem.problem_id, progress));
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSavedAt, setNotesSavedAt] = useState<string | null>(null);

  const [hintsUnlocked, setHintsUnlocked] = useState<number>(
    revisionMode ? 0 : progress?.hints_used ?? 0
  );
  const [pendingHintConfirm, setPendingHintConfirm] = useState(false);
  const [selectedCaseTab, setSelectedCaseTab] = useState<number>(0);

  const [running, setRunning] = useState(false);
  const [execResult, setExecResult] = useState<ExecuteCodeResponse | null>(null);
  const [execError, setExecError] = useState<string | null>(null);
  const [selectedErrorTag, setSelectedErrorTag] = useState<string>(
    progress?.last_error_tag ?? 'Edge Case'
  );
  const [elapsedSec, setElapsedSec] = useState(0);

  const isFirstHydrationRef = useRef(true);

  useEffect(() => {
    setSection(revisionMode ? 'code' : initialSection);
  }, [initialSection, problem.problem_id, revisionMode]);

  useEffect(() => {
    isFirstHydrationRef.current = true;
    setLanguage(progress?.language ?? 'python');
    setCodeByLang({
      python: loadDraftOrStarter(problem, progress, 'python'),
      javascript: loadDraftOrStarter(problem, progress, 'javascript'),
      cpp: loadDraftOrStarter(problem, progress, 'cpp'),
      java: loadDraftOrStarter(problem, progress, 'java'),
    });
    setNotes(loadNotes(problem.problem_id, progress));
    setHintsUnlocked(revisionMode ? 0 : progress?.hints_used ?? 0);
    setPendingHintConfirm(false);
    setExecResult(null);
    setExecError(null);
    setSelectedCaseTab(0);
    setSelectedErrorTag(progress?.last_error_tag ?? 'Edge Case');
    setNotesSavedAt(null);
  }, [problem.problem_id, revisionMode]);

  useEffect(() => {
    setElapsedSec(0);
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [problem.problem_id]);

  const currentCode = codeByLang[language];

  // 1500ms debounced auto-save for code, personal_notes, hints_used, and last_error_tag
  useEffect(() => {
    if (isFirstHydrationRef.current) {
      isFirstHydrationRef.current = false;
      return;
    }

    const timer = setTimeout(() => {
      setSavingNotes(true);
      void patchDsaDraft({
        problem_id: problem.problem_id,
        language,
        code: currentCode,
        personal_notes: notes,
        hints_used: hintsUnlocked,
        last_error_tag: selectedErrorTag,
      })
        .then((res) => {
          onProgressUpdated(res.updated);
          setNotesSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        })
        .catch(() => {
          // keep localStorage backup silently if offline
        })
        .finally(() => {
          setSavingNotes(false);
        });
    }, 1500);

    return () => clearTimeout(timer);
  }, [problem.problem_id, language, currentCode, notes, hintsUnlocked, selectedErrorTag]);

  const handleCodeChange = (val: string) => {
    setCodeByLang((prev) => ({ ...prev, [language]: val }));
    try {
      localStorage.setItem(DRAFT_KEY(problem.problem_id, language), val);
    } catch {
      // ignore storage errors
    }
  };

  const handleNotesChange = (val: string) => {
    setNotes(val);
    try {
      localStorage.setItem(NOTES_KEY(problem.problem_id), val);
    } catch {
      // ignore storage errors
    }
  };

  const handleRevealHintClick = () => {
    if (revisionMode && hintsUnlocked === 0 && !pendingHintConfirm) {
      setPendingHintConfirm(true);
      return;
    }
    setPendingHintConfirm(false);
    setHintsUnlocked((h) => Math.min(3, h + 1));
  };

  const cmExtensions = useMemo(() => {
    switch (language) {
      case 'cpp':
        return [cpp()];
      case 'java':
        return [java()];
      case 'javascript':
        return [javascript()];
      case 'python':
      default:
        return [python()];
    }
  }, [language]);

  const handleRun = async (mode: 'run' | 'submit') => {
    setRunning(true);
    setExecError(null);
    setSelectedCaseTab(0);
    try {
      const res = await executeCode({
        problem_id: problem.problem_id,
        language,
        code: currentCode,
        mode,
        hints_used: hintsUnlocked,
        time_taken_sec: elapsedSec,
      });
      setExecResult(res);

      if (res.status === 'Time Limit Exceeded') setSelectedErrorTag('TLE');
      else if (res.status === 'Compilation Error') setSelectedErrorTag('Syntax');
      else if (res.status === 'Wrong Answer') setSelectedErrorTag('Edge Case');

      const firstFailIdx = res.results.findIndex((r) => !r.passed);
      if (firstFailIdx >= 0) setSelectedCaseTab(firstFailIdx);

      if (res.updated) {
        onProgressUpdated(res.updated);
      }
    } catch (err) {
      setExecError(err instanceof Error ? err.message : 'Execution failed');
    } finally {
      setRunning(false);
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="flex h-screen w-screen flex-col bg-white">
      {/* FULL-SCREEN STUDIO HEADER */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-2.5">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Topics
          </button>

          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              onClick={onPrevProblem}
              disabled={!hasPrev}
              className="rounded-md p-1 text-slate-700 transition hover:bg-white hover:text-slate-900 disabled:opacity-35"
              title="Previous problem"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={onNextProblem}
              disabled={!hasNext}
              className="rounded-md p-1 text-slate-700 transition hover:bg-white hover:text-slate-900 disabled:opacity-35"
              title="Next problem"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-bold text-slate-900">{problem.title}</h2>
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-600">
              {problem.pattern_tag}
            </span>
            <span
              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                problem.difficulty === 'Easy'
                  ? 'bg-emerald-50 text-emerald-700'
                  : problem.difficulty === 'Medium'
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-rose-50 text-rose-700'
              }`}
            >
              {problem.difficulty}
            </span>
            {revisionMode && (
              <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                Solo Revision Mode
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-700 tabular-nums">
            {formatTimer(elapsedSec)}
          </span>

          <button
            onClick={() =>
              onOpenCheatSheet(
                problem.week_number >= 11
                  ? 'week-12'
                  : problem.week_number >= 6
                    ? 'week-6'
                    : 'week-1'
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-slate-50"
          >
            <BookOpen className="h-3.5 w-3.5 text-blue-600" />
            <span className="hidden sm:inline">Reference Sheet</span>
          </button>

          <button
            onClick={() =>
              void onSaveProgress({
                problem_id: problem.problem_id,
                status: 'needs_revision',
                hints_used: hintsUnlocked,
                time_taken_sec: elapsedSec,
                language,
                code: currentCode,
              })
            }
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
              progress?.status === 'needs_revision'
                ? 'border-amber-300 bg-amber-50 text-amber-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {progress?.status === 'needs_revision' ? 'Bookmarked' : 'Bookmark'}
            </span>
          </button>
        </div>
      </header>

      {/* FULL-SCREEN BODY: 4-TAB RAIL + FULL-HEIGHT WORKSPACE */}
      <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
        <aside className="flex shrink-0 flex-col justify-between border-b border-slate-200 bg-slate-50/80 p-3 sm:w-52 sm:border-b-0 sm:border-r">
          <div className="flex gap-1 overflow-x-auto sm:flex-col sm:space-y-1">
            {(
              [
                { id: 'problem', label: 'Problem & Pattern', icon: Eye },
                { id: 'walkthrough', label: 'Code Walkthrough', icon: Code2 },
                { id: 'code', label: 'Code & Test Arena', icon: Terminal },
                { id: 'company_notes', label: 'Company & Notes', icon: Briefcase },
              ] as const
            ).map((nav) => {
              const Icon = nav.icon;
              const active = section === nav.id;
              return (
                <button
                  key={nav.id}
                  onClick={() => setSection(nav.id)}
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition sm:w-full ${
                    active
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{nav.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden rounded-xl border border-slate-200 bg-white p-3 text-[11px] leading-relaxed text-slate-500 sm:block">
            <p className="font-bold text-slate-700">Spaced Repetition</p>
            <p className="mt-0.5">
              Solve with 0 hints for instant mastery, or cycle 3d → 7d → 21d until solo pass.
            </p>
          </div>
        </aside>

        {/* Dynamic Section Body */}
        <div className="min-w-0 flex-1 overflow-y-auto p-5">
          {section === 'problem' && <Tab1ProblemPattern problem={problem} />}

          {section === 'walkthrough' && <Tab2CodeWalkthrough problem={problem} />}

          {section === 'code' && (
            <div className="grid h-full grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="flex flex-col gap-3 overflow-y-auto pr-1 lg:col-span-5">
                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Prompt
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                    {problem.description}
                  </p>

                  <div className="mt-3 space-y-2">
                    {problem.examples.map((ex, i) => (
                      <div
                        key={i}
                        className="rounded-lg border border-slate-200/90 bg-white px-3 py-2 font-mono text-[11px]"
                      >
                        <div className="text-slate-700">
                          <span className="font-semibold text-slate-400">In: </span>
                          {ex.input}
                        </div>
                        <div className="font-semibold text-blue-700">
                          <span className="font-semibold text-slate-400">Out: </span>
                          {ex.output}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Progressive 3-Hint Ladder with Solo Revision Guard */}
                <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-slate-800 tabular-nums">
                      <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                      Hint Ladder ({hintsUnlocked}/3)
                    </span>
                    {hintsUnlocked < 3 && (
                      <button
                        type="button"
                        onClick={handleRevealHintClick}
                        className="rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-700"
                      >
                        Reveal Hint {hintsUnlocked + 1}
                      </button>
                    )}
                  </div>

                  {pendingHintConfirm && (
                    <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                      <p className="font-semibold">
                        Attempting solo clears your spaced-repetition queue — reveal hint anyway?
                      </p>
                      <div className="mt-2 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setPendingHintConfirm(false);
                            setHintsUnlocked((h) => Math.min(3, h + 1));
                          }}
                          className="rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-amber-700"
                        >
                          Reveal Hint Anyway
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingHintConfirm(false)}
                          className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-900"
                        >
                          Keep Solo Attempt
                        </button>
                      </div>
                    </div>
                  )}

                  {(['Hint 1: Pattern', 'Hint 2: Data Structure', 'Hint 3: Steps'] as const).map(
                    (label, idx) => {
                      const unlocked = idx < hintsUnlocked;
                      return (
                        <div
                          key={label}
                          className={`rounded-lg border p-2.5 text-xs ${
                            unlocked
                              ? 'border-amber-200 bg-amber-50/70 text-slate-800'
                              : 'border-slate-200/80 bg-slate-50 text-slate-400'
                          }`}
                        >
                          <div className="flex items-center justify-between font-semibold">
                            <span>{label}</span>
                            {unlocked ? (
                              <Unlock className="h-3 w-3 text-amber-600" />
                            ) : (
                              <Lock className="h-3 w-3 text-slate-400" />
                            )}
                          </div>
                          <div className="mt-1 text-[11px]">
                            {unlocked ? problem.hints[idx] : 'Locked — attempt independently first'}
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>

              <div className="flex min-h-[520px] flex-col gap-3 lg:col-span-7">
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
                    <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
                      {(
                        [
                          { id: 'python', label: 'Python' },
                          { id: 'cpp', label: 'C++' },
                          { id: 'java', label: 'Java' },
                          { id: 'javascript', label: 'JS' },
                        ] as const
                      ).map((lang) => (
                        <button
                          key={lang.id}
                          onClick={() => setLanguage(lang.id)}
                          className={`rounded-md px-2.5 py-1 font-semibold transition ${
                            language === lang.id
                              ? 'bg-blue-600 text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {lang.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          handleCodeChange(problem.starter_code[language]);
                          setExecResult(null);
                          setExecError(null);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Reset
                      </button>
                      <button
                        onClick={() => void handleRun('run')}
                        disabled={running}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-50"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Run Sample
                      </button>
                      <button
                        onClick={() => void handleRun('submit')}
                        disabled={running}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        <Send className="h-3.5 w-3.5" />
                        {running ? 'Running...' : 'Submit'}
                      </button>
                    </div>
                  </div>

                  <div className="min-h-[300px] flex-1 overflow-auto bg-[#282c34]">
                    <CodeMirror
                      value={currentCode}
                      height="100%"
                      minHeight="300px"
                      theme={oneDark}
                      extensions={cmExtensions}
                      onChange={handleCodeChange}
                    />
                  </div>
                </div>

                {/* Test Cases & Sanitized Submission Output */}
                <div className="shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Terminal className="h-3.5 w-3.5 text-slate-500" />
                      <span className="text-xs font-bold text-slate-700">Test Cases:</span>
                      {(execResult && execResult.results.length > 0
                        ? execResult.results.map((r, idx) => ({
                            idx,
                            label: r.label,
                            isHidden: r.is_hidden,
                            passed: r.passed as boolean | undefined,
                          }))
                        : problem.examples.map((_, idx) => ({
                            idx,
                            label: `Case ${idx + 1}`,
                            isHidden: false,
                            passed: undefined as boolean | undefined,
                          }))
                      ).map((tab) => (
                        <button
                          key={tab.idx}
                          onClick={() => setSelectedCaseTab(tab.idx)}
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold transition ${
                            selectedCaseTab === tab.idx
                              ? 'bg-white text-blue-600 shadow-2xs ring-1 ring-slate-200'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {tab.passed === true && (
                            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                          )}
                          {tab.passed === false && (
                            <XCircle className="h-3 w-3 text-rose-600" />
                          )}
                          <span>{tab.label}</span>
                          {tab.isHidden && (
                            <span className="text-[9px] text-slate-400">Hidden</span>
                          )}
                        </button>
                      ))}
                    </div>

                    {execResult ? (
                      <div className="flex items-center gap-2 text-xs tabular-nums">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                            execResult.status === 'Accepted'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {execResult.status} ({execResult.passed_count}/{execResult.total_count})
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">
                          {execResult.runtime_ms}ms
                        </span>
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400">Multi-Language Sandbox</span>
                    )}
                  </div>

                  {execError && (
                    <div className="mt-2.5 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700">
                      {execError}
                    </div>
                  )}

                  {execResult?.compile_output && (
                    <pre className="mt-2.5 whitespace-pre-wrap rounded-lg border border-rose-200 bg-rose-50 p-2.5 font-mono text-xs text-rose-800">
                      {execResult.compile_output}
                    </pre>
                  )}

                  {execResult && execResult.results.length > 0 ? (
                    (() => {
                      const activeCase =
                        execResult.results[selectedCaseTab] ?? execResult.results[0];
                      return (
                        <div className="mt-2.5 grid grid-cols-1 gap-2 font-mono text-[11px] sm:grid-cols-3">
                          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                            <span className="text-slate-400">Input: </span>
                            <span className="text-slate-800">{activeCase.input_display}</span>
                          </div>
                          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                            <span className="text-slate-400">Expected: </span>
                            <span className="text-emerald-700">{activeCase.expected_display}</span>
                          </div>
                          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                            <span className="text-slate-400">Actual: </span>
                            <span
                              className={
                                activeCase.passed ? 'text-emerald-700' : 'text-rose-700'
                              }
                            >
                              {activeCase.actual_display}
                            </span>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    problem.examples[selectedCaseTab] && (
                      <div className="mt-2.5 grid grid-cols-1 gap-2 font-mono text-[11px] sm:grid-cols-2">
                        <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                          <span className="text-slate-400">Input: </span>
                          <span className="text-slate-800">
                            {problem.examples[selectedCaseTab].input}
                          </span>
                        </div>
                        <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                          <span className="text-slate-400">Expected: </span>
                          <span className="text-emerald-700">
                            {problem.examples[selectedCaseTab].output}
                          </span>
                        </div>
                      </div>
                    )
                  )}

                  {execResult && execResult.status !== 'Accepted' && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2">
                      <span className="text-[11px] font-semibold text-slate-700">
                        Tag root cause:
                      </span>
                      {ERROR_TAGS.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setSelectedErrorTag(tag)}
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                            selectedErrorTag === tag
                              ? 'border-blue-600 bg-blue-600 text-white'
                              : 'border-slate-200 bg-white text-slate-600'
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {section === 'company_notes' && (
            <Tab4CompanyNotes
              problem={problem}
              notes={notes}
              savingNotes={savingNotes}
              notesSavedAt={notesSavedAt}
              onChangeNotes={handleNotesChange}
            />
          )}
        </div>
      </div>
    </div>
  );
}

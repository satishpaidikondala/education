import { useEffect, useMemo, useState } from 'react';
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
  Eye,
  Lightbulb,
  Lock,
  MessageSquareWarning,
  Play,
  Plus,
  RotateCcw,
  Send,
  Terminal,
  ThumbsUp,
  Unlock,
  XCircle,
} from 'lucide-react';
import type {
  ExecuteCodeResponse,
  MentorDoubtSnapshot,
  ProblemRecord,
  ProblemStatus,
  SupportedLanguage,
  UserProblemProgress,
} from '@shared/types';
import { executeCode, flagForMentor } from '../api';
import { StateVisualizer } from './StateVisualizer';

export type StudioSection = 'problem' | 'code' | 'mentor_issues';

interface ProblemStudioProps {
  problem: ProblemRecord;
  progress?: UserProblemProgress;
  mentorDoubts: MentorDoubtSnapshot[];
  initialSection?: StudioSection;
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
  onUpvoteDoubt: (id: string) => Promise<void>;
  onResolveDoubt: (id: string, reply: string) => Promise<void>;
  onDoubtFlagged: () => Promise<void>;
}

const DRAFT_KEY = (problemId: string, lang: SupportedLanguage) =>
  `dsa_draft_${problemId}_${lang}`;

function loadDraftOrStarter(
  problem: ProblemRecord,
  progress: UserProblemProgress | undefined,
  lang: SupportedLanguage
): string {
  try {
    const saved = localStorage.getItem(DRAFT_KEY(problem.problem_id, lang));
    if (saved !== null) return saved;
  } catch {
    // ignore storage errors
  }
  return progress?.saved_code?.[lang] ?? problem.starter_code[lang];
}

const ERROR_TAGS = ['Wrong Pattern', 'Edge Case', 'TLE', 'Syntax'] as const;

export function ProblemStudio({
  problem,
  progress,
  mentorDoubts,
  initialSection = 'code',
  hasPrev = false,
  hasNext = false,
  onPrevProblem,
  onNextProblem,
  onBack,
  onOpenCheatSheet,
  onSaveProgress,
  onUpvoteDoubt,
  onResolveDoubt,
  onDoubtFlagged,
}: ProblemStudioProps) {
  const [section, setSection] = useState<StudioSection>(initialSection);
  const [language, setLanguage] = useState<SupportedLanguage>(progress?.language ?? 'python');
  const [codeByLang, setCodeByLang] = useState<Record<SupportedLanguage, string>>(() => ({
    python: loadDraftOrStarter(problem, progress, 'python'),
    javascript: loadDraftOrStarter(problem, progress, 'javascript'),
    cpp: loadDraftOrStarter(problem, progress, 'cpp'),
    java: loadDraftOrStarter(problem, progress, 'java'),
  }));

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection, problem.problem_id]);

  useEffect(() => {
    setLanguage(progress?.language ?? 'python');
    setCodeByLang({
      python: loadDraftOrStarter(problem, progress, 'python'),
      javascript: loadDraftOrStarter(problem, progress, 'javascript'),
      cpp: loadDraftOrStarter(problem, progress, 'cpp'),
      java: loadDraftOrStarter(problem, progress, 'java'),
    });
    setHintsUnlocked(progress?.hints_used ?? 0);
    setExecResult(null);
    setExecError(null);
    setSelectedCaseTab(0);
    setSelectedErrorTag('Edge Case');
    setShowNewDoubtForm(false);
    setFlagSuccess(null);
    setFlagError(null);
  }, [problem.problem_id]);

  const [hintsUnlocked, setHintsUnlocked] = useState<number>(progress?.hints_used ?? 0);
  const [selectedCaseTab, setSelectedCaseTab] = useState<number>(0);

  const [running, setRunning] = useState(false);
  const [execResult, setExecResult] = useState<ExecuteCodeResponse | null>(null);
  const [execError, setExecError] = useState<string | null>(null);
  const [selectedErrorTag, setSelectedErrorTag] = useState<string>('Edge Case');
  const [elapsedSec, setElapsedSec] = useState(0);

  // Mentor Issues inline doubt composer & replies
  const [showNewDoubtForm, setShowNewDoubtForm] = useState(false);
  const [doubtSummary, setDoubtSummary] = useState('');
  const [doubtDetails, setDoubtDetails] = useState('');
  const [flagging, setFlagging] = useState(false);
  const [flagSuccess, setFlagSuccess] = useState<string | null>(null);
  const [flagError, setFlagError] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  useEffect(() => {
    setElapsedSec(0);
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [problem.problem_id]);

  const currentCode = codeByLang[language];

  const handleCodeChange = (val: string) => {
    setCodeByLang((prev) => ({ ...prev, [language]: val }));
    try {
      localStorage.setItem(DRAFT_KEY(problem.problem_id, language), val);
    } catch {
      // ignore storage errors
    }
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

  const topicMentorIssues = useMemo(
    () => mentorDoubts.filter((d) => d.week_number === problem.week_number),
    [mentorDoubts, problem.week_number]
  );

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
      });
      setExecResult(res);

      if (res.status === 'Time Limit Exceeded') setSelectedErrorTag('TLE');
      else if (res.status === 'Compilation Error') setSelectedErrorTag('Syntax');
      else if (res.status === 'Wrong Answer') setSelectedErrorTag('Edge Case');

      // Focus first failing test case tab when a failure occurs
      const firstFailIdx = res.results.findIndex((r) => !r.passed);
      if (firstFailIdx >= 0) setSelectedCaseTab(firstFailIdx);

      if (mode === 'submit' && res.status === 'Accepted') {
        const nextStatus: ProblemStatus =
          hintsUnlocked > 0 ? 'solved_with_hint' : 'solved_independently';
        await onSaveProgress({
          problem_id: problem.problem_id,
          status: nextStatus,
          hints_used: hintsUnlocked,
          time_taken_sec: elapsedSec,
          language,
          code: currentCode,
        });
      }
    } catch (err) {
      setExecError(err instanceof Error ? err.message : 'Execution failed');
    } finally {
      setRunning(false);
    }
  };

  const handleFlagMentor = async (e: React.FormEvent) => {
    e.preventDefault();
    setFlagging(true);
    setFlagSuccess(null);
    setFlagError(null);
    const failing = execResult?.results.find((r) => !r.passed);
    const note = doubtDetails.trim()
      ? `${doubtSummary.trim()} — ${doubtDetails.trim()}`
      : doubtSummary.trim() || `Need help with ${problem.title} (${problem.pattern_tag}).`;

    try {
      await flagForMentor({
        problem_id: problem.problem_id,
        language,
        code_snapshot: currentCode,
        failing_test_case: failing
          ? `${failing.input_display} -> expected ${failing.expected_display}, got ${failing.actual_display}`
          : undefined,
        error_output: execResult?.compile_output || failing?.stderr || execResult?.status,
        error_tag: selectedErrorTag,
        student_note: note,
      });
      await onDoubtFlagged();
      setFlagSuccess('Doubt added to Mentor Issues queue.');
      setDoubtSummary('');
      setDoubtDetails('');
      setShowNewDoubtForm(false);
    } catch (err) {
      setFlagError(err instanceof Error ? err.message : 'Failed to post issue.');
    } finally {
      setFlagging(false);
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
            <span className="hidden text-xs text-slate-400 md:inline">
              • {problem.company_tags.slice(0, 4).join(' • ')}
            </span>
          </div>
        </div>

        {/* Right Studio Utilities */}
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
              onSaveProgress({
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

      {/* FULL-SCREEN BODY: SLIM LEFT STUDIO RAIL + FULL-HEIGHT WORKSPACE */}
      <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
        <aside className="flex shrink-0 flex-col justify-between border-b border-slate-200 bg-slate-50/80 p-3 sm:w-48 sm:border-b-0 sm:border-r">
          <div className="flex gap-1 overflow-x-auto sm:flex-col sm:space-y-1">
            {(
              [
                { id: 'problem', label: 'Problem & Pattern', icon: Eye },
                { id: 'code', label: 'Code & Test', icon: Terminal },
                {
                  id: 'mentor_issues',
                  label: 'Mentor Issues',
                  badge: topicMentorIssues.length,
                  icon: MessageSquareWarning,
                },
              ] as const
            ).map((nav) => {
              const Icon = nav.icon;
              const active = section === nav.id;
              return (
                <button
                  key={nav.id}
                  onClick={() => setSection(nav.id)}
                  className={`flex shrink-0 items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition sm:w-full ${
                    active
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5" />
                    <span>{nav.label}</span>
                  </span>
                  {'badge' in nav && nav.badge !== undefined && (
                    <span
                      className={`ml-1.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold tabular-nums ${
                        active ? 'bg-blue-500 text-white' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {nav.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="hidden rounded-xl border border-slate-200 bg-white p-3 text-[11px] leading-relaxed text-slate-500 sm:block">
            <p className="font-bold text-slate-700">Live Mentor Loop</p>
            <p className="mt-0.5">
              Issues raised here sync your code snapshot to Sunday’s live class.
            </p>
          </div>
        </aside>

        {/* Dynamic Section Body */}
        <div className="min-w-0 flex-1 overflow-y-auto p-5">
          {/* 1. PROBLEM & PATTERN */}
          {section === 'problem' && (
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
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                      {problem.description}
                    </p>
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
                      Interview Follow-Up &amp; Constraints
                    </div>
                    <p className="mt-2 text-xs font-medium text-slate-800">
                      {problem.interview_followup}
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 font-mono text-[11px] text-slate-600">
                      {problem.constraints.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. FULL-HEIGHT SPLIT CODE & TEST ARENA */}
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

                <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-slate-800 tabular-nums">
                      <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                      Hint Ladder ({hintsUnlocked}/3)
                    </span>
                    {hintsUnlocked < 3 && (
                      <button
                        onClick={() => setHintsUnlocked((h) => Math.min(3, h + 1))}
                        className="rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-700"
                      >
                        Reveal Hint {hintsUnlocked + 1}
                      </button>
                    )}
                  </div>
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
                        onClick={() => handleRun('run')}
                        disabled={running}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-50"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Run
                      </button>
                      <button
                        onClick={() => handleRun('submit')}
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

                {/* Structured Case 1 / Case 2 & Execution Diagnostic Console */}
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

                  {/* Selected Case Input / Expected / Actual */}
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

                  {/* 1-Click Error Root-Cause Tagging when tests fail */}
                  {execResult && execResult.status !== 'Accepted' && (
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-semibold text-slate-700">
                          Tag failure:
                        </span>
                        {ERROR_TAGS.map((tag) => (
                          <button
                            key={tag}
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
                      <button
                        onClick={() => {
                          setShowNewDoubtForm(true);
                          setSection('mentor_issues');
                        }}
                        className="text-[11px] font-semibold text-blue-700 hover:underline"
                      >
                        + Raise in Mentor Issues →
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 3. MENTOR ISSUES (Includes Inline + Raise Doubt Composer) */}
          {section === 'mentor_issues' && (
            <div className="mx-auto max-w-3xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Cohort Mentor Issues • {problem.pattern_tag}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Upvote common blockers or raise a doubt with your {language.toUpperCase()} code
                    snapshot
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowNewDoubtForm((v) => !v);
                    setFlagError(null);
                    setFlagSuccess(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {showNewDoubtForm ? 'Cancel' : 'Raise Doubt'}
                </button>
              </div>

              {flagSuccess && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
                  {flagSuccess}
                </div>
              )}

              {showNewDoubtForm && (
                <form
                  onSubmit={handleFlagMentor}
                  className="space-y-3 rounded-xl border border-blue-200 bg-blue-50/50 p-4"
                >
                  <div className="flex flex-wrap gap-1.5">
                    {ERROR_TAGS.map((tag) => (
                      <button
                        type="button"
                        key={tag}
                        onClick={() => setSelectedErrorTag(tag)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                          selectedErrorTag === tag
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-200 bg-white text-slate-600'
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    required
                    value={doubtSummary}
                    onChange={(e) => setDoubtSummary(e.target.value)}
                    placeholder={`Ask about ${problem.title} (auto-attaches your ${language.toUpperCase()} code snapshot)...`}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                  />

                  <textarea
                    rows={2}
                    value={doubtDetails}
                    onChange={(e) => setDoubtDetails(e.target.value)}
                    placeholder="Optional details: what have you tried or which edge case fails?"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                  />

                  {flagError && (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700">
                      {flagError}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500">
                      Attaches code snapshot
                      {execResult?.results.some((r) => !r.passed) ? ' + failing test case' : ''}
                    </span>
                    <button
                      type="submit"
                      disabled={flagging}
                      className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                    >
                      {flagging ? 'Submitting...' : 'Submit to Mentor Queue'}
                    </button>
                  </div>
                </form>
              )}

              {topicMentorIssues.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
                  No open doubts raised for this topic yet.
                </div>
              ) : (
                topicMentorIssues.map((issue) => (
                  <div
                    key={issue.id}
                    className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="font-bold text-blue-600">{issue.problem_title}</span>
                          {issue.error_tag && (
                            <span className="rounded bg-slate-200/80 px-1.5 py-0.5 font-semibold text-slate-700">
                              {issue.error_tag}
                            </span>
                          )}
                          <span
                            className={`rounded px-1.5 py-0.5 font-semibold ${
                              issue.status === 'reviewed'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {issue.status === 'reviewed'
                              ? 'Resolved by Mentor'
                              : 'Queued for Live Class'}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs font-bold text-slate-900">
                          {issue.student_note}
                        </p>
                      </div>

                      <button
                        onClick={() => void onUpvoteDoubt(issue.id)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-blue-300 tabular-nums"
                      >
                        <ThumbsUp className="h-3 w-3 text-blue-600" />
                        {issue.upvotes ?? 1}
                      </button>
                    </div>

                    {issue.failing_test_case && (
                      <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 font-mono text-[11px] text-rose-800">
                        Failing: {issue.failing_test_case}
                      </div>
                    )}

                    {issue.mentor_reply ? (
                      <div className="rounded-lg border border-emerald-200 bg-white p-3 text-xs text-slate-700">
                        <span className="font-bold text-emerald-700">Mentor Resolution: </span>
                        {issue.mentor_reply}
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={replyDrafts[issue.id] ?? ''}
                          onChange={(e) =>
                            setReplyDrafts((p) => ({ ...p, [issue.id]: e.target.value }))
                          }
                          placeholder="Add mentor resolution note..."
                          className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                        />
                        <button
                          disabled={resolvingId === issue.id}
                          onClick={async () => {
                            setResolvingId(issue.id);
                            try {
                              await onResolveDoubt(
                                issue.id,
                                replyDrafts[issue.id] || 'Reviewed in live class.'
                              );
                            } finally {
                              setResolvingId(null);
                            }
                          }}
                          className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                          Resolve
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

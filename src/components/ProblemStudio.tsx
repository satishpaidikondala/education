import { useEffect, useMemo, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { oneDark } from '@codemirror/theme-one-dark';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Eye,
  Flag,
  Lightbulb,
  MessageSquare,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Terminal,
  Video,
  XCircle,
} from 'lucide-react';
import type {
  ExecuteCodeResponse,
  ProblemRecord,
  ProblemStatus,
  SupportedLanguage,
  UserProblemProgress,
} from '@shared/types';
import { executeCode, flagForMentor } from '../api';
import { StateVisualizer } from './StateVisualizer';

export type StudioTab = 'learn' | 'walkthrough' | 'code' | 'interview' | 'mentor';

interface ProblemStudioProps {
  problem: ProblemRecord;
  progress?: UserProblemProgress;
  initialTab?: StudioTab;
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

export function ProblemStudio({
  problem,
  progress,
  initialTab = 'code',
  hasPrev = false,
  hasNext = false,
  onPrevProblem,
  onNextProblem,
  onBack,
  onOpenCheatSheet,
  onSaveProgress,
  onDoubtFlagged,
}: ProblemStudioProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>(initialTab);
  const [language, setLanguage] = useState<SupportedLanguage>(progress?.language ?? 'python');
  const [codeByLang, setCodeByLang] = useState<Record<SupportedLanguage, string>>(() => ({
    python: loadDraftOrStarter(problem, progress, 'python'),
    javascript: loadDraftOrStarter(problem, progress, 'javascript'),
    cpp: loadDraftOrStarter(problem, progress, 'cpp'),
    java: loadDraftOrStarter(problem, progress, 'java'),
  }));

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, problem.problem_id]);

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
    setFlagSuccess(null);
    setFlagError(null);
  }, [problem.problem_id]);

  const [hintsUnlocked, setHintsUnlocked] = useState<number>(progress?.hints_used ?? 0);
  const [approachTier, setApproachTier] = useState<'brute' | 'better' | 'optimal'>('optimal');
  const [walkthroughLang, setWalkthroughLang] = useState<'python' | 'cpp' | 'java'>('python');

  const [running, setRunning] = useState(false);
  const [execResult, setExecResult] = useState<ExecuteCodeResponse | null>(null);
  const [execError, setExecError] = useState<string | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  const [mentorNote, setMentorNote] = useState('');
  const [flagging, setFlagging] = useState(false);
  const [flagSuccess, setFlagSuccess] = useState<string | null>(null);
  const [flagError, setFlagError] = useState<string | null>(null);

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

  const handleRun = async (mode: 'run' | 'submit') => {
    setRunning(true);
    setExecError(null);
    try {
      const res = await executeCode({
        problem_id: problem.problem_id,
        language,
        code: currentCode,
        mode,
      });
      setExecResult(res);

      if (mode === 'submit' && res.status === 'Accepted') {
        const nextStatus: ProblemStatus =
          hintsUnlocked >= 2 ? 'solved_with_hint' : 'solved_independently';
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

  const handleFlagMentor = async () => {
    setFlagging(true);
    setFlagSuccess(null);
    setFlagError(null);
    const failing = execResult?.results.find((r) => !r.passed);
    try {
      await flagForMentor({
        problem_id: problem.problem_id,
        language,
        code_snapshot: currentCode,
        failing_test_case: failing
          ? `${failing.input_display} -> expected ${failing.expected_display}, got ${failing.actual_display}`
          : undefined,
        error_output: execResult?.compile_output || failing?.stderr || execResult?.status,
        student_note:
          mentorNote.trim() || `Need help with ${problem.title} (${problem.pattern_tag}).`,
      });
      await onDoubtFlagged();
      setFlagSuccess('Snapshot added to the Mentor Doubt Queue.');
      setMentorNote('');
    } catch (err) {
      setFlagError(err instanceof Error ? err.message : 'Failed to submit doubt.');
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
    <div className="flex flex-col gap-4">
      {/* Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-2xs">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>

          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              onClick={onPrevProblem}
              disabled={!hasPrev}
              className="rounded-md p-1 text-slate-500 hover:bg-white hover:text-slate-900 disabled:opacity-30"
              title="Previous problem"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={onNextProblem}
              disabled={!hasNext}
              className="rounded-md p-1 text-slate-500 hover:bg-white hover:text-slate-900 disabled:opacity-30"
              title="Next problem"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-sm font-semibold text-slate-900 sm:text-base">{problem.title}</h1>
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                  problem.difficulty === 'Easy'
                    ? 'bg-emerald-50 text-emerald-700'
                    : problem.difficulty === 'Medium'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-rose-50 text-rose-700'
                }`}
              >
                {problem.difficulty}
              </span>
              <span className="rounded-md border border-blue-100 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                {problem.pattern_tag}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-700 tabular-nums">
            {formatTimer(elapsedSec)}
          </span>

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
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              progress?.status === 'needs_revision'
                ? 'border-blue-300 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
            }`}
            title="Bookmark for revision"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {progress?.status === 'needs_revision' ? 'Bookmarked' : 'Bookmark'}
          </button>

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
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-300 hover:text-blue-700"
          >
            <BookOpen className="h-3.5 w-3.5 text-blue-600" />
            Cheat Sheet
          </button>
        </div>
      </div>

      {/* Clean 5-Tab Studio Switcher */}
      <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
        {(
          [
            { id: 'learn', label: 'Learn', icon: Eye },
            { id: 'walkthrough', label: 'Walkthrough', icon: Video },
            { id: 'code', label: 'Code & Test', icon: Code2 },
            { id: 'interview', label: 'Interview', icon: Briefcase },
            { id: 'mentor', label: 'Ask Mentor', icon: MessageSquare },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                active
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Learn */}
      {activeTab === 'learn' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                <Sparkles className="h-4 w-4" />
                Pattern Cue
              </div>
              <p className="mt-1.5 text-sm font-medium text-slate-900">{problem.pattern_trigger}</p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">Key Concept</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {problem.concept_summary}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">Problem Statement</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{problem.description}</p>
            </div>

            <div className="space-y-2">
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Examples
              </h4>
              {problem.examples.map((ex, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs"
                >
                  <div className="text-slate-700">
                    <span className="text-slate-500">Input: </span>
                    {ex.input}
                  </div>
                  <div className="mt-1 font-medium text-blue-700">
                    <span className="text-slate-500">Output: </span>
                    {ex.output}
                  </div>
                  {ex.explanation && (
                    <div className="mt-1 font-sans text-slate-500">{ex.explanation}</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <StateVisualizer visualizerType={problem.visualizer_type} />
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Constraints
              </h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 font-mono text-xs text-slate-700">
                {problem.constraints.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Walkthrough */}
      {activeTab === 'walkthrough' && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Approach Comparison (Brute → Better → Optimal)
              </h2>
              <p className="text-xs text-slate-500">
                Compare complexity and code across Python, C++, and Java
              </p>
            </div>
            <a
              href={problem.video_walkthrough_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
            >
              <Video className="h-4 w-4" />
              Watch Walkthrough
            </a>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {(['brute', 'better', 'optimal'] as const).map((tier) => {
              const app = problem.approaches[tier];
              const selected = approachTier === tier;
              return (
                <button
                  key={tier}
                  onClick={() => setApproachTier(tier)}
                  className={`rounded-xl border p-4 text-left transition ${
                    selected
                      ? 'border-blue-500 bg-blue-50/70 ring-1 ring-blue-500/20'
                      : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                      {tier === 'brute' ? 'Brute Force' : tier === 'better' ? 'Better' : 'Optimal'}
                    </span>
                    <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-700 ring-1 ring-slate-200">
                      {app.time}
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-slate-500">Space: {app.space}</div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">{app.summary}</p>
                </button>
              );
            })}
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
              <span className="text-xs font-semibold text-slate-200">
                {approachTier.toUpperCase()} Solution
              </span>
              <div className="flex gap-1">
                {(['python', 'cpp', 'java'] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setWalkthroughLang(lang)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold uppercase ${
                      walkthroughLang === lang
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {lang === 'cpp' ? 'C++' : lang}
                  </button>
                ))}
              </div>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-emerald-300">
              <code>{problem.approaches[approachTier].code[walkthroughLang]}</code>
            </pre>
          </div>
        </div>
      )}

      {/* TAB 3: Code & Test */}
      {activeTab === 'code' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs lg:col-span-5">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Description</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{problem.description}</p>
            </div>

            <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-3">
              <div className="text-[11px] font-semibold uppercase text-blue-700">Pattern Cue</div>
              <p className="mt-0.5 text-xs text-slate-800">{problem.pattern_trigger}</p>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase text-slate-500">Examples</div>
              {problem.examples.map((ex, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-[11px]"
                >
                  <div className="text-slate-700">In: {ex.input}</div>
                  <div className="font-medium text-blue-700">Out: {ex.output}</div>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 tabular-nums">
                  <Lightbulb className="h-4 w-4 text-blue-600" />
                  Hints ({hintsUnlocked}/3)
                </div>
                {hintsUnlocked < 3 && (
                  <button
                    onClick={() => setHintsUnlocked((h) => Math.min(3, h + 1))}
                    className="rounded-md bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-700"
                  >
                    Reveal Hint {hintsUnlocked + 1}
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {(['Hint 1: Pattern', 'Hint 2: Data Structure', 'Hint 3: Steps'] as const).map(
                  (label, idx) => {
                    const unlocked = idx < hintsUnlocked;
                    return (
                      <div
                        key={label}
                        className={`rounded-lg border p-2.5 text-xs ${
                          unlocked
                            ? 'border-blue-200 bg-blue-50 text-slate-800'
                            : 'border-slate-200 bg-white text-slate-400'
                        }`}
                      >
                        <div className="text-[11px] font-semibold">{label}</div>
                        <div className="mt-1">
                          {unlocked ? problem.hints[idx] : 'Locked — try thinking first.'}
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3.5 py-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 text-[11px]">
                    {(
                      [
                        { id: 'python', label: 'Python' },
                        { id: 'javascript', label: 'JS' },
                        { id: 'cpp', label: 'C++' },
                        { id: 'java', label: 'Java' },
                      ] as const
                    ).map((lang) => (
                      <button
                        key={lang.id}
                        onClick={() => setLanguage(lang.id)}
                        className={`rounded-md px-2.5 py-1 font-medium transition ${
                          language === lang.id
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => handleCodeChange(problem.starter_code[language])}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-slate-300 hover:text-slate-900"
                  >
                    Reset
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleRun('run')}
                    disabled={running}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Run
                  </button>
                  <button
                    onClick={() => handleRun('submit')}
                    disabled={running}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {running ? 'Running...' : 'Submit'}
                  </button>
                </div>
              </div>

              <CodeMirror
                value={currentCode}
                height="340px"
                theme={oneDark}
                extensions={cmExtensions}
                onChange={handleCodeChange}
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                  <Terminal className="h-4 w-4 text-blue-600" />
                  Test Results
                </div>
                {execResult && (
                  <div className="flex items-center gap-2 text-xs tabular-nums">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-semibold ${
                        execResult.status === 'Accepted'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {execResult.status} ({execResult.passed_count}/{execResult.total_count})
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {execResult.runtime_ms}ms
                    </span>
                  </div>
                )}
              </div>

              {execError && (
                <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                  {execError}
                </div>
              )}

              {!execResult && !execError && (
                <div className="py-6 text-center text-xs text-slate-400">
                  Run sample tests or submit to check all test cases.
                </div>
              )}

              {execResult?.compile_output && (
                <pre className="mt-3 whitespace-pre-wrap rounded-lg border border-rose-200 bg-rose-50 p-3 font-mono text-xs text-rose-800">
                  {execResult.compile_output}
                </pre>
              )}

              {execResult && execResult.results.length > 0 && (
                <div className="mt-3 space-y-2">
                  {execResult.results.map((r) => (
                    <div
                      key={r.test_id}
                      className={`rounded-lg border p-3 text-xs ${
                        r.passed
                          ? 'border-emerald-200 bg-emerald-50/60'
                          : 'border-rose-200 bg-rose-50/70'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-semibold">
                          {r.passed ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-rose-600" />
                          )}
                          <span className="text-slate-900">{r.label}</span>
                          {r.is_hidden && (
                            <span className="rounded bg-white px-1.5 py-0.5 text-[10px] text-slate-600 ring-1 ring-slate-200">
                              Hidden
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                          {r.runtime_ms}ms
                        </span>
                      </div>
                      <div className="mt-2 grid gap-1 font-mono text-[11px] text-slate-700">
                        <div>Input: {r.input_display}</div>
                        <div>Expected: {r.expected_display}</div>
                        <div className={r.passed ? 'text-emerald-700' : 'text-rose-700'}>
                          Actual: {r.actual_display}
                        </div>
                        {r.stderr && <div className="text-rose-700">Stderr: {r.stderr}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Interview */}
      {activeTab === 'interview' && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Asked By</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {problem.company_tags.map((c) => (
                  <span
                    key={c}
                    className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-blue-200 bg-blue-50/60 p-4">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                Common Follow-Up
              </h3>
              <p className="mt-1.5 text-sm text-slate-800">{problem.interview_followup}</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-semibold text-slate-900">Interview Variations</h2>
            <ul className="mt-3 space-y-2">
              {problem.interview_variations.map((v, idx) => (
                <li
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700"
                >
                  <span className="mr-2 font-mono font-bold text-blue-600">#{idx + 1}</span>
                  {v}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* TAB 5: Ask Mentor */}
      {activeTab === 'mentor' && (
        <div className="max-w-3xl space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Flag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Ask a Mentor</h2>
              <p className="mt-1 text-xs text-slate-500">
                Sends your current <strong>{language.toUpperCase()}</strong> code
                {execResult?.results.some((r) => !r.passed)
                  ? ' and latest failing test case'
                  : ''}{' '}
                to the mentor queue.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Your Question</label>
            <textarea
              rows={3}
              value={mentorNote}
              onChange={(e) => setMentorNote(e.target.value)}
              placeholder="Describe what edge case or step you are stuck on..."
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-900 p-3">
            <div className="mb-1.5 text-[11px] font-semibold text-slate-400">
              Code Snapshot ({language.toUpperCase()})
            </div>
            <pre className="max-h-40 overflow-auto font-mono text-[11px] text-slate-200">
              <code>{currentCode}</code>
            </pre>
          </div>

          {flagError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              {flagError}
            </div>
          )}

          {flagSuccess && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
              {flagSuccess}
            </div>
          )}

          <button
            onClick={handleFlagMentor}
            disabled={flagging}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Flag className="h-4 w-4" />
            {flagging ? 'Submitting...' : 'Submit Question'}
          </button>
        </div>
      )}
    </div>
  );
}

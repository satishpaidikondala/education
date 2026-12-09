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
  Code2,
  Eye,
  Flag,
  Flame,
  Lightbulb,
  MessageSquareCode,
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

interface ProblemStudioProps {
  problem: ProblemRecord;
  progress?: UserProblemProgress;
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

type StudioTab = 'learn' | 'walkthrough' | 'code' | 'interview' | 'mentor';

export function ProblemStudio({
  problem,
  progress,
  onBack,
  onOpenCheatSheet,
  onSaveProgress,
  onDoubtFlagged,
}: ProblemStudioProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('code');
  const [language, setLanguage] = useState<SupportedLanguage>(progress?.language ?? 'python');
  const [codeByLang, setCodeByLang] = useState<Record<SupportedLanguage, string>>(() => ({
    python: progress?.saved_code?.python ?? problem.starter_code.python,
    javascript: progress?.saved_code?.javascript ?? problem.starter_code.javascript,
    cpp: progress?.saved_code?.cpp ?? problem.starter_code.cpp,
    java: progress?.saved_code?.java ?? problem.starter_code.java,
  }));

  // Reset editor state when switching problems
  useEffect(() => {
    setLanguage(progress?.language ?? 'python');
    setCodeByLang({
      python: progress?.saved_code?.python ?? problem.starter_code.python,
      javascript: progress?.saved_code?.javascript ?? problem.starter_code.javascript,
      cpp: progress?.saved_code?.cpp ?? problem.starter_code.cpp,
      java: progress?.saved_code?.java ?? problem.starter_code.java,
    });
    setHintsUnlocked(progress?.hints_used ?? 0);
    setExecResult(null);
    setFlagSuccess(null);
  }, [problem.problem_id]);

  // 3-Level Hint Ladder
  const [hintsUnlocked, setHintsUnlocked] = useState<number>(progress?.hints_used ?? 0);

  // Walkthrough approach & code language tabs
  const [approachTier, setApproachTier] = useState<'brute' | 'better' | 'optimal'>('optimal');
  const [walkthroughLang, setWalkthroughLang] = useState<'python' | 'cpp' | 'java'>('python');

  // Execution state
  const [running, setRunning] = useState(false);
  const [execResult, setExecResult] = useState<ExecuteCodeResponse | null>(null);
  const [execError, setExecError] = useState<string | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Mentor flag state
  const [mentorNote, setMentorNote] = useState('');
  const [flagging, setFlagging] = useState(false);
  const [flagSuccess, setFlagSuccess] = useState<string | null>(null);

  useEffect(() => {
    setElapsedSec(0);
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [problem.problem_id]);

  const currentCode = codeByLang[language];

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
          mentorNote.trim() ||
          `Need help on Week ${problem.week_number} (${problem.pattern_tag}) during weekend class.`,
      });
      await onDoubtFlagged();
      setFlagSuccess('Snapshot added to the Weekend Mentor Class Queue!');
      setMentorNote('');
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
      {/* Studio Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Roadmap
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-slate-400">
                W{problem.week_number} • {problem.problem_id}
              </span>
              <h1 className="text-base font-bold text-slate-100">{problem.title}</h1>
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                  problem.difficulty === 'Easy'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : problem.difficulty === 'Medium'
                      ? 'bg-amber-500/15 text-amber-300'
                      : 'bg-rose-500/15 text-rose-300'
                }`}
              >
                {problem.difficulty}
              </span>
              {problem.is_last_minute_100 && (
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                  <Flame className="h-3 w-3" />
                  Last Minute 100
                </span>
              )}
            </div>
            <div className="mt-0.5 text-xs text-cyan-300">
              Pattern Clue: {problem.pattern_tag}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono text-xs text-slate-300">
            ⏱ {formatTimer(elapsedSec)}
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
                ? 'border-rose-500/50 bg-rose-500/20 text-rose-200'
                : 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
            title="Bookmark for 3/7/21-day spaced repetition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {progress?.status === 'needs_revision' ? 'Queued for Revision' : 'Needs Revision'}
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
            className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Cheat Sheet
          </button>
        </div>
      </div>

      {/* 5-Tab Studio Switcher */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-800 bg-slate-900/60 p-1.5">
        {(
          [
            { id: 'learn', label: '1. Learn & Visualize', icon: Eye },
            { id: 'walkthrough', label: '2. Walkthrough (Brute → Optimal)', icon: Video },
            { id: 'code', label: '3. Code & Test', icon: Code2 },
            { id: 'interview', label: '4. Real Interview Context', icon: Briefcase },
            { id: 'mentor', label: '5. Ask Mentor', icon: MessageSquareCode },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Learn & Visualize */}
      {activeTab === 'learn' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                <Sparkles className="h-4 w-4" />
                Pattern Trigger Box
              </div>
              <p className="mt-1.5 text-sm font-medium text-cyan-100">{problem.pattern_trigger}</p>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-100">5-Minute Concept Summary</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                {problem.concept_summary}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-100">Problem Statement</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{problem.description}</p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Examples</h4>
              {problem.examples.map((ex, i) => (
                <div key={i} className="rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-xs">
                  <div className="text-slate-300">
                    <span className="text-slate-500">Input: </span>
                    {ex.input}
                  </div>
                  <div className="mt-1 text-emerald-300">
                    <span className="text-slate-500">Output: </span>
                    {ex.output}
                  </div>
                  {ex.explanation && (
                    <div className="mt-1 font-sans text-slate-400">{ex.explanation}</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <StateVisualizer visualizerType={problem.visualizer_type} />
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Constraints</h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 font-mono text-xs text-slate-300">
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
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-100">
                Brute → Better → Optimal Intuition Walkthrough
              </h2>
              <p className="text-xs text-slate-400">
                Compare time/space trade-offs step-by-step across C++, Java, and Python
              </p>
            </div>
            <a
              href={problem.video_walkthrough_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
            >
              <Video className="h-4 w-4" />
              Watch Whiteboard Video
            </a>
          </div>

          {/* 3-Approach Comparison Cards */}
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
                      ? 'border-indigo-500 bg-indigo-500/15 ring-1 ring-indigo-500/40'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                      {tier === 'brute' ? '1. Brute Force' : tier === 'better' ? '2. Better' : '3. Optimal'}
                    </span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-emerald-300">
                      {app.time}
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-slate-400">Space: {app.space}</div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-200">{app.summary}</p>
                </button>
              );
            })}
          </div>

          {/* Multi-Language Editorial Code */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
              <span className="text-xs font-semibold text-slate-300">
                {approachTier.toUpperCase()} Implementation
              </span>
              <div className="flex gap-1.5">
                {(['python', 'cpp', 'java'] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setWalkthroughLang(lang)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold uppercase ${
                      walkthroughLang === lang
                        ? 'bg-indigo-600 text-white'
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

      {/* TAB 3: Split-Screen Code & Test Studio */}
      {activeTab === 'code' && (
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Left Pane: Problem Prompt, Examples & 3-Level Hint Ladder */}
          <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 lg:col-span-5">
            <div>
              <h2 className="text-sm font-bold text-slate-100">Problem Prompt</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{problem.description}</p>
            </div>

            <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-3">
              <div className="text-[11px] font-bold uppercase text-cyan-300">Pattern Clue</div>
              <p className="mt-0.5 text-xs text-cyan-100">{problem.pattern_trigger}</p>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase text-slate-400">Sample Cases</div>
              {problem.examples.map((ex, i) => (
                <div key={i} className="rounded-lg border border-slate-800 bg-slate-950 p-2.5 font-mono text-[11px]">
                  <div className="text-slate-300">In: {ex.input}</div>
                  <div className="text-emerald-300">Out: {ex.output}</div>
                </div>
              ))}
            </div>

            {/* 3-Level Hint Ladder */}
            <div className="rounded-xl border border-amber-500/30 bg-slate-950/80 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                  <Lightbulb className="h-4 w-4" />
                  3-Level Hint Ladder ({hintsUnlocked}/3 unlocked)
                </div>
                {hintsUnlocked < 3 && (
                  <button
                    onClick={() => setHintsUnlocked((h) => Math.min(3, h + 1))}
                    className="rounded-lg bg-amber-500/20 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/30"
                  >
                    Reveal Hint {hintsUnlocked + 1}
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {(['Hint 1: Pattern Name', 'Hint 2: Key Data Structure', 'Hint 3: Step-by-Step Pseudocode'] as const).map(
                  (label, idx) => {
                    const unlocked = idx < hintsUnlocked;
                    return (
                      <div
                        key={label}
                        className={`rounded-lg border p-2.5 text-xs ${
                          unlocked
                            ? 'border-amber-500/30 bg-amber-500/10 text-amber-100'
                            : 'border-slate-800 bg-slate-900/60 text-slate-500'
                        }`}
                      >
                        <div className="font-semibold text-[11px]">{label}</div>
                        <div className="mt-1">
                          {unlocked ? problem.hints[idx] : 'Locked — try thinking before revealing.'}
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
              {hintsUnlocked >= 2 && (
                <p className="text-[11px] text-amber-300/80">
                  Note: Solving after Hint 2/3 marks this problem <code>solved_with_hint</code> and schedules a 3-day spaced repetition review.
                </p>
              )}
            </div>
          </div>

          {/* Right Pane: Code Editor + Judge0/Sandbox Test Runner */}
          <div className="flex flex-col gap-3 lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-200 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="python">Python 3 (Live Sandbox)</option>
                    <option value="javascript">JavaScript (Node 22 Sandbox)</option>
                    <option value="cpp">C++17 (Judge0 CE)</option>
                    <option value="java">Java 17 (Judge0 CE)</option>
                  </select>
                  <button
                    onClick={() =>
                      setCodeByLang((prev) => ({
                        ...prev,
                        [language]: problem.starter_code[language],
                      }))
                    }
                    className="rounded-lg border border-slate-700 px-2 py-1 text-[11px] text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  >
                    Reset Starter
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleRun('run')}
                    disabled={running}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-50"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Run Samples
                  </button>
                  <button
                    onClick={() => handleRun('submit')}
                    disabled={running}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {running ? 'Executing...' : 'Submit All Tests'}
                  </button>
                </div>
              </div>

              <CodeMirror
                value={currentCode}
                height="340px"
                theme={oneDark}
                extensions={cmExtensions}
                onChange={(val) =>
                  setCodeByLang((prev) => ({
                    ...prev,
                    [language]: val,
                  }))
                }
              />
            </div>

            {/* Execution Console & Test Results */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                  <Terminal className="h-4 w-4 text-indigo-400" />
                  Test Execution Console
                </div>
                {execResult && (
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold ${
                        execResult.status === 'Accepted'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {execResult.status} ({execResult.passed_count}/{execResult.total_count})
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {execResult.runtime_ms}ms • {execResult.engine}
                    </span>
                  </div>
                )}
              </div>

              {execError && (
                <div className="mt-3 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                  {execError}
                </div>
              )}

              {!execResult && !execError && (
                <div className="py-6 text-center text-xs text-slate-500">
                  Click <strong>Run Samples</strong> or <strong>Submit All Tests</strong> to execute against sample + hidden edge-case suites.
                </div>
              )}

              {execResult?.compile_output && (
                <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-rose-500/30 bg-slate-950 p-3 font-mono text-xs text-rose-300">
                  {execResult.compile_output}
                </pre>
              )}

              {execResult && execResult.results.length > 0 && (
                <div className="mt-3 space-y-2">
                  {execResult.results.map((r) => (
                    <div
                      key={r.test_id}
                      className={`rounded-xl border p-3 text-xs ${
                        r.passed
                          ? 'border-emerald-500/30 bg-emerald-500/5'
                          : 'border-rose-500/30 bg-rose-500/10'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-semibold">
                          {r.passed ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          ) : (
                            <XCircle className="h-4 w-4 text-rose-400" />
                          )}
                          <span className="text-slate-100">{r.label}</span>
                          {r.is_hidden && (
                            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                              Hidden Edge Case
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[11px] text-slate-400">{r.runtime_ms}ms</span>
                      </div>
                      <div className="mt-2 grid gap-1 font-mono text-[11px] text-slate-300">
                        <div>Input: {r.input_display}</div>
                        <div>Expected: {r.expected_display}</div>
                        <div className={r.passed ? 'text-emerald-300' : 'text-rose-300'}>
                          Actual: {r.actual_display}
                        </div>
                        {r.stderr && <div className="text-rose-300">Stderr: {r.stderr}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Real Interview Context */}
      {activeTab === 'interview' && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-100">Company Frequency Tags</h2>
              <p className="text-xs text-slate-400">Reported in recent campus &amp; off-campus SDE-1 rounds</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {problem.company_tags.map((c) => (
                  <span
                    key={c}
                    className="rounded-xl border border-indigo-500/30 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-200"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Primary Candidate Follow-Up Question
              </h3>
              <p className="mt-1.5 text-sm text-amber-100">{problem.interview_followup}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <h2 className="text-base font-bold text-slate-100">Common Interview Twists &amp; Variations</h2>
            <p className="text-xs text-slate-400">
              Interviewers often add memory, streaming, or duplicate constraints after you pass the core prompt:
            </p>
            <ul className="mt-3 space-y-2.5">
              {problem.interview_variations.map((v, idx) => (
                <li
                  key={idx}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-200"
                >
                  <span className="mr-2 font-bold text-indigo-400">#{idx + 1}</span>
                  {v}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* TAB 5: Ask Mentor */}
      {activeTab === 'mentor' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 max-w-3xl space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
              <Flag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                Flag for Weekend Mentor Live Class
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                One click snapshots your current <strong>{language.toUpperCase()}</strong> editor code
                {execResult?.results.some((r) => !r.passed)
                  ? ' and your latest failing test case'
                  : ''}{' '}
                directly into the cohort mentor&apos;s weekend doubt queue.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300">
              What are you stuck on? (Edge case, TLE, or intuition gap)
            </label>
            <textarea
              rows={3}
              value={mentorNote}
              onChange={(e) => setMentorNote(e.target.value)}
              placeholder="e.g., My sliding window fails on 'abba' when left jumps backward — why?"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
            <div className="mb-1.5 text-[11px] font-semibold text-slate-400">
              Code Snapshot Preview ({language.toUpperCase()})
            </div>
            <pre className="max-h-40 overflow-auto font-mono text-[11px] text-slate-300">
              <code>{currentCode}</code>
            </pre>
          </div>

          {flagSuccess && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-3 text-xs font-medium text-emerald-200">
              {flagSuccess}
            </div>
          )}

          <button
            onClick={handleFlagMentor}
            disabled={flagging}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            <Flag className="h-4 w-4" />
            {flagging ? 'Sending Snapshot...' : 'Flag for Weekend Class'}
          </button>
        </div>
      )}
    </div>
  );
}

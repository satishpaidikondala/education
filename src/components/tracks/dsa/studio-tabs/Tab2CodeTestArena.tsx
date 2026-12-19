'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { oneDark } from '@codemirror/theme-one-dark';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock,
  Code2,
  Cpu,
  FlaskConical,
  Loader2,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Send,
  Terminal,
  XCircle,
} from 'lucide-react';
import type {
  ExecuteCodeResponse,
  ProblemRecord,
  SupportedLanguage,
  UserProblemProgress,
} from '@shared/types';
import { executeCode, patchDsaDraft } from '@/lib/api/dsa-client';
import { getDraftStorageKey } from '@/lib/dsa/catalog-utils';

export interface ExternalCodeLoadRequest {
  seq: number;
  code: string;
  language: SupportedLanguage;
}

interface Tab2CodeTestArenaProps {
  userId?: string;
  problem: ProblemRecord;
  progress?: UserProblemProgress;
  preferredLang?: SupportedLanguage;
  hintsUsed?: number;
  hasNextProblem?: boolean;
  onNextProblem?: () => void;
  onOpenVisualizer?: () => void;
  externalLoadRequest?: ExternalCodeLoadRequest | null;
  onChangePreferredLang?: (lang: SupportedLanguage) => void;
  onProgressUpdated: (updated: UserProblemProgress) => void;
}

const LANGUAGE_LABELS: Array<{ id: SupportedLanguage; label: string }> = [
  { id: 'python', label: 'Python 3' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'cpp', label: 'C++ 17' },
  { id: 'java', label: 'Java' },
];

type ExecutionResultPayload = ExecuteCodeResponse & {
  first_failed_case_index?: number;
  updated?: UserProblemProgress;
};

type DeckTab = 'samples' | 'custom' | 'results';

function getLanguageExtension(lang: SupportedLanguage) {
  switch (lang) {
    case 'cpp':
      return [cpp()];
    case 'java':
      return [java()];
    case 'javascript':
      return [javascript({ typescript: false })];
    case 'python':
    default:
      return [python()];
  }
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function readLocalDraft(
  userId: string | undefined,
  problemId: string,
  lang: SupportedLanguage
): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(getDraftStorageKey(userId, problemId, lang));
  } catch {
    return null;
  }
}

function writeLocalDraft(
  userId: string | undefined,
  problemId: string,
  lang: SupportedLanguage,
  value: string
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getDraftStorageKey(userId, problemId, lang), value);
  } catch {
    // ignore storage quota errors
  }
}

function clearLocalDraft(
  userId: string | undefined,
  problemId: string,
  lang: SupportedLanguage
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(getDraftStorageKey(userId, problemId, lang));
  } catch {
    // ignore storage errors
  }
}

export function Tab2CodeTestArena({
  userId,
  problem,
  progress,
  preferredLang,
  hintsUsed: externalHintsUsed,
  hasNextProblem = false,
  onNextProblem,
  onOpenVisualizer,
  externalLoadRequest,
  onChangePreferredLang,
  onProgressUpdated,
}: Tab2CodeTestArenaProps) {
  const initialLang: SupportedLanguage = preferredLang ?? progress?.language ?? 'python';
  const preferredLangRef = useRef<SupportedLanguage | undefined>(preferredLang);
  preferredLangRef.current = preferredLang;

  const [language, setLanguage] = useState<SupportedLanguage>(initialLang);
  const [code, setCode] = useState<string>(
    progress?.saved_code?.[initialLang] ??
      readLocalDraft(userId, problem.problem_id, initialLang) ??
      problem.starter_code[initialLang] ??
      ''
  );
  const [elapsedSec, setElapsedSec] = useState<number>(0);

  const visibleSamples = useMemo(
    () => problem.test_cases.filter((tc) => !tc.isHidden),
    [problem.test_cases]
  );

  const [selectedSampleIdx, setSelectedSampleIdx] = useState<number>(0);
  const [customArgsJson, setCustomArgsJson] = useState<string>(
    JSON.stringify(visibleSamples[0]?.args ?? [], null, 2)
  );
  const [customExpectedJson, setCustomExpectedJson] = useState<string>(
    visibleSamples[0]?.expected !== undefined ? JSON.stringify(visibleSamples[0].expected) : ''
  );
  const [customParseError, setCustomParseError] = useState<string | null>(null);

  const [isRunning, setIsRunning] = useState<'run' | 'custom' | 'submit' | null>(null);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [pendingExternalLoad, setPendingExternalLoad] = useState<{
    language: SupportedLanguage;
    code: string;
  } | null>(null);
  const [execError, setExecError] = useState<string | null>(null);
  const [execResult, setExecResult] = useState<ExecutionResultPayload | null>(null);
  const [deckTab, setDeckTab] = useState<DeckTab>('samples');
  const [editorExpanded, setEditorExpanded] = useState<boolean>(false);

  const draftTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastLoadSeqRef = useRef<number>(0);
  const codeRef = useRef<string>(code);
  codeRef.current = code;
  const languageRef = useRef<SupportedLanguage>(language);
  languageRef.current = language;
  const hintsUsed = externalHintsUsed ?? progress?.hints_used ?? 0;

  // Sync state when switching problems
  useEffect(() => {
    const nextLang: SupportedLanguage =
      preferredLangRef.current ?? progress?.language ?? 'python';
    setLanguage(nextLang);
    setCode(
      progress?.saved_code?.[nextLang] ??
        readLocalDraft(userId, problem.problem_id, nextLang) ??
        problem.starter_code[nextLang] ??
        ''
    );
    setElapsedSec(0);
    setConfirmReset(false);
    setPendingExternalLoad(null);
    setExecError(null);
    setExecResult(null);
    setDeckTab('samples');
    setSelectedSampleIdx(0);
    setSaveState('idle');
    setCustomParseError(null);
    setCustomArgsJson(JSON.stringify(visibleSamples[0]?.args ?? [], null, 2));
    setCustomExpectedJson(
      visibleSamples[0]?.expected !== undefined ? JSON.stringify(visibleSamples[0].expected) : ''
    );
  }, [
    userId,
    problem.problem_id,
    problem.starter_code,
    progress?.language,
    progress?.saved_code,
    visibleSamples,
  ]);

  const applyLoadedCode = useCallback(
    (nextLang: SupportedLanguage, nextCode: string) => {
      setLanguage(nextLang);
      setCode(nextCode);
      onChangePreferredLang?.(nextLang);
      writeLocalDraft(userId, problem.problem_id, nextLang, nextCode);
      setPendingExternalLoad(null);
      setExecResult(null);
      setExecError(null);
    },
    [onChangePreferredLang, problem.problem_id, userId]
  );

  // Apply explicit "Load into Editor" request from Solutions tab (confirm if dirty)
  useEffect(() => {
    if (!externalLoadRequest || externalLoadRequest.seq === lastLoadSeqRef.current) return;
    lastLoadSeqRef.current = externalLoadRequest.seq;
    const starterForCurrent = (problem.starter_code[languageRef.current] ?? '').trim();
    const currentTrimmed = codeRef.current.trim();
    const targetTrimmed = externalLoadRequest.code.trim();
    const isDirty =
      currentTrimmed.length > 0 &&
      currentTrimmed !== starterForCurrent &&
      currentTrimmed !== targetTrimmed;

    if (isDirty) {
      setPendingExternalLoad({
        language: externalLoadRequest.language,
        code: externalLoadRequest.code,
      });
      return;
    }

    applyLoadedCode(externalLoadRequest.language, externalLoadRequest.code);
  }, [applyLoadedCode, externalLoadRequest, problem.starter_code]);

  // Keep language synced when changed from Solutions tab
  useEffect(() => {
    if (!preferredLang || preferredLang === language) return;
    setLanguage(preferredLang);
    const nextCode =
      progress?.saved_code?.[preferredLang] ??
      readLocalDraft(userId, problem.problem_id, preferredLang) ??
      problem.starter_code[preferredLang] ??
      '';
    setCode(nextCode);
  }, [
    preferredLang,
    language,
    problem.problem_id,
    problem.starter_code,
    progress?.saved_code,
    userId,
  ]);

  // Active solve timer while coding
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [problem.problem_id]);

  // Clear pending debounce timer on unmount
  useEffect(() => {
    return () => {
      if (draftTimerRef.current) {
        clearTimeout(draftTimerRef.current);
      }
    };
  }, []);

  const extensions = useMemo(() => getLanguageExtension(language), [language]);

  const persistDraft = async (overrides?: {
    nextLanguage?: SupportedLanguage;
    nextCode?: string;
  }) => {
    setSaveState('saving');
    try {
      const res = await patchDsaDraft({
        problem_id: problem.problem_id,
        language: overrides?.nextLanguage ?? language,
        code: overrides?.nextCode ?? code,
        hints_used: hintsUsed,
      });
      onProgressUpdated(res.updated);
      setSaveState('saved');
    } catch {
      setSaveState('error');
    }
  };

  const scheduleDraftSave = (overrides: { nextLanguage?: SupportedLanguage; nextCode?: string }) => {
    if (overrides.nextCode !== undefined) {
      writeLocalDraft(
        userId,
        problem.problem_id,
        overrides.nextLanguage ?? language,
        overrides.nextCode
      );
    }
    if (draftTimerRef.current) {
      clearTimeout(draftTimerRef.current);
    }
    setSaveState('idle');
    draftTimerRef.current = setTimeout(() => {
      void persistDraft(overrides);
    }, 900);
  };

  const handleLanguageChange = (nextLang: SupportedLanguage) => {
    setLanguage(nextLang);
    onChangePreferredLang?.(nextLang);
    setConfirmReset(false);
    const savedForLang =
      progress?.saved_code?.[nextLang] ?? readLocalDraft(userId, problem.problem_id, nextLang);
    const nextCode = savedForLang ?? problem.starter_code[nextLang] ?? '';
    setCode(nextCode);
    setExecResult(null);
    setExecError(null);
    void persistDraft({ nextLanguage: nextLang, nextCode });
  };

  const handleResetStarter = () => {
    const starter = problem.starter_code[language] ?? '';
    if (code !== starter && !confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3000);
      return;
    }
    setConfirmReset(false);
    clearLocalDraft(userId, problem.problem_id, language);
    setCode(starter);
    void persistDraft({ nextCode: starter });
  };

  const handleExecute = async (mode: 'run' | 'custom' | 'submit') => {
    let customArgs: unknown[] | undefined;
    let customExpected: unknown;

    if (mode === 'custom') {
      try {
        const parsedArgs = JSON.parse(customArgsJson);
        if (!Array.isArray(parsedArgs)) {
          setCustomParseError('Custom input must be a JSON array of arguments, e.g. [[2,7,11,15], 9].');
          return;
        }
        customArgs = parsedArgs;
        if (customExpectedJson.trim().length > 0) {
          customExpected = JSON.parse(customExpectedJson);
        }
        setCustomParseError(null);
      } catch {
        setCustomParseError('Invalid JSON format in Custom Input or Expected Output.');
        return;
      }
    }

    setIsRunning(mode);
    setExecError(null);
    setDeckTab('results');
    try {
      const res = await executeCode({
        problem_id: problem.problem_id,
        language,
        code,
        mode: mode === 'submit' ? 'submit' : 'run',
        hints_used: hintsUsed,
        time_taken_sec: Math.max(1, elapsedSec),
        ...(customArgs ? { custom_args: customArgs, custom_expected: customExpected } : {}),
      });
      setExecResult(res);
      if (res.updated) {
        onProgressUpdated(res.updated);
      }
    } catch (err) {
      setExecError(err instanceof Error ? err.message : 'Code execution failed.');
    } finally {
      setIsRunning(null);
    }
  };

  const activeSample = visibleSamples[Math.min(selectedSampleIdx, Math.max(0, visibleSamples.length - 1))];

  return (
    <section
      onKeyDownCapture={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          if (isRunning === null) {
            void handleExecute(e.shiftKey ? 'submit' : deckTab === 'custom' ? 'custom' : 'run');
          }
        }
      }}
      className="flex h-full min-h-[520px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#0F1624]"
    >
      {/* Clean Editor Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-[#11192B]">
        <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-0.5 dark:border-white/10 dark:bg-[#0B101B]">
          {LANGUAGE_LABELS.map((item) => {
            const active = language === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLanguageChange(item.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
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

        <div className="flex items-center gap-1.5">
          {onOpenVisualizer && (
            <button
              type="button"
              onClick={onOpenVisualizer}
              className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-100 dark:border-blue-400/30 dark:bg-blue-500/15 dark:text-blue-200"
            >
              <Cpu className="h-3 w-3" />
              <span className="hidden sm:inline">Dry-Run</span>
            </button>
          )}

          <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-[11px] font-semibold text-slate-600 tabular-nums dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
            <Clock className="h-3 w-3 text-blue-600 dark:text-blue-400" />
            {formatTimer(elapsedSec)}
          </span>

          {saveState === 'saving' && (
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Saving...
            </span>
          )}
          {saveState === 'saved' && (
            <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
              Saved
            </span>
          )}

          <button
            type="button"
            onClick={() => setEditorExpanded((v) => !v)}
            title={editorExpanded ? 'Restore test console' : 'Expand code editor'}
            aria-label={editorExpanded ? 'Restore test console' : 'Expand code editor'}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
          >
            {editorExpanded ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={handleResetStarter}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
              confirmReset
                ? 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-400/35 dark:bg-rose-500/15 dark:text-rose-200'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
            }`}
            title="Reset to starter template"
          >
            <RotateCcw className="h-3 w-3" />
            {confirmReset ? 'Confirm?' : 'Reset'}
          </button>
        </div>
      </div>

      {/* Inline Confirmation when replacing dirty editor code from Solutions tab */}
      {pendingExternalLoad && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-200">
          <span>Replace your unsaved editor code with the reference solution?</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                applyLoadedCode(pendingExternalLoad.language, pendingExternalLoad.code)
              }
              className="rounded-md bg-amber-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-amber-700"
            >
              Replace Code
            </button>
            <button
              type="button"
              onClick={() => setPendingExternalLoad(null)}
              className="rounded-md border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-800 transition hover:bg-amber-100 dark:border-amber-400/30 dark:bg-transparent dark:text-amber-200"
            >
              Keep Mine
            </button>
          </div>
        </div>
      )}

      {/* CodeMirror Editor */}
      <div className="min-h-[220px] flex-1 overflow-auto bg-[#282c34]">
        <CodeMirror
          value={code}
          height="100%"
          minHeight="240px"
          theme={oneDark}
          extensions={extensions}
          onChange={(val) => {
            setCode(val);
            scheduleDraftSave({ nextCode: val });
          }}
        />
      </div>

      {/* Action Footer & Deck Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-[#11192B]">
        <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-0.5 dark:border-white/10 dark:bg-[#0B101B]">
          <button
            type="button"
            onClick={() => setDeckTab('samples')}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
              deckTab === 'samples'
                ? 'bg-slate-900 text-white dark:bg-white/15'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Testcases ({visibleSamples.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setDeckTab('custom')}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
              deckTab === 'custom'
                ? 'bg-slate-900 text-white dark:bg-white/15'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            <FlaskConical className="h-3.5 w-3.5" />
            <span>Custom</span>
          </button>
          <button
            type="button"
            onClick={() => setDeckTab('results')}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
              deckTab === 'results'
                ? 'bg-slate-900 text-white dark:bg-white/15'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>Result</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isRunning !== null}
            onClick={() => void handleExecute(deckTab === 'custom' ? 'custom' : 'run')}
            title="Shortcut: Ctrl/Cmd + Enter"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10"
          >
            {isRunning === 'run' || isRunning === 'custom' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            )}
            <span>{deckTab === 'custom' ? 'Run Custom' : 'Run Sample'}</span>
          </button>
          <button
            type="button"
            disabled={isRunning !== null}
            onClick={() => void handleExecute('submit')}
            title="Shortcut: Ctrl/Cmd + Shift + Enter"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50 dark:bg-emerald-500 dark:hover:bg-emerald-400"
          >
            {isRunning === 'submit' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            <span>Submit</span>
          </button>
        </div>
      </div>

      {/* Console / Test Deck Panel */}
      {!editorExpanded && (
        <div className="h-52 shrink-0 overflow-y-auto border-t border-slate-200 bg-white p-3.5 dark:border-white/10 dark:bg-[#0B101B]">
          {deckTab === 'samples' ? (
            <div className="space-y-2.5">
              {visibleSamples.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {visibleSamples.map((tc, idx) => (
                    <button
                      key={tc.id || idx}
                      type="button"
                      onClick={() => setSelectedSampleIdx(idx)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                        selectedSampleIdx === idx
                          ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-300 dark:bg-blue-500/15 dark:text-blue-200 dark:ring-blue-400/40'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 dark:bg-white/5 dark:text-slate-300'
                      }`}
                    >
                      Case {idx + 1}
                    </button>
                  ))}
                </div>
              )}

              {activeSample ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-xs dark:border-white/10 dark:bg-[#0F1624]">
                    <div className="mb-1 font-sans text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Input ({activeSample.label})
                    </div>
                    <div className="break-words text-slate-800 dark:text-slate-100">
                      {activeSample.inputDisplay}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-xs dark:border-white/10 dark:bg-[#0F1624]">
                    <div className="mb-1 font-sans text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Expected Output
                    </div>
                    <div className="break-words font-semibold text-emerald-700 dark:text-emerald-300">
                      {JSON.stringify(activeSample.expected)}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500">No visible sample cases defined.</p>
              )}
            </div>
          ) : deckTab === 'custom' ? (
            <div className="space-y-2.5">
              <div className="grid gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Arguments JSON Array
                  </label>
                  <textarea
                    value={customArgsJson}
                    onChange={(e) => setCustomArgsJson(e.target.value)}
                    rows={3}
                    placeholder="[[2,7,11,15], 9]"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2 font-mono text-xs text-slate-800 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0F1624] dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Expected JSON (Optional)
                  </label>
                  <textarea
                    value={customExpectedJson}
                    onChange={(e) => setCustomExpectedJson(e.target.value)}
                    rows={3}
                    placeholder="[0, 1]"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2 font-mono text-xs text-slate-800 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0F1624] dark:text-slate-100"
                  />
                </div>
              </div>
              {customParseError && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {customParseError}
                </p>
              )}
            </div>
          ) : execError ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-400/25 dark:bg-rose-500/10 dark:text-rose-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <div className="font-bold">Execution Error</div>
                <p className="mt-0.5">{execError}</p>
              </div>
            </div>
          ) : !execResult ? (
            <div className="flex h-full min-h-[120px] items-center justify-center text-xs text-slate-500 dark:text-slate-400">
              Press <kbd className="mx-1 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px]">Ctrl+Enter</kbd> or click <span className="mx-1 font-semibold text-slate-700 dark:text-slate-200">Run Sample</span> to inspect live test output.
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {execResult.status === 'Accepted' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                  )}
                  <span
                    className={`text-sm font-bold ${
                      execResult.status === 'Accepted'
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {execResult.status}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    ({execResult.passed_count}/{execResult.total_count} passed)
                  </span>
                  {execResult.status === 'Accepted' && execResult.updated?.next_revision_due && (
                    <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-200">
                      Review scheduled (+3d/+7d/+21d) — hint used
                    </span>
                  )}
                  {execResult.status === 'Accepted' && hasNextProblem && onNextProblem && (
                    <button
                      type="button"
                      onClick={onNextProblem}
                      className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-blue-700"
                    >
                      Next Problem
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="rounded bg-slate-100 px-2 py-0.5 dark:bg-white/5">
                    {execResult.engine}
                  </span>
                  <span>{execResult.runtime_ms} ms</span>
                </div>
              </div>

              {execResult.compile_output && (
                <pre className="overflow-x-auto rounded-lg border border-rose-200 bg-rose-50 p-2.5 font-mono text-[11px] text-rose-800 dark:border-rose-400/25 dark:bg-rose-500/10 dark:text-rose-200">
                  {execResult.compile_output}
                </pre>
              )}

              {typeof execResult.first_failed_case_index === 'number' &&
                execResult.first_failed_case_index >= 0 && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-800 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-200">
                    Failed on suite case #{execResult.first_failed_case_index + 1}. Hidden test values remain redacted — check boundary constraints and retry.
                  </div>
                )}

              <div className="grid gap-2 sm:grid-cols-2">
                {execResult.results.map((r, idx) => (
                  <div
                    key={r.test_id || idx}
                    className={`rounded-lg border p-2.5 font-mono text-[11px] ${
                      r.passed
                        ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-400/25 dark:bg-emerald-500/10'
                        : 'border-rose-200 bg-rose-50/40 dark:border-rose-400/25 dark:bg-rose-500/10'
                    }`}
                  >
                    <div className="flex items-center justify-between font-sans font-semibold">
                      <span className="text-slate-800 dark:text-slate-100">
                        {r.label} {r.is_hidden ? '(Hidden)' : ''}
                      </span>
                      <span
                        className={
                          r.passed
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-rose-700 dark:text-rose-300'
                        }
                      >
                        {r.passed ? 'Passed' : 'Failed'}
                      </span>
                    </div>
                    {!r.is_hidden && (
                      <div className="mt-1 space-y-0.5 text-[11px]">
                        <div className="text-slate-600 dark:text-slate-300">
                          In: {r.input_display}
                        </div>
                        <div className="text-emerald-700 dark:text-emerald-300">
                          Exp: {r.expected_display}
                        </div>
                        <div
                          className={
                            r.passed
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'font-semibold text-rose-700 dark:text-rose-300'
                          }
                        >
                          Out: {r.actual_display}
                        </div>
                      </div>
                    )}
                    {r.stderr && (
                      <div className="mt-1 text-rose-700 dark:text-rose-300">{r.stderr}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

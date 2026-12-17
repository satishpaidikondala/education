'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  GitBranch,
  RotateCcw,
  Send,
  Terminal,
  XCircle,
} from 'lucide-react';
import {
  cloneGitState,
  executeGitCommand,
  resolveHeadCommitId,
  type GitDagState,
} from '@/lib/core-cs/git-dag-engine';
import type { CoreCsProblem, UserCoreCsProgress } from '@/modules/core-cs/types';
import { renderInlineMarkdown } from './CoreCsMarkdown';

function GitDagSvg({ state }: { state: GitDagState }) {
  const layout = useMemo(() => {
    const ids = Object.keys(state.commits);
    const coords = new Map<string, { x: number; y: number }>();

    const mainAncestors = new Set<string>();
    let walk: string | undefined = state.branches.main;
    while (walk && state.commits[walk]) {
      mainAncestors.add(walk);
      walk = state.commits[walk]!.parents[0];
    }

    ids.forEach((id, idx) => {
      const lane = mainAncestors.has(id)
        ? 0
        : state.commits[id]?.remoteOnly
          ? 2
          : 1;
      coords.set(id, {
        x: 70 + idx * 115,
        y: 65 + lane * 85,
      });
    });

    const remoteList = state.remoteCommits ? Object.values(state.remoteCommits) : [];
    remoteList.forEach((rc, rIdx) => {
      coords.set(rc.id, {
        x: 70 + (ids.length + rIdx) * 115,
        y: 235,
      });
    });

    return {
      coords,
      allNodes: [...Object.values(state.commits), ...remoteList],
      width: Math.max(560, (ids.length + remoteList.length) * 125 + 60),
    };
  }, [state]);

  const headCommit = resolveHeadCommitId(state);

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-slate-950 p-4">
      <svg
        width={layout.width}
        height={310}
        viewBox={`0 0 ${layout.width} 310`}
        className="block"
      >
        {layout.allNodes.map((node) => {
          const to = layout.coords.get(node.id);
          if (!to) return null;
          return node.parents.map((pId) => {
            const from = layout.coords.get(pId);
            if (!from) return null;
            return (
              <line
                key={`${pId}->${node.id}`}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={node.remoteOnly ? '#F59E0B' : '#64748B'}
                strokeWidth={2.5}
                strokeDasharray={node.remoteOnly ? '5 4' : undefined}
              />
            );
          });
        })}

        {layout.allNodes.map((node) => {
          const pos = layout.coords.get(node.id);
          if (!pos) return null;
          const isHead = headCommit === node.id;
          const localRefs = Object.entries(state.branches)
            .filter(([, cid]) => cid === node.id)
            .map(([name]) => name);
          const remoteRefs = Object.entries(state.remoteBranches)
            .filter(([, cid]) => cid === node.id)
            .map(([name]) => name);

          return (
            <g key={node.id}>
              <circle
                cx={pos.x}
                cy={pos.y}
                r={19}
                fill={node.remoteOnly ? '#78350F' : isHead ? '#2563EB' : '#1E293B'}
                stroke={isHead ? '#93C5FD' : '#94A3B8'}
                strokeWidth={2.5}
              />
              <text
                x={pos.x}
                y={pos.y + 4}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="11"
                fontWeight="700"
                fontFamily="monospace"
              >
                {node.id}
              </text>
              <text
                x={pos.x}
                y={pos.y + 34}
                textAnchor="middle"
                fill="#CBD5E1"
                fontSize="10"
              >
                {node.message.slice(0, 14)}
              </text>

              {localRefs.map((ref, idx) => (
                <g key={ref}>
                  <rect
                    x={pos.x - 36}
                    y={pos.y - 44 - idx * 20}
                    width={72}
                    height={16}
                    rx={5}
                    fill={
                      state.head.type === 'branch' && state.head.ref === ref
                        ? '#10B981'
                        : '#334155'
                    }
                  />
                  <text
                    x={pos.x}
                    y={pos.y - 33 - idx * 20}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="10"
                    fontWeight="700"
                  >
                    {state.head.type === 'branch' && state.head.ref === ref
                      ? `* ${ref}`
                      : ref}
                  </text>
                </g>
              ))}

              {remoteRefs.map((ref, idx) => (
                <g key={ref}>
                  <rect
                    x={pos.x - 42}
                    y={pos.y + 42 + idx * 18}
                    width={84}
                    height={15}
                    rx={4}
                    fill="#B45309"
                  />
                  <text
                    x={pos.x}
                    y={pos.y + 53 + idx * 18}
                    textAnchor="middle"
                    fill="#FEF3C7"
                    fontSize="9"
                    fontWeight="700"
                  >
                    {ref}
                  </text>
                </g>
              ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function getQuickCommandsForProblem(problem: CoreCsProblem): string[] {
  if (problem.starter_payload.gitQuickCommands?.length) {
    return problem.starter_payload.gitQuickCommands;
  }
  const problemId = problem.problem_id;
  if (problemId === 'core-git-fnd-02') {
    return [
      'git status',
      'git checkout -b feature',
      'git commit -m "feat"',
      'git checkout main',
      'git merge feature',
    ];
  }
  if (problemId === 'core-git-core-02') {
    return [
      'git status',
      'git checkout main',
      'git cherry-pick c3',
      'git branch',
      'git reset --soft HEAD~1',
    ];
  }
  if (problemId === 'core-w6-git-02') {
    return ['git status', 'git fetch', 'git pull', 'git push'];
  }
  return [
    'git status',
    'git checkout feature',
    'git rebase main',
    'git checkout main',
    'git merge feature',
    'git pull',
    'git push',
  ];
}

export function Tab3GitDagSandbox({
  problem,
  hintsUsed,
  onProgressUpdated,
}: {
  problem: CoreCsProblem;
  hintsUsed: number;
  onProgressUpdated: (updated: UserCoreCsProgress) => void;
}) {
  const initialDag = problem.starter_payload.gitInitial!;
  const [dagState, setDagState] = useState<GitDagState>(() =>
    cloneGitState(initialDag)
  );
  const [cmdInput, setCmdInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [logs, setLogs] = useState<Array<{ cmd: string; out: string; ok: boolean }>>(
    []
  );
  const [verifyRes, setVerifyRes] = useState<{
    passed: boolean;
    withinPar: boolean;
    feedback: string[];
  } | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    setDagState(cloneGitState(initialDag));
    setHistory([]);
    setLogs([]);
    setVerifyRes(null);
    setVerifyError(null);
    setCmdInput('');
  }, [initialDag, problem.problem_id]);

  const quickCommands = getQuickCommandsForProblem(problem);

  const runCli = (raw: string) => {
    if (!raw.trim()) return;
    const step = executeGitCommand(dagState, raw);
    setDagState(step.state);
    setHistory((prev) => [...prev, raw.trim()]);
    setLogs((prev) => [...prev, { cmd: raw.trim(), out: step.output, ok: step.ok }]);
    setCmdInput('');
    setVerifyRes(null);
    setVerifyError(null);
  };

  const handleVerifyGoal = async () => {
    setVerifying(true);
    setVerifyError(null);
    try {
      const resp = await fetch('/api/v1/core-cs/git/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemId: problem.problem_id,
          state: dagState,
          commandHistory: history,
          hintsUsed,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setVerifyError(data.error ?? 'Verification failed');
        return;
      }
      setVerifyRes({
        passed: Boolean(data.passed),
        withinPar: Boolean(data.withinPar),
        feedback: Array.isArray(data.feedback) ? data.feedback : [],
      });
      if (data.progress) {
        onProgressUpdated(data.progress as UserCoreCsProgress);
      }
    } catch (err) {
      setVerifyError(err instanceof Error ? err.message : 'Network error verifying Git DAG.');
    } finally {
      setVerifying(false);
    }
  };

  const parCommands = problem.validation_payload.gitTarget?.parCommands ?? 4;

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
          <GitBranch className="h-4 w-4 text-blue-600" />
          Interactive Git DAG Sandbox • Commands used: {dagState.commandCount} (Par &le;{' '}
          {parCommands})
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setDagState(cloneGitState(initialDag));
              setHistory([]);
              setLogs([]);
              setVerifyRes(null);
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Graph
          </button>
          <button
            type="button"
            disabled={verifying}
            onClick={() => void handleVerifyGoal()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            {verifying ? 'Verifying...' : 'Verify DAG Goal'}
          </button>
        </div>
      </div>

      <p className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-relaxed font-medium text-slate-800">
        {renderInlineMarkdown(problem.prompt_text)}
      </p>

      <GitDagSvg state={dagState} />

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="font-semibold text-slate-500">Quick commands:</span>
          {quickCommands.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => runCli(preset)}
              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-slate-700 hover:bg-blue-50 hover:text-blue-700"
            >
              {preset}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCli(cmdInput);
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Terminal className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={cmdInput}
              onChange={(e) => setCmdInput(e.target.value)}
              placeholder='Type git command (e.g. git rebase main)...'
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pr-3 pl-8 font-mono text-xs text-slate-900 outline-none focus:border-blue-600 focus:bg-white"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Run
          </button>
        </form>

        {logs.length > 0 && (
          <div className="mt-3 max-h-36 space-y-1 overflow-y-auto rounded-xl bg-slate-950 p-3 font-mono text-[11px]">
            {logs.map((item, idx) => (
              <div key={idx}>
                <div className="text-blue-300">$ {item.cmd}</div>
                <div className={item.ok ? 'whitespace-pre-wrap text-emerald-300' : 'whitespace-pre-wrap text-rose-400'}>
                  {item.out}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {verifyError && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{verifyError}</span>
        </div>
      )}

      {verifyRes && (
        <div
          className={`rounded-2xl border p-4 text-xs ${
            verifyRes.passed
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-2 font-bold">
            {verifyRes.passed ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            ) : (
              <XCircle className="h-5 w-5 text-rose-600" />
            )}
            <span>
              {verifyRes.passed
                ? verifyRes.withinPar
                  ? 'Goal Passed Within Par Efficiency!'
                  : 'Goal Passed (Try solving in fewer commands next time).'
                : 'Target DAG Not Matched Yet'}
            </span>
          </div>
          {verifyRes.feedback.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {verifyRes.feedback.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

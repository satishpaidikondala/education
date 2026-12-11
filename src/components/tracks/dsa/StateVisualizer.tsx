'use client';

import { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import type { VisualizerType } from '@shared/types';

interface StepFrame {
  caption: string;
  items?: (string | number)[];
  pointers?: Record<string, number>;
  highlightRange?: [number, number];
  discardedMask?: boolean[];
  auxLabel?: string;
  auxData?: string;
  grid?: Array<Array<{ val: string; state: 'empty' | 'wall' | 'queued' | 'visited' | 'current' }>>;
  treeNodes?: Array<{
    id: string;
    label: string;
    x: number;
    y: number;
    parentId?: string;
    active?: boolean;
    done?: boolean;
  }>;
  callStack?: string[];
  stackTitle?: string;
  dpCells?: Array<{ label: string; value: string | number; active?: boolean; dep?: boolean }>;
}

function buildFrames(type: VisualizerType): StepFrame[] {
  if (type === 'sliding_window_array') {
    const chars = ['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b'];
    return [
      {
        caption: 'Init: left = 0, right = 0, lastSeen = {}, best = 0.',
        items: chars,
        pointers: { L: 0, R: 0 },
        highlightRange: [0, 0],
        auxLabel: 'Window State',
        auxData: 'seen={a:0} | len=1 | best=1',
      },
      {
        caption: 'Expand right=1 ("b"): unique in window [0..1].',
        items: chars,
        pointers: { L: 0, R: 1 },
        highlightRange: [0, 1],
        auxLabel: 'Window State',
        auxData: 'seen={a:0, b:1} | len=2 | best=2',
      },
      {
        caption: 'Expand right=2 ("c"): unique in window [0..2]. best = 3 ("abc").',
        items: chars,
        pointers: { L: 0, R: 2 },
        highlightRange: [0, 2],
        auxLabel: 'Window State',
        auxData: 'seen={a:0, b:1, c:2} | len=3 | best=3',
      },
      {
        caption: 'Duplicate "a" at right=3 (lastSeen["a"]=0 >= left=0): jump left = 0 + 1 = 1.',
        items: chars,
        pointers: { L: 1, R: 3 },
        highlightRange: [1, 3],
        auxLabel: 'Window State',
        auxData: 'seen={a:3, b:1, c:2} | len=3 | best=3',
      },
      {
        caption: 'Duplicate "b" at right=4 (lastSeen["b"]=1 >= left=1): jump left = 1 + 1 = 2.',
        items: chars,
        pointers: { L: 2, R: 4 },
        highlightRange: [2, 4],
        auxLabel: 'Window State',
        auxData: 'seen={a:3, b:4, c:2} | len=3 | best=3',
      },
      {
        caption: 'Duplicate "b" at right=6 (lastSeen["b"]=4 >= left=3): jump left = 5.',
        items: chars,
        pointers: { L: 5, R: 6 },
        highlightRange: [5, 6],
        auxLabel: 'Window State',
        auxData: 'seen={a:3, b:6, c:5} | len=2 | best=3',
      },
    ];
  }

  if (type === 'binary_search_bounds') {
    const arr = [1, 3, 5, 7, 9, 11, 13, 15];
    return [
      {
        caption: 'Search target = 11 in [low=0, high=7]. mid = 3 (val=7 < 11).',
        items: arr,
        pointers: { low: 0, mid: 3, high: 7 },
        discardedMask: arr.map(() => false),
        auxLabel: 'Decision',
        auxData: '7 < 11 => discard left half, set low = mid + 1 = 4',
      },
      {
        caption: 'Interval narrowed to [low=4, high=7]. mid = 5 (val=11 == 11).',
        items: arr,
        pointers: { low: 4, mid: 5, high: 7 },
        discardedMask: arr.map((_, i) => i < 4),
        auxLabel: 'Decision',
        auxData: 'nums[5] == 11 => Match found at index 5',
      },
      {
        caption: 'Boundary check (target=12): low=5, high=7 -> mid=6 (13 > 12) => high=5.',
        items: arr,
        pointers: { low: 5, mid: 6, high: 7 },
        discardedMask: arr.map((_, i) => i < 5),
        auxLabel: 'Bound Safety',
        auxData: 'Closed bounds [low, high] with mid ± 1 avoid infinite loops.',
      },
    ];
  }

  if (type === 'tree_traversal') {
    const nodes = [
      { id: '3', label: '3', x: 180, y: 26 },
      { id: '9', label: '9', x: 95, y: 88, parentId: '3' },
      { id: '20', label: '20', x: 265, y: 88, parentId: '3' },
      { id: '15', label: '15', x: 220, y: 152, parentId: '20' },
      { id: '7', label: '7', x: 310, y: 152, parentId: '20' },
    ];
    return [
      {
        caption: 'Level 0 (BFS Queue): Visit root [3], enqueue children 9 and 20.',
        treeNodes: nodes.map((n) => ({ ...n, active: n.id === '3' })),
        stackTitle: 'Queue / Levels',
        callStack: ['Queue: [3]', 'Levels: [[3]]'],
      },
      {
        caption: 'Level 1: Pop 9 and 20, enqueue 15 and 7 from node 20.',
        treeNodes: nodes.map((n) => ({
          ...n,
          active: n.id === '9' || n.id === '20',
          done: n.id === '3',
        })),
        stackTitle: 'Queue / Levels',
        callStack: ['Queue: [15, 7]', 'Levels: [[3], [9, 20]]'],
      },
      {
        caption: 'Level 2: Pop remaining leaves [15, 7]. Traversal complete.',
        treeNodes: nodes.map((n) => ({
          ...n,
          active: n.id === '15' || n.id === '7',
          done: ['3', '9', '20'].includes(n.id),
        })),
        stackTitle: 'Queue / Levels',
        callStack: ['Queue: []', 'Levels: [[3], [9, 20], [15, 7]]'],
      },
    ];
  }

  if (type === 'recursion_tree') {
    const nodes = [
      { id: 'r', label: '[] (i=0)', x: 180, y: 26 },
      { id: '1', label: '[1] (i=1)', x: 95, y: 88, parentId: 'r' },
      { id: 'n1', label: '[] (i=1)', x: 265, y: 88, parentId: 'r' },
      { id: '12', label: '[1,2]', x: 52, y: 152, parentId: '1' },
      { id: '1x', label: '[1]', x: 138, y: 152, parentId: '1' },
      { id: '2', label: '[2]', x: 222, y: 152, parentId: 'n1' },
      { id: 'e', label: '[]', x: 308, y: 152, parentId: 'n1' },
    ];
    return [
      {
        caption: 'Choose -> Explore -> Unchoose: enter root dfs(0) with path=[].',
        treeNodes: nodes.map((n) => ({ ...n, active: n.id === 'r' })),
        stackTitle: 'Call Stack',
        callStack: ['dfs(i=0, path=[])'],
      },
      {
        caption: 'Pick nums[0]=1 -> push 1, recurse dfs(1).',
        treeNodes: nodes.map((n) => ({ ...n, active: n.id === '1', done: n.id === 'r' })),
        stackTitle: 'Call Stack',
        callStack: ['dfs(i=0, path=[])', 'dfs(i=1, path=[1])'],
      },
      {
        caption: 'Pick nums[1]=2 -> leaf [1,2] recorded. Next pop 2.',
        treeNodes: nodes.map((n) => ({
          ...n,
          active: n.id === '12',
          done: n.id === 'r' || n.id === '1',
        })),
        stackTitle: 'Call Stack',
        callStack: ['dfs(i=0, path=[])', 'dfs(i=1, path=[1])', 'dfs(i=2, path=[1,2])'],
      },
      {
        caption: 'Backtrack to i=1, skip 2 -> leaf [1] recorded.',
        treeNodes: nodes.map((n) => ({
          ...n,
          active: n.id === '1x',
          done: ['r', '1', '12'].includes(n.id),
        })),
        stackTitle: 'Call Stack',
        callStack: ['dfs(i=0, path=[])', 'dfs(i=1, path=[1])'],
      },
      {
        caption: 'Unchoose 1 at root -> explore right subtree [2] and [].',
        treeNodes: nodes.map((n) => ({
          ...n,
          active: n.id === 'n1' || n.id === '2',
          done: ['r', '1', '12', '1x'].includes(n.id),
        })),
        stackTitle: 'Call Stack',
        callStack: ['dfs(i=0, path=[])', 'dfs(i=2, path=[2])'],
      },
    ];
  }

  if (type === 'graph_bfs_dfs') {
    const mk = (states: Record<string, 'wall' | 'queued' | 'visited' | 'current'>) =>
      [0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3].map((c) => {
          const key = `${r},${c}`;
          const isWall = key === '0,2' || key === '1,2' || key === '2,1';
          return {
            val: isWall ? '#' : `${r},${c}`,
            state: isWall ? 'wall' : (states[key] ?? 'empty'),
          };
        })
      );

    return [
      {
        caption: 'Wave 0: Enqueue source cell (0,0) and mark visited immediately.',
        grid: mk({ '0,0': 'current' }),
        auxLabel: 'BFS Queue',
        auxData: '[(0,0)] • dist=0',
      },
      {
        caption: 'Wave 1: Pop (0,0), enqueue 4-adjacent open neighbors (1,0) and (0,1).',
        grid: mk({ '0,0': 'visited', '1,0': 'queued', '0,1': 'queued' }),
        auxLabel: 'BFS Queue',
        auxData: '[(1,0), (0,1)] • dist=1',
      },
      {
        caption: 'Wave 2: Pop (1,0) and (0,1); expand to (2,0) and (1,1).',
        grid: mk({
          '0,0': 'visited',
          '1,0': 'visited',
          '0,1': 'visited',
          '2,0': 'current',
          '1,1': 'queued',
        }),
        auxLabel: 'BFS Queue',
        auxData: '[(2,0), (1,1)] • dist=2',
      },
      {
        caption: 'Wave 3: Frontier reaches (3,0), propagating around wall #.',
        grid: mk({
          '0,0': 'visited',
          '1,0': 'visited',
          '0,1': 'visited',
          '2,0': 'visited',
          '1,1': 'visited',
          '3,0': 'current',
        }),
        auxLabel: 'BFS Queue',
        auxData: '[(3,0)] • dist=3',
      },
    ];
  }

  if (type === 'dp_table') {
    const coins = 'coins=[1, 2, 5], amount=6';
    return [
      {
        caption: `Base case (${coins}): dp[0] = 0 coins needed to sum to 0.`,
        dpCells: [0, 1, 2, 3, 4, 5, 6].map((i) => ({
          label: `dp[${i}]`,
          value: i === 0 ? 0 : '∞',
          active: i === 0,
        })),
      },
      {
        caption: 'Compute dp[1..2]: dp[1] = 1, dp[2] = min(1+dp[1], 1+dp[0]) = 1.',
        dpCells: [
          { label: 'dp[0]', value: 0, dep: true },
          { label: 'dp[1]', value: 1 },
          { label: 'dp[2]', value: 1, active: true },
          { label: 'dp[3]', value: '∞' },
          { label: 'dp[4]', value: '∞' },
          { label: 'dp[5]', value: '∞' },
          { label: 'dp[6]', value: '∞' },
        ],
      },
      {
        caption: 'Compute dp[5] = 1, then dp[6] = min(1+dp[5], 1+dp[4], 1+dp[1]) = 2.',
        dpCells: [
          { label: 'dp[0]', value: 0 },
          { label: 'dp[1]', value: 1, dep: true },
          { label: 'dp[2]', value: 1 },
          { label: 'dp[3]', value: 2 },
          { label: 'dp[4]', value: 2 },
          { label: 'dp[5]', value: 1, dep: true },
          { label: 'dp[6]', value: 2, active: true },
        ],
      },
    ];
  }

  if (type === 'linked_list_stack') {
    const temps = [73, 74, 75, 71, 69, 72];
    return [
      {
        caption: 'Monotonic Decreasing Stack: push idx 0 (73°).',
        items: temps,
        pointers: { i: 0 },
        auxLabel: 'Stack',
        auxData: '[0(73)] | ans=[0,0,0,0,0,0]',
      },
      {
        caption: 'i=1 (74° > 73°): pop 0 => ans[0] = 1; push 1.',
        items: temps,
        pointers: { i: 1 },
        auxLabel: 'Stack',
        auxData: '[1(74)] | ans=[1,0,0,0,0,0]',
      },
      {
        caption: 'i=3,4 (71°, 69°): strictly cooler -> push onto stack.',
        items: temps,
        pointers: { i: 4 },
        auxLabel: 'Stack',
        auxData: '[2(75), 3(71), 4(69)] | ans=[1,1,0,0,0,0]',
      },
      {
        caption: 'i=5 (72°): pops 4 -> ans[4]=1, pops 3 -> ans[3]=2.',
        items: temps,
        pointers: { i: 5 },
        auxLabel: 'Stack',
        auxData: '[2(75), 5(72)] | ans=[1,1,0,2,1,0]',
      },
    ];
  }

  if (type === 'heap_priority_queue') {
    return [
      {
        caption: 'Sort intervals by start time: [[1,3], [2,6], [8,10], [15,18]].',
        items: ['[1,3]', '[2,6]', '[8,10]', '[15,18]'],
        pointers: { cur: 0 },
        auxLabel: 'Merged',
        auxData: '[[1,3]]',
      },
      {
        caption: '[2,6] overlaps [1,3] (2 <= 3) -> extend end = 6.',
        items: ['[1,3]', '[2,6]', '[8,10]', '[15,18]'],
        pointers: { cur: 1 },
        auxLabel: 'Merged',
        auxData: '[[1,6]]',
      },
      {
        caption: '[8,10] does not overlap [1,6] (8 > 6) -> push new interval.',
        items: ['[1,3]', '[2,6]', '[8,10]', '[15,18]'],
        pointers: { cur: 2 },
        auxLabel: 'Merged',
        auxData: '[[1,6], [8,10]]',
      },
    ];
  }

  const vals = [-2, 1, -3, 4, -1, 2, 1];
  return [
    {
      caption: 'Step 1: Initialize pointers at start of array.',
      items: vals,
      pointers: { L: 0, R: 1 },
      highlightRange: [0, 1],
      auxLabel: 'State',
      auxData: 'cur=-2 -> reset at +1',
    },
    {
      caption: 'Step 2: Advance pointers maintaining invariant across [3..6].',
      items: vals,
      pointers: { L: 3, R: 6 },
      highlightRange: [3, 6],
      auxLabel: 'State',
      auxData: 'sum([4,-1,2,1]) = 6',
    },
  ];
}

export function StateVisualizer({ visualizerType }: { visualizerType: VisualizerType }) {
  const frames = useMemo(() => buildFrames(visualizerType), [visualizerType]);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setStep(0);
    setPlaying(false);
  }, [visualizerType]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setStep((s) => {
        if (s + 1 >= frames.length) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 1500);
    return () => clearInterval(timer);
  }, [playing, frames.length]);

  const frame = frames[Math.min(step, frames.length - 1)];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
            Interactive Dry-Run
          </span>
          <p className="mt-0.5 text-xs text-slate-700">{frame.caption}</p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              setPlaying(false);
              setStep(0);
            }}
            className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-600 hover:bg-slate-100"
            title="Reset"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => {
              setPlaying(false);
              setStep((s) => Math.max(0, s - 1));
            }}
            disabled={step === 0}
            className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
            title="Previous Step"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => {
              if (step >= frames.length - 1) setStep(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            onClick={() => {
              setPlaying(false);
              setStep((s) => Math.min(frames.length - 1, s + 1));
            }}
            disabled={step >= frames.length - 1}
            className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
            title="Next Step"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
          <span className="ml-1 font-mono text-[11px] text-slate-500 tabular-nums">
            {step + 1}/{frames.length}
          </span>
        </div>
      </div>

      {frame.items && (
        <div className="flex flex-wrap items-center justify-center gap-2 py-4">
          {frame.items.map((item, idx) => {
            const activePointers = Object.entries(frame.pointers ?? {})
              .filter(([, pIdx]) => pIdx === idx)
              .map(([name]) => name);
            const inWindow =
              frame.highlightRange &&
              idx >= frame.highlightRange[0] &&
              idx <= frame.highlightRange[1];
            const discarded = frame.discardedMask?.[idx];

            return (
              <div key={idx} className="flex flex-col items-center gap-1">
                <div className="h-4 text-[10px] font-bold text-blue-600">
                  {activePointers.join(',')}
                </div>
                <div
                  className={`flex h-11 min-w-11 items-center justify-center rounded-lg border px-2 font-mono text-sm font-bold transition-all ${
                    discarded
                      ? 'border-slate-200 bg-slate-100 text-slate-400 opacity-50'
                      : inWindow || activePointers.length > 0
                        ? 'border-blue-500 bg-blue-50 text-blue-900 shadow-2xs'
                        : 'border-slate-200 bg-slate-50 text-slate-800'
                  }`}
                >
                  {String(item)}
                </div>
                <span className="font-mono text-[10px] text-slate-400">{idx}</span>
              </div>
            );
          })}
        </div>
      )}

      {frame.treeNodes && (
        <div className="grid items-center gap-3 py-2 md:grid-cols-3">
          <svg
            viewBox="0 0 360 185"
            className="h-44 w-full rounded-xl border border-slate-200 bg-slate-50 md:col-span-2"
          >
            {frame.treeNodes.map((node) => {
              if (!node.parentId) return null;
              const parent = frame.treeNodes!.find((n) => n.id === node.parentId);
              if (!parent) return null;
              return (
                <line
                  key={`${parent.id}-${node.id}`}
                  x1={parent.x}
                  y1={parent.y + 14}
                  x2={node.x}
                  y2={node.y - 14}
                  stroke="#cbd5e1"
                  strokeWidth="2"
                />
              );
            })}
            {frame.treeNodes.map((node) => (
              <g key={node.id}>
                <rect
                  x={node.x - 32}
                  y={node.y - 14}
                  width="64"
                  height="28"
                  rx="8"
                  fill={node.active ? '#2563eb' : node.done ? '#ecfdf5' : '#ffffff'}
                  stroke={node.active ? '#1d4ed8' : node.done ? '#10b981' : '#cbd5e1'}
                  strokeWidth="1.5"
                />
                <text
                  x={node.x}
                  y={node.y + 4}
                  textAnchor="middle"
                  fill={node.active ? '#ffffff' : node.done ? '#065f46' : '#0f172a'}
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {node.label}
                </text>
              </g>
            ))}
          </svg>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="mb-2 text-[11px] font-semibold uppercase text-slate-500">
              {frame.stackTitle ?? 'Call Stack'}
            </div>
            <div className="flex flex-col-reverse gap-1.5">
              {(frame.callStack ?? []).map((cf, idx) => (
                <div
                  key={idx}
                  className="rounded-md border border-blue-200 bg-blue-50 px-2 py-1 font-mono text-[11px] text-blue-800"
                >
                  {cf}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {frame.grid && (
        <div className="flex justify-center py-3">
          <div className="grid grid-cols-4 gap-1.5">
            {frame.grid.flatMap((row, r) =>
              row.map((cell, c) => (
                <div
                  key={`${r}-${c}`}
                  className={`flex h-11 w-11 items-center justify-center rounded-lg border font-mono text-xs font-bold transition-all ${
                    cell.state === 'wall'
                      ? 'border-slate-300 bg-slate-200 text-slate-500'
                      : cell.state === 'current'
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : cell.state === 'queued'
                          ? 'border-blue-300 bg-blue-50 text-blue-700'
                          : cell.state === 'visited'
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 bg-slate-50 text-slate-500'
                  }`}
                >
                  {cell.val}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {frame.dpCells && (
        <div className="flex flex-wrap justify-center gap-2 py-4">
          {frame.dpCells.map((cell) => (
            <div
              key={cell.label}
              className={`rounded-xl border px-3 py-2 text-center font-mono transition ${
                cell.active
                  ? 'border-blue-500 bg-blue-50 text-blue-900'
                  : cell.dep
                    ? 'border-amber-300 bg-amber-50 text-amber-800'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              <div className="text-[10px] text-slate-500">{cell.label}</div>
              <div className="mt-0.5 text-sm font-bold">{cell.value}</div>
            </div>
          ))}
        </div>
      )}

      {frame.auxData && (
        <div className="mt-2 flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
          <span className="font-semibold text-slate-500">{frame.auxLabel}:</span>
          <span className="font-mono font-medium text-blue-700">{frame.auxData}</span>
        </div>
      )}
    </div>
  );
}

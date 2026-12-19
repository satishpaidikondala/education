'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { VisualizerType } from '@shared/types';
import {
  buildVisualizerFrames,
  type DryRunExampleInput,
  type PointerColor,
} from '@/lib/dsa/visualizer-frames';

export interface VisualizerJumpRequest {
  algoStep: number;
  seq: number;
}

interface StateVisualizerProps {
  visualizerType: VisualizerType;
  patternTag: string;
  problemTitle: string;
  examples?: DryRunExampleInput[];
  algorithmSteps?: string[];
  stepJumpRequest?: VisualizerJumpRequest | null;
  onActiveAlgoStepChange?: (algoStepIdx: number) => void;
  hideTraceList?: boolean;
  bruteTime?: string;
  optimalTime?: string;
}

const POINTER_COLOR_CLASSES: Record<PointerColor, string> = {
  blue: 'bg-blue-600 text-white dark:bg-blue-500',
  emerald: 'bg-emerald-600 text-white dark:bg-emerald-500',
  amber: 'bg-amber-500 text-white dark:bg-amber-500',
  rose: 'bg-rose-600 text-white dark:bg-rose-500',
};

export function StateVisualizer({
  visualizerType,
  patternTag,
  problemTitle,
  examples,
  algorithmSteps,
  stepJumpRequest,
  onActiveAlgoStepChange,
  hideTraceList = false,
  bruteTime,
  optimalTime,
}: StateVisualizerProps) {
  const { sourceMode, inputSummary, frames } = useMemo(
    () => buildVisualizerFrames(visualizerType, problemTitle, examples),
    [visualizerType, problemTitle, examples]
  );

  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<0.75 | 1 | 1.5>(1);
  const lastJumpSeqRef = useRef<number>(0);

  const updateStep = (next: number) => {
    const clamped = Math.min(Math.max(0, next), Math.max(0, frames.length - 1));
    setStepIdx(clamped);
  };

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
  }, [visualizerType, problemTitle]);

  useEffect(() => {
    if (!stepJumpRequest || stepJumpRequest.seq === lastJumpSeqRef.current) return;
    lastJumpSeqRef.current = stepJumpRequest.seq;
    const targetFrameIdx = frames.findIndex(
      (f) => f.algoStepIndex === stepJumpRequest.algoStep
    );
    const next =
      targetFrameIdx >= 0
        ? targetFrameIdx
        : Math.min(stepJumpRequest.algoStep, Math.max(0, frames.length - 1));
    setPlaying(false);
    setStepIdx(next);
  }, [stepJumpRequest, frames]);

  const safeIdx = Math.min(stepIdx, Math.max(0, frames.length - 1));
  const frame = frames[safeIdx];

  useEffect(() => {
    if (!playing) return;
    if (safeIdx >= frames.length - 1) {
      setPlaying(false);
      return;
    }
    const delayMs = Math.round(1450 / speedMultiplier);
    const timer = setTimeout(() => {
      setStepIdx((prev) => Math.min(frames.length - 1, prev + 1));
    }, delayMs);
    return () => clearTimeout(timer);
  }, [playing, safeIdx, frames.length, speedMultiplier]);

  const activeAlgoStep =
    algorithmSteps && algorithmSteps.length > 0 && frame
      ? Math.min(
          frame.algoStepIndex ?? Math.min(safeIdx, algorithmSteps.length - 1),
          algorithmSteps.length - 1
        )
      : -1;

  useEffect(() => {
    if (activeAlgoStep >= 0) {
      onActiveAlgoStepChange?.(activeAlgoStep);
    }
  }, [activeAlgoStep, onActiveAlgoStepChange]);

  if (!frame) return null;

  const intervalMin =
    frame.intervals && frame.intervals.length > 0
      ? Math.min(...frame.intervals.map((it) => it.start))
      : 0;
  const intervalMax =
    frame.intervals && frame.intervals.length > 0
      ? Math.max(...frame.intervals.map((it) => it.end), intervalMin + 1)
      : 1;
  const intervalSpan = Math.max(1, intervalMax - intervalMin);

  return (
    <div
      tabIndex={0}
      aria-label={`Interactive dry-run visualizer for ${problemTitle}`}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setPlaying(false);
          updateStep(safeIdx - 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setPlaying(false);
          updateStep(safeIdx + 1);
        }
      }}
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 motion-reduce:transition-none dark:border-white/10 dark:bg-[#0F1624] dark:shadow-none"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-white/10">
        <div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            <Cpu className="h-3.5 w-3.5" />
            <span>Dry-Run Visualizer</span>
            <span
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold normal-case tracking-normal ${
                sourceMode === 'example'
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
              }`}
            >
              {sourceMode === 'example' ? 'Problem Example Trace' : 'Pattern Model Trace'}
            </span>
          </div>
          <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            {patternTag}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              setSpeedMultiplier((s) => (s === 1 ? 1.5 : s === 1.5 ? 0.75 : 1))
            }
            title="Playback speed"
            className="rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-[10px] font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
          >
            {speedMultiplier}x
          </button>

          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              updateStep(stepIdx - 1);
            }}
            disabled={safeIdx === 0}
            aria-label="Previous step"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-35 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (playing) {
                setPlaying(false);
                return;
              }
              if (safeIdx >= frames.length - 1) {
                setStepIdx(0);
              }
              setPlaying(true);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-blue-700"
          >
            {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            <span>
              {playing ? 'Pause' : safeIdx >= frames.length - 1 ? 'Replay' : 'Play'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              updateStep(stepIdx + 1);
            }}
            disabled={safeIdx >= frames.length - 1}
            aria-label="Next step"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-35 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              updateStep(0);
            }}
            aria-label="Reset visualizer"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Problem Input Summary & Action Callout */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 font-mono text-[11px] dark:border-white/10 dark:bg-[#0B101B]">
        <span className="truncate text-slate-700 dark:text-slate-200">{inputSummary}</span>
        {bruteTime && optimalTime && (
          <span className="shrink-0 font-semibold text-blue-700 dark:text-blue-300">
            {bruteTime} → {optimalTime}
          </span>
        )}
      </div>

      {frame.actionLabel && (
        <div className="mt-2 rounded-lg border border-blue-200 bg-blue-50/80 px-3 py-1 text-[11px] font-semibold text-blue-800 dark:border-blue-400/30 dark:bg-blue-500/15 dark:text-blue-200">
          Action: {frame.actionLabel}
        </div>
      )}

      {/* Visual Canvas */}
      <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-[#0B101B]">
        {/* Array / String Cells */}
        {frame.cells && (
          <div className="overflow-x-auto pb-1">
            <div className="mx-auto flex w-max flex-col items-center">
              <div className="flex items-end justify-center gap-2 pt-7">
                {frame.cells.map((cell, idx) => {
                  const cellPointers = (frame.pointers ?? []).filter((p) => p.index === idx);
                  const isArcEndpoint =
                    frame.comparisonArc &&
                    (frame.comparisonArc.fromIndex === idx || frame.comparisonArc.toIndex === idx);
                  const cellClass =
                    cell.highlight === 'match'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-400/80 dark:bg-emerald-500/20 dark:text-emerald-200'
                      : cell.highlight === 'sorted_prefix'
                        ? 'border-teal-400 bg-teal-50/70 text-teal-900 dark:border-teal-400/60 dark:bg-teal-500/15 dark:text-teal-200'
                        : cell.highlight === 'pivot'
                          ? 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-400/70 dark:bg-amber-500/20 dark:text-amber-200'
                          : cell.highlight === 'active'
                            ? 'border-blue-500 bg-blue-50 text-blue-900 dark:border-blue-400 dark:bg-blue-500/25 dark:text-white'
                            : cell.highlight === 'window'
                              ? 'border-blue-200 bg-blue-50/60 text-blue-800 dark:border-blue-400/35 dark:bg-blue-500/10 dark:text-blue-200'
                              : cell.highlight === 'muted'
                                ? 'border-slate-200 bg-white text-slate-400 opacity-55 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-500'
                                : 'border-slate-200 bg-white text-slate-800 dark:border-white/15 dark:bg-white/5 dark:text-slate-200';

                  return (
                    <div key={idx} className="relative flex flex-col items-center gap-1">
                      {cellPointers.length > 0 && (
                        <div className="absolute -top-6 flex gap-1">
                          {cellPointers.map((pt) => (
                            <span
                              key={pt.label}
                              className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold shadow-2xs ${
                                POINTER_COLOR_CLASSES[pt.color]
                              }`}
                            >
                              {pt.label}
                            </span>
                          ))}
                        </div>
                      )}
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl border font-mono text-xs font-bold transition-all ${cellClass} ${
                          isArcEndpoint ? 'ring-2 ring-blue-400/40 dark:ring-blue-400/30' : ''
                        }`}
                      >
                        {cell.value}
                      </div>
                      <span className="font-mono text-[10px] text-slate-400">{idx}</span>
                    </div>
                  );
                })}
              </div>

              {frame.comparisonArc && frame.cells.length > 0 && (() => {
                const n = frame.cells!.length;
                const totalW = Math.max(40, n * 48 - 8);
                const x1 = Math.min(Math.max(0, frame.comparisonArc.fromIndex), n - 1) * 48 + 20;
                const x2 = Math.min(Math.max(0, frame.comparisonArc.toIndex), n - 1) * 48 + 20;
                const midX = (x1 + x2) / 2;
                const arcColor =
                  frame.comparisonArc.kind === 'swap' ? '#F59E0B' : '#2563EB';
                const isSame = x1 === x2;
                return (
                  <div className="mt-1 flex flex-col items-center">
                    <svg
                      width={totalW}
                      height={isSame ? 20 : 30}
                      viewBox={`0 0 ${totalW} ${isSame ? 20 : 30}`}
                      className="overflow-visible"
                      aria-hidden="true"
                    >
                      {isSame ? (
                        <circle cx={x1} cy={8} r={4} fill={arcColor} />
                      ) : (
                        <>
                          <path
                            d={`M ${x1} 3 Q ${midX} 29 ${x2} 3`}
                            fill="none"
                            stroke={arcColor}
                            strokeWidth={2}
                            strokeDasharray={frame.comparisonArc.kind === 'compare' ? '4 3' : undefined}
                          />
                          <circle cx={x1} cy={3} r={3} fill={arcColor} />
                          <circle cx={x2} cy={3} r={3} fill={arcColor} />
                        </>
                      )}
                    </svg>
                    {frame.comparisonArc.label && (
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${
                          frame.comparisonArc.kind === 'swap'
                            ? 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                            : 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                        }`}
                      >
                        {frame.comparisonArc.label}
                      </span>
                    )}
                  </div>
                );
              })()}
            </div>

            <div className="mt-2.5 flex flex-wrap justify-center gap-3 text-[10px] font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded border border-blue-500 bg-blue-100" />
                Active
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded border border-emerald-500 bg-emerald-100" />
                Match / Fixed
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded border border-teal-400 bg-teal-100" />
                Processed Prefix
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded border border-slate-300 bg-white opacity-60" />
                Pruned / Muted
              </span>
            </div>
          </div>
        )}

        {/* 2D Grid Matrix Visualizer */}
        {frame.gridCells && (
          <div className="flex flex-col items-center gap-1.5 overflow-x-auto">
            {frame.gridCells.map((row, rIdx) => (
              <div key={rIdx} className="flex gap-1.5">
                {row.map((cell, cIdx) => {
                  const gridCls =
                    cell.state === 'visiting'
                      ? 'border-blue-500 bg-blue-600 text-white'
                      : cell.state === 'visited'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                        : cell.state === 'land'
                          ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-200'
                          : 'border-slate-200 bg-slate-100 text-slate-400 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-500';
                  return (
                    <div
                      key={cIdx}
                      className={`flex h-9 w-9 items-center justify-center rounded-lg border font-mono text-xs font-bold transition ${gridCls}`}
                    >
                      {cell.value}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {/* Auxiliary Key-Value Structure (HashMap / Bit Register) */}
        {frame.auxEntries && frame.auxEntries.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 border-t border-slate-200/70 pt-3 dark:border-white/10">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {frame.auxTitle ?? 'State'}:
            </span>
            {frame.auxEntries.map((entry, idx) => (
              <span
                key={`${entry.key}-${idx}`}
                className={`rounded-lg border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                  entry.highlight
                    ? 'border-blue-400 bg-blue-50 text-blue-800 dark:border-blue-400/60 dark:bg-blue-500/20 dark:text-blue-200'
                    : 'border-slate-200 bg-white text-slate-700 dark:border-white/15 dark:bg-white/5 dark:text-slate-300'
                }`}
              >
                {entry.key}: {entry.val}
              </span>
            ))}
          </div>
        )}

        {/* Interval Timeline Bars */}
        {frame.intervals && frame.intervals.length > 0 && (
          <div className="space-y-2">
            {frame.intervals.map((iv, idx) => {
              const leftPct = ((iv.start - intervalMin) / intervalSpan) * 100;
              const widthPct = Math.max(8, ((iv.end - iv.start) / intervalSpan) * 100);
              const barColor =
                iv.state === 'active'
                  ? 'bg-blue-600 text-white'
                  : iv.state === 'merged'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-300 text-slate-800 dark:bg-white/15 dark:text-slate-200';
              return (
                <div key={idx} className="relative h-6 rounded-lg bg-slate-200/60 dark:bg-white/5">
                  <div
                    style={{
                      left: `${Math.min(leftPct, 90)}%`,
                      width: `${Math.min(widthPct, 100 - Math.min(leftPct, 90))}%`,
                    }}
                    className={`absolute top-0.5 bottom-0.5 flex items-center justify-center rounded-md px-1.5 font-mono text-[10px] font-bold transition-all ${barColor}`}
                  >
                    [{iv.start},{iv.end}]
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Stack / Min-Heap Display */}
        {frame.stackItems && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 border-t border-slate-200/70 pt-3 dark:border-white/10">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Structure:
            </span>
            {frame.stackItems.map((item, idx) => (
              <span
                key={idx}
                className="rounded-lg border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-700 dark:border-blue-400/35 dark:bg-blue-500/15 dark:text-blue-200"
              >
                {item}
              </span>
            ))}
          </div>
        )}

        {/* DP Table */}
        {frame.dpGrid && (
          <div className="mt-2 flex flex-col items-center gap-2 overflow-x-auto">
            {frame.dpGrid.map((row, rIdx) => (
              <div key={rIdx} className="flex gap-1.5">
                {row.map((cell, cIdx) => (
                  <div key={cIdx} className="flex flex-col items-center gap-0.5">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-lg border font-mono text-xs font-bold transition ${
                        cell.active
                          ? 'border-blue-500 bg-blue-50 text-blue-800 dark:border-blue-400 dark:bg-blue-500/25 dark:text-white'
                          : 'border-slate-200 bg-white text-slate-700 dark:border-white/15 dark:bg-white/5 dark:text-slate-200'
                      }`}
                    >
                      {cell.value}
                    </div>
                    <span className="font-mono text-[10px] text-slate-400">{cIdx}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* Tree / Graph SVG */}
        {frame.nodes && frame.edges && (
          <svg viewBox="0 0 320 185" className="mx-auto h-44 w-full max-w-[320px]">
            {frame.edges.map((edge, idx) => {
              const fromNode = frame.nodes!.find((n) => n.id === edge.from);
              const toNode = frame.nodes!.find((n) => n.id === edge.to);
              if (!fromNode || !toNode) return null;
              return (
                <line
                  key={idx}
                  x1={fromNode.x}
                  y1={fromNode.y}
                  x2={toNode.x}
                  y2={toNode.y}
                  stroke={edge.active ? '#2563EB' : '#94A3B8'}
                  strokeOpacity={edge.active ? 0.95 : 0.45}
                  strokeWidth={edge.active ? 2.5 : 1.5}
                />
              );
            })}
            {frame.nodes.map((node) => {
              const fill =
                node.state === 'visiting'
                  ? '#2563EB'
                  : node.state === 'visited'
                    ? '#10B981'
                    : '#F8FAFC';
              const stroke =
                node.state === 'visiting'
                  ? '#1D4ED8'
                  : node.state === 'visited'
                    ? '#059669'
                    : '#94A3B8';
              const textFill = node.state === 'unvisited' ? '#0F172A' : '#FFFFFF';

              return (
                <g key={node.id}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={18}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={2}
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    fill={textFill}
                    fontSize="11"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>

      {/* Variables Strip & Step Explanation */}
      <div className="mt-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(frame.variables).map(([k, v]) => (
              <span
                key={k}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
              >
                <span className="font-semibold text-blue-600 dark:text-blue-400">{k}</span>={String(v)}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-1">
            {frames.length > 1 && frames.length <= 10 && (
              <div className="flex items-center gap-0.5">
                {frames.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      updateStep(i);
                    }}
                    aria-label={`Jump to step ${i + 1}`}
                    className={`h-5 min-w-[20px] rounded px-1 font-mono text-[10px] font-semibold transition ${
                      i === safeIdx
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/10'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
            <span className="ml-1 font-mono text-[11px] text-slate-400 tabular-nums">
              Step {safeIdx + 1}/{frames.length}
            </span>
          </div>
        </div>

        <p className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-700 dark:border-white/10 dark:bg-[#0B101B] dark:text-slate-200">
          {frame.description}
        </p>

        {/* Algorithm Step Synchronization Strip */}
        {algorithmSteps && algorithmSteps.length > 0 && activeAlgoStep >= 0 && (
          hideTraceList ? (
            <div className="flex items-center gap-2 rounded-lg border border-blue-200/80 bg-blue-50/70 px-3 py-1.5 text-[11px] font-medium text-blue-900 dark:border-blue-400/25 dark:bg-blue-500/15 dark:text-blue-200">
              <span className="shrink-0 font-mono text-[10px] font-bold text-blue-600 dark:text-blue-300">
                Algo Step {activeAlgoStep + 1}:
              </span>
              <span className="truncate">{algorithmSteps[activeAlgoStep]}</span>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-2.5 dark:border-white/10 dark:bg-[#0B101B]">
              <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Synchronized Algorithm Trace
              </div>
              <ol className="space-y-1">
                {algorithmSteps.map((stepText, idx) => {
                  const isActive = idx === activeAlgoStep;
                  return (
                    <li
                      key={idx}
                      className={`rounded-lg px-2 py-1 text-[11px] leading-snug transition ${
                        isActive
                          ? 'border-l-2 border-blue-600 bg-blue-50 font-semibold text-blue-900 dark:bg-blue-500/15 dark:text-blue-200'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <span className="mr-1.5 font-mono text-[10px] font-bold text-blue-600 dark:text-blue-400">
                        {idx + 1}.
                      </span>
                      {stepText}
                    </li>
                  );
                })}
              </ol>
            </div>
          )
        )}
      </div>
    </div>
  );
}

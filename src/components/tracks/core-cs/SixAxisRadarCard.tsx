'use client';

import { CORE_CS_PILLAR_MAP } from '@/modules/core-cs/data/pillars';
import type { CoreCsDomain, SixAxisRadarPoint } from '@/modules/core-cs/types';

export function SixAxisRadarCard({
  radar,
  activeDomain,
  onSelectDomain,
}: {
  radar: SixAxisRadarPoint[];
  activeDomain?: CoreCsDomain | null;
  onSelectDomain?: (domain: CoreCsDomain) => void;
}) {
  const cx = 148;
  const cy = 114;
  const maxR = 62;

  const pointAt = (index: number, pct: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / radar.length;
    const r = (Math.max(12, pct) / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      lx: cx + (maxR + 27) * Math.cos(angle),
      ly: cy + (maxR + 19) * Math.sin(angle),
    };
  };

  const polygonPoints = radar
    .map((item, idx) => {
      const p = pointAt(idx, item.pct);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
          6-Pillar Mastery Radar
        </h3>
        <span className="text-[10px] font-semibold text-slate-500">
          Click pillar to filter
        </span>
      </div>

      <svg viewBox="0 0 296 228" className="mx-auto w-full max-w-[260px]">
        {[33, 66, 100].map((ring) => {
          const pts = radar
            .map((_, idx) => {
              const p = pointAt(idx, ring);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            })
            .join(' ');
          return (
            <polygon
              key={ring}
              points={pts}
              fill="none"
              className="stroke-slate-200 dark:stroke-slate-700"
              strokeWidth={1}
            />
          );
        })}

        {radar.map((item, idx) => {
          const edge = pointAt(idx, 100);
          const pt = pointAt(idx, item.pct);
          const pillarMeta = item.pillar_id
            ? CORE_CS_PILLAR_MAP.get(item.pillar_id)
            : undefined;
          const svgLabel = pillarMeta?.shortLabel ?? item.domain;
          const selected = activeDomain === item.domain;

          return (
            <g
              key={item.domain}
              onClick={() => onSelectDomain?.(item.domain)}
              className={onSelectDomain ? 'cursor-pointer' : undefined}
            >
              <line
                x1={cx}
                y1={cy}
                x2={edge.x}
                y2={edge.y}
                className="stroke-slate-200 dark:stroke-slate-700"
                strokeWidth={1}
              />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={selected ? 4 : 3}
                fill={selected ? '#1D4ED8' : '#2563EB'}
              />
              <text
                x={edge.lx}
                y={edge.ly}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="9"
                fontWeight={selected ? '800' : '700'}
                className={
                  selected
                    ? 'fill-blue-700 dark:fill-blue-400'
                    : 'fill-slate-700 dark:fill-slate-300'
                }
              >
                {svgLabel}
              </text>
            </g>
          );
        })}

        <polygon
          points={polygonPoints}
          fill="rgba(37, 99, 235, 0.22)"
          stroke="#2563EB"
          strokeWidth={2}
        />
      </svg>

      <div className="mt-2 grid grid-cols-2 gap-1.5 text-[10px] font-semibold tabular-nums">
        {radar.map((item) => {
          const selected = activeDomain === item.domain;
          const pillarMeta = item.pillar_id
            ? CORE_CS_PILLAR_MAP.get(item.pillar_id)
            : undefined;
          const label = pillarMeta?.shortLabel ?? item.domain;
          return (
            <button
              key={item.domain}
              type="button"
              onClick={() => onSelectDomain?.(item.domain)}
              className={`flex items-center justify-between rounded-md px-2 py-1.5 text-left transition ${
                selected
                  ? 'border border-blue-300 bg-blue-50 text-blue-800'
                  : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="truncate">{label}</span>
              <span className="ml-1 shrink-0 font-bold text-blue-700">
                {item.mastered}/{item.total} ({item.pct}%)
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

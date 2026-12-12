'use client';

import type { SixAxisRadarPoint } from '@/modules/core-cs/types';

export function SixAxisRadarCard({ radar }: { radar: SixAxisRadarPoint[] }) {
  const cx = 110;
  const cy = 105;
  const maxR = 72;

  const pointAt = (index: number, pct: number) => {
    const angle = (-Math.PI / 2) + (index * 2 * Math.PI) / radar.length;
    const r = (Math.max(12, pct) / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      lx: cx + (maxR + 18) * Math.cos(angle),
      ly: cy + (maxR + 14) * Math.sin(angle),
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
          6-Axis CS Readiness Radar
        </h3>
      </div>

      <svg viewBox="0 0 220 210" className="mx-auto w-full max-w-[220px]">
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
              stroke="#E2E8F0"
              strokeWidth={1}
            />
          );
        })}

        {radar.map((item, idx) => {
          const edge = pointAt(idx, 100);
          return (
            <g key={item.domain}>
              <line
                x1={cx}
                y1={cy}
                x2={edge.x}
                y2={edge.y}
                stroke="#E2E8F0"
                strokeWidth={1}
              />
              <text
                x={edge.lx}
                y={edge.ly}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="9"
                fontWeight="700"
                fill="#334155"
              >
                {item.domain}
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

      <div className="mt-2 grid grid-cols-3 gap-1.5 text-[10px] font-semibold tabular-nums">
        {radar.map((item) => (
          <div
            key={item.domain}
            className="flex items-center justify-between rounded-md bg-slate-50 px-2 py-1 text-slate-700"
          >
            <span>{item.domain}</span>
            <span className="font-bold text-blue-700">{item.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

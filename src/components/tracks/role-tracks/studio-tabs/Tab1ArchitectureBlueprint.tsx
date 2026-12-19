'use client';

import { ArrowRight, GitBranch, Layers, Server, Sparkles } from 'lucide-react';
import type { RoleMilestone, RoleTrackDefinition } from '@/modules/role-tracks/types';

export function Tab1ArchitectureBlueprint({
  track,
  milestone,
  onLaunchBuilder,
}: {
  track: RoleTrackDefinition;
  milestone: RoleMilestone;
  onLaunchBuilder: () => void;
}) {
  return (
    <div className="mx-auto max-w-4xl space-y-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
            Week {milestone.week_number}
          </span>
          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold uppercase text-slate-700">
            {milestone.milestone_type.replace('_', ' ')}
          </span>
          <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            {track.salary_band}
          </span>
        </div>

        <button
          type="button"
          onClick={onLaunchBuilder}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
        >
          Open Builder &amp; Verifier
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* 3-Second Interview Pitch */}
      <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-blue-800">
          <Sparkles className="h-4 w-4" />
          3-Second Architecture Pitch
        </div>
        <p className="mt-2 text-sm font-medium leading-relaxed text-slate-900">
          {milestone.interview_pitch}
        </p>
      </div>

      {/* System Flow */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
          <GitBranch className="h-4 w-4 text-blue-600" />
          System Architecture Flow
        </div>
        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-950 p-4 font-mono text-xs text-emerald-300">
          {milestone.architecture_mermaid}
        </div>
        <p className="mt-2 text-xs text-slate-600">
          <strong>Required Demo Layer:</strong> {track.demo_layer_requirement}
        </p>
      </div>

      {/* Schema & API Spec */}
      {(milestone.api_or_schema_spec.tables?.length ||
        milestone.api_or_schema_spec.endpoints?.length) && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          {milestone.api_or_schema_spec.tables &&
            milestone.api_or_schema_spec.tables.length > 0 && (
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
                  <Layers className="h-4 w-4 text-blue-600" />
                  Database Entities
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {milestone.api_or_schema_spec.tables.map((tbl) => (
                    <span
                      key={tbl}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-800"
                    >
                      {tbl}
                    </span>
                  ))}
                </div>
              </div>
            )}

          {milestone.api_or_schema_spec.endpoints &&
            milestone.api_or_schema_spec.endpoints.length > 0 && (
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
                  <Server className="h-4 w-4 text-blue-600" />
                  REST Contract Table
                </div>
                <div className="mt-2 overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-700">
                      <tr>
                        <th className="px-3 py-2">Method</th>
                        <th className="px-3 py-2">Endpoint</th>
                        <th className="px-3 py-2">Auth</th>
                        <th className="px-3 py-2">Purpose</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {milestone.api_or_schema_spec.endpoints.map((ep, i) => (
                        <tr key={i}>
                          <td className="px-3 py-2 font-mono font-bold text-blue-700">
                            {ep.method}
                          </td>
                          <td className="px-3 py-2 font-mono text-slate-900">{ep.path}</td>
                          <td className="px-3 py-2 text-slate-600">{ep.auth}</td>
                          <td className="px-3 py-2 text-slate-700">{ep.summary}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
        </div>
      )}
    </div>
  );
}

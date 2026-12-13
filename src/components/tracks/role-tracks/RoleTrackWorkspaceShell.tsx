'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Circle,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Rocket,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { RoleTrackWorkspaceBundle } from '@/lib/queries/role-tracks';
import type {
  RoleMilestone,
  UserRoleCapstoneSubmission,
  UserRoleMilestoneProgress,
} from '@/modules/role-tracks/types';
import { RoleStudioModal } from '@/components/studio/role-tracks/RoleStudioModal';

export function RoleTrackWorkspaceShell({
  initialData,
}: {
  initialData: RoleTrackWorkspaceBundle;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null);
  const [milestoneProgress, setMilestoneProgress] = useState<
    Record<string, UserRoleMilestoneProgress>
  >(initialData.milestoneProgress);
  const [capstoneSubmission, setCapstoneSubmission] =
    useState<UserRoleCapstoneSubmission | null>(initialData.capstoneSubmission);
  const [activeMilestoneId, setActiveMilestoneId] = useState<string | null>(null);

  const displayedMilestones =
    selectedWeek === null
      ? initialData.milestones
      : initialData.milestones.filter((m) => m.week_number === selectedWeek);

  const completedCount = initialData.milestones.filter(
    (m) => milestoneProgress[m.milestone_id]?.status === 'completed'
  ).length;

  const activeIdx = initialData.milestones.findIndex(
    (m) => m.milestone_id === activeMilestoneId
  );
  const activeMilestone: RoleMilestone | null =
    activeMilestoneId
      ? initialData.milestones.find((m) => m.milestone_id === activeMilestoneId) ?? null
      : null;

  return (
    <div className="mx-auto max-w-[1560px] space-y-4 px-5 py-5">
      {/* Sub-header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle milestone sidebar"
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
          >
            {sidebarOpen ? (
              <PanelLeftClose className="h-4 w-4" />
            ) : (
              <PanelLeftOpen className="h-4 w-4" />
            )}
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                {initialData.track.badge}
              </span>
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                {initialData.track.salary_band}
              </span>
            </div>
            <h1 className="mt-1 text-lg font-bold tracking-tight text-slate-900">
              {initialData.track.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 tabular-nums">
            <Layers className="h-3.5 w-3.5 text-blue-600" />
            {completedCount}/{initialData.milestones.length} Milestones
          </span>

          {capstoneSubmission?.verification_status === 'verified' ? (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              Capstone Verified
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                const auditWeek = initialData.milestones.find(
                  (m) => m.milestone_type === 'capstone_audit'
                );
                if (auditWeek) setActiveMilestoneId(auditWeek.milestone_id);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Rocket className="h-3.5 w-3.5" />
              Verify Capstone URL
            </button>
          )}
        </div>
      </div>

      {/* Role Switcher Strip (05A - 05E) */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-2xs">
        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
          Specializations (Pick 1):
        </span>
        {initialData.allTracks.map((t) => {
          const active = t.role_slug === initialData.track.role_slug;
          return (
            <Link
              key={t.track_id}
              href={`/tracks/${t.role_slug}`}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {t.title}
            </Link>
          );
        })}
      </div>

      {/* 2-Zone Layout */}
      <div className="flex flex-col gap-5 lg:flex-row">
        {sidebarOpen && (
          <aside className="shrink-0 lg:w-64">
            <div className="space-y-1 rounded-2xl border border-slate-200/90 bg-white p-2.5">
              <div className="flex items-center justify-between px-2.5 py-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  8-Week Capstone Slices
                </span>
                {selectedWeek !== null && (
                  <button
                    type="button"
                    onClick={() => setSelectedWeek(null)}
                    className="text-[11px] font-semibold text-blue-600 hover:underline"
                  >
                    All
                  </button>
                )}
              </div>

              {initialData.milestones.map((m) => {
                const active = selectedWeek === m.week_number;
                const done = milestoneProgress[m.milestone_id]?.status === 'completed';
                return (
                  <button
                    key={m.milestone_id}
                    type="button"
                    onClick={() =>
                      setSelectedWeek(active ? null : m.week_number)
                    }
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                      active
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span className="truncate">
                      W{m.week_number}: {m.title}
                    </span>
                    {done && (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    )}
                  </button>
                );
              })}
            </div>
          </aside>
        )}

        <section className="min-w-0 flex-1 space-y-4">
          {/* Demo Requirement Gap Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2 font-medium text-amber-900">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-600" />
              <span>
                <strong>Demo Layer Mandate:</strong> {initialData.track.demo_layer_requirement}
              </span>
            </div>
            <span className="text-[11px] font-semibold text-slate-600">
              Stack: {initialData.track.core_stack.join(' • ')}
            </span>
          </div>

          {/* Curated Capstone Briefs */}
          <div className="grid gap-4 md:grid-cols-2">
            {initialData.track.capstone_briefs.map((brief) => (
              <div
                key={brief.brief_id}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                    Capstone Brief
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {brief.demo_expectation}
                  </span>
                </div>
                <h2 className="mt-2 text-sm font-bold text-slate-900">{brief.title}</h2>
                <p className="mt-1 text-xs text-slate-600">{brief.summary}</p>
                <ul className="mt-3 list-disc space-y-1 pl-4 text-[11px] text-slate-700">
                  {brief.key_requirements.map((req) => (
                    <li key={req}>{req}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Weekly Milestones List */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Weekly Build Checkpoints (Weeks 1-8)
                </h2>
                <p className="text-xs text-slate-500">
                  Each week adds a production vertical slice toward your verified portfolio repo.
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {displayedMilestones.map((m) => {
                const prog = milestoneProgress[m.milestone_id];
                const isDone = prog?.status === 'completed';
                return (
                  <div
                    key={m.milestone_id}
                    className="flex flex-col justify-between gap-3 px-5 py-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="mt-0.5 shrink-0">
                        {isDone ? (
                          <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />
                        ) : (
                          <Circle className="h-4.5 w-4.5 text-slate-300" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                            Week {m.week_number}
                          </span>
                          <span className="text-sm font-bold text-slate-900">{m.title}</span>
                          <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-blue-700">
                            {m.milestone_type.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-xs text-slate-500">
                          {m.interview_pitch}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveMilestoneId(m.milestone_id)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <Play className="h-3 w-3" />
                      {isDone ? 'Review Studio' : 'Open Studio'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {activeMilestone && (
        <RoleStudioModal
          track={initialData.track}
          milestone={activeMilestone}
          progress={milestoneProgress[activeMilestone.milestone_id]}
          capstoneSubmission={capstoneSubmission}
          hasPrev={activeIdx > 0}
          hasNext={activeIdx >= 0 && activeIdx < initialData.milestones.length - 1}
          onPrev={() => {
            if (activeIdx > 0) {
              setActiveMilestoneId(initialData.milestones[activeIdx - 1]!.milestone_id);
            }
          }}
          onNext={() => {
            if (activeIdx >= 0 && activeIdx < initialData.milestones.length - 1) {
              setActiveMilestoneId(initialData.milestones[activeIdx + 1]!.milestone_id);
            }
          }}
          onBack={() => setActiveMilestoneId(null)}
          onMilestoneUpdated={(updated) => {
            setMilestoneProgress((prev) => ({
              ...prev,
              [updated.milestone_id]: updated,
            }));
          }}
          onCapstoneVerified={(sub) => setCapstoneSubmission(sub)}
        />
      )}
    </div>
  );
}

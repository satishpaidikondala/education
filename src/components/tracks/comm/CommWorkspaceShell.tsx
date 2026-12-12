'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Mic,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { CommWorkspaceBundle } from '@/lib/queries/comm';
import type {
  CefrBenchmarkRecord,
  CommAttemptRecord,
  CommDrill,
  CommPrompt,
  CommSrEntry,
} from '@/modules/comm/types';
import { CommStudioModal } from './CommStudioModal';
import { EfSetCertCard } from './EfSetCertCard';
import { GrammarDrillPlayerModal } from './GrammarDrillPlayerModal';

type WorkspaceTab = 'speaking' | 'drills' | 'benchmarks';

export function CommWorkspaceShell({
  initialData,
}: {
  initialData: CommWorkspaceBundle;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('speaking');
  const [cefrFilter, setCefrFilter] = useState<'all' | 'A1' | 'A2' | 'B1' | 'B2'>('all');
  const [dueRulesOnly, setDueRulesOnly] = useState(false);

  const [attempts, setAttempts] = useState<CommAttemptRecord[]>(initialData.attempts);
  const [benchmarks, setBenchmarks] = useState<CefrBenchmarkRecord[]>(
    initialData.benchmarks
  );
  const [srQueue, setSrQueue] = useState<Record<string, CommSrEntry>>(initialData.srQueue);
  const [drillHistory, setDrillHistory] = useState(initialData.drillHistory);

  const [activePromptId, setActivePromptId] = useState<string | null>(null);
  const [activeDrill, setActiveDrill] = useState<CommDrill | null>(null);

  const dueRuleTags = useMemo(() => {
    const nowMs = Date.now();
    const set = new Set<string>();
    for (const [tag, entry] of Object.entries(srQueue)) {
      if (
        entry.revision_stage > 0 &&
        entry.next_revision_due &&
        new Date(entry.next_revision_due).getTime() <= nowMs
      ) {
        set.add(tag);
      }
    }
    return set;
  }, [srQueue]);

  const activeWeekObj =
    initialData.weeks.find((w) => w.week_number === selectedWeek) ?? initialData.weeks[0];

  const weekPrompts = useMemo(
    () => initialData.prompts.filter((p) => p.week_number === selectedWeek),
    [initialData.prompts, selectedWeek]
  );

  const displayedDrills = useMemo(() => {
    return initialData.drills.filter((d) => {
      if (dueRulesOnly) {
        if (!dueRuleTags.has(d.rule_tag)) return false;
      } else if (d.week_number !== selectedWeek) {
        return false;
      }
      if (cefrFilter !== 'all' && d.cefr_level !== cefrFilter) return false;
      return true;
    });
  }, [cefrFilter, dueRuleTags, dueRulesOnly, initialData.drills, selectedWeek]);

  const latestAttemptByPrompt = useMemo(() => {
    const map = new Map<string, CommAttemptRecord>();
    for (const a of attempts) {
      if (!map.has(a.prompt_id)) map.set(a.prompt_id, a);
    }
    return map;
  }, [attempts]);

  const latestGse =
    benchmarks[0]?.overall_gse ?? attempts[0]?.estimated_gse ?? initialData.summary.latestGse;
  const latestCefr =
    benchmarks[0]?.estimated_cefr ?? attempts[0]?.estimated_cefr ?? initialData.summary.latestCefr;

  const activePromptIdx = weekPrompts.findIndex((p) => p.id === activePromptId);
  const activePrompt: CommPrompt | null =
    activePromptId ? initialData.prompts.find((p) => p.id === activePromptId) ?? null : null;

  const latestEfSet =
    benchmarks.find((b) => b.benchmark_type === 'efset_cert') ?? null;

  return (
    <div className="mx-auto max-w-[1560px] space-y-4 px-5 py-5">
      {/* Sub-header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle communication sidebar"
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
          >
            {sidebarOpen ? (
              <PanelLeftClose className="h-4 w-4" />
            ) : (
              <PanelLeftOpen className="h-4 w-4" />
            )}
          </button>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              English Communication &amp; Corporate Readiness
            </h1>
            <p className="text-xs text-slate-500">
              6-week fluency pacer, Indian-English grammar fixes, A1-B2 drills &amp; Versant GSE prep
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 tabular-nums">
            <Award className="h-3.5 w-3.5 text-blue-600" />
            CEFR {latestCefr} • GSE {latestGse}/90
          </span>

          <button
            type="button"
            onClick={() => {
              setDueRulesOnly((v) => !v);
              setActiveTab('drills');
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold tabular-nums ${
              dueRulesOnly
                ? 'border-amber-400 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5 text-amber-600" />
            Due Rules ({dueRuleTags.size})
          </button>

          <Link
            href="/tracks/communication/versant/versant-mock-1"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
          >
            <Trophy className="h-3.5 w-3.5" />
            Launch Versant Mock
          </Link>
        </div>
      </div>

      {/* 2-Zone Layout */}
      <div className="flex flex-col gap-5 lg:flex-row">
        {sidebarOpen && (
          <aside className="shrink-0 lg:w-64">
            <div className="space-y-1 rounded-2xl border border-slate-200/90 bg-white p-2.5">
              <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                6-Week Roadmap
              </div>
              {initialData.weeks.map((wk) => {
                const active = wk.week_number === selectedWeek;
                const wkDone = initialData.prompts.filter(
                  (p) => p.week_number === wk.week_number && latestAttemptByPrompt.has(p.id)
                ).length;
                const wkTotal = initialData.prompts.filter(
                  (p) => p.week_number === wk.week_number
                ).length;

                return (
                  <button
                    key={wk.week_number}
                    type="button"
                    onClick={() => {
                      setSelectedWeek(wk.week_number);
                      setDueRulesOnly(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                      active
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span className="truncate">{wk.title}</span>
                    {active && (
                      <span className="shrink-0 text-[11px] font-bold tabular-nums text-blue-600">
                        {wkDone}/{wkTotal}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>
        )}

        <section className="min-w-0 flex-1 space-y-4">
          {/* 1-Line Gap Strip + Sub-Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-2xs">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <Sparkles className="h-4 w-4 text-blue-600" />
              <span>
                <strong>{activeWeekObj.title}</strong> • Target {activeWeekObj.target_wpm}
              </span>
            </div>

            <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
              {[
                { id: 'speaking', label: `Speaking Prompts (${weekPrompts.length})`, icon: Mic },
                { id: 'drills', label: `A1-B2 Drills (${displayedDrills.length})`, icon: BookOpen },
                { id: 'benchmarks', label: 'Versant & EF SET', icon: Trophy },
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id as WorkspaceTab)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {activeTab === 'speaking' && (
            <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
              {weekPrompts.map((p) => {
                const attempt = latestAttemptByPrompt.get(p.id);
                return (
                  <div
                    key={p.id}
                    className="flex flex-col justify-between gap-3 px-5 py-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{p.title}</span>
                        <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                          {p.framework}
                        </span>
                        {!p.allow_rerecord && (
                          <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                            0 Re-records
                          </span>
                        )}
                      </div>
                      <p className="mt-1 truncate text-xs text-slate-500">{p.prompt_text}</p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                      {attempt && (
                        <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 tabular-nums">
                          {attempt.estimated_cefr} • GSE {attempt.estimated_gse} ({attempt.wpm_pace} WPM)
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setActivePromptId(p.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        <Play className="h-3 w-3" />
                        {attempt ? 'Re-practice' : 'Open Studio'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'drills' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
                  {(['all', 'A1', 'A2', 'B1', 'B2'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setCefrFilter(lvl)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        cefrFilter === lvl
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {lvl === 'all' ? 'All Levels' : lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
                {displayedDrills.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500">
                    No drills match the active CEFR/review filter.
                  </div>
                ) : (
                  displayedDrills.map((d) => {
                    const hist = drillHistory[d.id];
                    const due = dueRuleTags.has(d.rule_tag);
                    return (
                      <div
                        key={d.id}
                        className="flex flex-col justify-between gap-3 px-5 py-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                              {d.cefr_level}
                            </span>
                            <span className="text-sm font-semibold text-slate-900">
                              {d.rule_title}
                            </span>
                            {due && (
                              <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                SR Due
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {d.question_text}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {hist?.lastCorrect && (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          )}
                          <button
                            type="button"
                            onClick={() => setActiveDrill(d)}
                            className="rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                          >
                            {hist ? 'Review' : 'Practice'}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {activeTab === 'benchmarks' && (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                {initialData.versantMocks.map((mock) => (
                  <div
                    key={mock.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                  >
                    <div>
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                        ~{mock.estimatedMinutes} mins • 6 Parts (A-F)
                      </span>
                      <h3 className="mt-2 text-sm font-bold text-slate-900">{mock.title}</h3>
                      <p className="mt-1 text-xs text-slate-600">{mock.subtitle}</p>
                    </div>

                    <Link
                      href={`/tracks/communication/versant/${mock.id}`}
                      className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <Trophy className="h-3.5 w-3.5" />
                      Launch Strict Versant Runner
                    </Link>
                  </div>
                ))}
              </div>

              <EfSetCertCard
                latestCert={latestEfSet}
                onSaved={(rec) => setBenchmarks((prev) => [rec, ...prev])}
              />
            </div>
          )}
        </section>
      </div>

      {activePrompt && (
        <CommStudioModal
          prompt={activePrompt}
          latestAttempt={latestAttemptByPrompt.get(activePrompt.id)}
          hasPrev={activePromptIdx > 0}
          hasNext={activePromptIdx >= 0 && activePromptIdx < weekPrompts.length - 1}
          onPrev={() => {
            if (activePromptIdx > 0) setActivePromptId(weekPrompts[activePromptIdx - 1]!.id);
          }}
          onNext={() => {
            if (activePromptIdx >= 0 && activePromptIdx < weekPrompts.length - 1) {
              setActivePromptId(weekPrompts[activePromptIdx + 1]!.id);
            }
          }}
          onBack={() => setActivePromptId(null)}
          onAttemptCompleted={(newAttempt) => {
            setAttempts((prev) => [newAttempt, ...prev]);
          }}
        />
      )}

      {activeDrill && (
        <GrammarDrillPlayerModal
          drill={activeDrill}
          onClose={() => setActiveDrill(null)}
          onGraded={(drillId, isCorrect, srEntry) => {
            setSrQueue((prev) => ({ ...prev, [srEntry.rule_tag]: srEntry }));
            setDrillHistory((prev) => ({
              ...prev,
              [drillId]: {
                lastCorrect: isCorrect,
                attempts: (prev[drillId]?.attempts ?? 0) + 1,
                lastAt: new Date().toISOString(),
              },
            }));
          }}
        />
      )}
    </div>
  );
}

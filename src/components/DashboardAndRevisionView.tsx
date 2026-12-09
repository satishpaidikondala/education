import { useState } from 'react';
import {
  Award,
  CalendarClock,
  CheckCircle2,
  Flame,
  MessageSquareCode,
  Play,
  RotateCcw,
  Send,
  Target,
} from 'lucide-react';
import type { MentorDoubtSnapshot, StudentDashboardSummary } from '@shared/types';
import type { SpacedRepetitionItem } from '../api';

interface DashboardAndRevisionViewProps {
  mode: 'mastery' | 'revision' | 'mentor';
  summary: StudentDashboardSummary;
  spacedRepetition: SpacedRepetitionItem[];
  mentorDoubts: MentorDoubtSnapshot[];
  onOpenProblem: (problemId: string) => void;
  onResolveDoubt: (id: string, reply: string) => Promise<void>;
}

export function DashboardAndRevisionView({
  mode,
  summary,
  spacedRepetition,
  mentorDoubts,
  onOpenProblem,
  onResolveDoubt,
}: DashboardAndRevisionViewProps) {
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  if (mode === 'mastery') {
    const corePct = summary.total_core
      ? Math.round((summary.total_solved_core / summary.total_core) * 100)
      : 0;
    const weakPatterns = summary.pattern_mastery.filter((p) => p.mastery_pct < 40);

    return (
      <div className="space-y-6">
        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Must-Do Core Readiness</span>
              <Target className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-100">
              {summary.total_solved_core} / {summary.total_core}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div className="h-full bg-indigo-500" style={{ width: `${corePct}%` }} />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Stretch Product Depth</span>
              <Award className="h-4 w-4 text-purple-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-100">
              {summary.total_solved_stretch} / {summary.total_stretch}
            </div>
            <p className="mt-1 text-xs text-slate-500">Harder FAANG/Product variations</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Daily Consistency Streak</span>
              <Flame className="h-4 w-4 text-amber-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-amber-300">{summary.streak_days} days</div>
            <p className="mt-1 text-xs text-slate-500">1+ problem solved per day</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Revision &amp; Mentor Queue</span>
              <CalendarClock className="h-4 w-4 text-rose-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-100">
              {summary.due_revisions_count} due • {summary.flagged_doubts_count} doubts
            </div>
            <p className="mt-1 text-xs text-slate-500">3 / 7 / 21-day spaced repetition</p>
          </div>
        </div>

        {/* Pattern Mastery Matrix */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-100">Pattern Mastery Score (Independent Solves)</h2>
              <p className="text-xs text-slate-400">
                Calculated from Must-Do Core problems solved independently without Hint 2/3 or editorial
              </p>
            </div>
            {weakPatterns.length > 0 && (
              <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
                {weakPatterns.length} weak pattern(s) surfaced for focus
              </span>
            )}
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {summary.pattern_mastery.map((pm) => (
              <div
                key={pm.pattern}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">
                    W{pm.week_numbers.join(',')} • {pm.pattern}
                  </span>
                  <span
                    className={`font-mono font-bold ${
                      pm.mastery_pct >= 70
                        ? 'text-emerald-400'
                        : pm.mastery_pct >= 30
                          ? 'text-amber-300'
                          : 'text-rose-400'
                    }`}
                  >
                    {pm.mastery_pct}%
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full transition-all ${
                      pm.mastery_pct >= 70
                        ? 'bg-emerald-500'
                        : pm.mastery_pct >= 30
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                    }`}
                    style={{ width: `${pm.mastery_pct}%` }}
                  />
                </div>
                <div className="mt-1.5 flex justify-between text-[11px] text-slate-500">
                  <span>{pm.solved_independently} independent / {pm.must_do_total} core</span>
                  <span>{pm.solved_with_hint} solved w/ hint</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'revision') {
    const dueNow = spacedRepetition.filter((r) => r.is_due_now);
    const upcoming = spacedRepetition.filter((r) => !r.is_due_now);

    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-amber-200">
                Automated Spaced Repetition Warm-Up Queue
              </h2>
              <p className="mt-1 text-xs text-amber-100/80">
                Any problem marked <code>solved_with_hint</code> or <code>needs_revision</code> resurfaces automatically at{' '}
                <strong>3-day → 7-day → 21-day</strong> intervals until solved independently.
              </p>
            </div>
            <span className="rounded-xl border border-amber-400/40 bg-slate-950/60 px-3 py-1.5 text-xs font-bold text-amber-300">
              {dueNow.length} Due Today
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-200">Due for Re-Practice Now ({dueNow.length})</h3>
          {dueNow.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-center text-xs text-slate-400">
              All caught up for today! No revisions due right now.
            </div>
          ) : (
            dueNow.map((item) => (
              <div
                key={item.problem_id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-slate-900/70 px-4 py-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <RotateCcw className="h-4 w-4 text-rose-400" />
                    <span className="text-sm font-semibold text-slate-100">{item.title}</span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-cyan-300">
                      {item.pattern_tag}
                    </span>
                    <span className="rounded bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-300">
                      Stage {item.progress.revision_stage} ({[3, 7, 21][Math.max(0, item.progress.revision_stage - 1)]}d cycle)
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Status: {item.progress.status} • Hints used previously: {item.progress.hints_used}
                  </p>
                </div>

                <button
                  onClick={() => onOpenProblem(item.problem_id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Re-solve Without Hints
                </button>
              </div>
            ))
          )}
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-300">Scheduled Upcoming Revisions ({upcoming.length})</h3>
          {upcoming.map((item) => (
            <div
              key={item.problem_id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-200">{item.title}</span>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                    Week {item.week_number} • {item.pattern_tag}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Next due: {item.progress.next_revision_due?.slice(0, 10)} (Stage {item.progress.revision_stage})
                </p>
              </div>
              <button
                onClick={() => onOpenProblem(item.problem_id)}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                Practice Early
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Mentor Doubt Escalation Queue
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-indigo-200">
              Weekend Mentor Live Session Doubt Queue
            </h2>
            <p className="mt-1 text-xs text-indigo-100/80">
              Snapshots submitted via the <strong>Ask Mentor</strong> tab in any problem studio appear here with the exact code, failing test case, and student question.
            </p>
          </div>
          <span className="rounded-xl border border-indigo-400/40 bg-slate-950/70 px-3 py-1.5 text-xs font-bold text-indigo-300">
            {mentorDoubts.filter((d) => d.status === 'queued').length} Open in Queue
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {mentorDoubts.map((doubt) => (
          <div
            key={doubt.id}
            className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <MessageSquareCode className="h-4 w-4 text-indigo-400" />
                  <button
                    onClick={() => onOpenProblem(doubt.problem_id)}
                    className="text-sm font-bold text-slate-100 hover:text-indigo-300"
                  >
                    {doubt.problem_title}
                  </button>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                    Week {doubt.week_number} • {doubt.language.toUpperCase()}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Student ({doubt.user_id}): <span className="text-slate-200">{doubt.student_note}</span>
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  doubt.status === 'reviewed'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-amber-500/15 text-amber-300'
                }`}
              >
                {doubt.status === 'reviewed' && <CheckCircle2 className="h-3 w-3" />}
                {doubt.status === 'reviewed' ? 'Reviewed in Class' : 'Queued for Weekend'}
              </span>
            </div>

            {doubt.failing_test_case && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                <strong>Failing Test Case:</strong> {doubt.failing_test_case}
                {doubt.error_output ? ` — ${doubt.error_output}` : ''}
              </div>
            )}

            <pre className="max-h-48 overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-300">
              <code>{doubt.code_snapshot}</code>
            </pre>

            {doubt.status === 'reviewed' && doubt.mentor_reply ? (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                <strong>Mentor Feedback:</strong> {doubt.mentor_reply}
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={replyDrafts[doubt.id] ?? ''}
                  onChange={(e) => setReplyDrafts((p) => ({ ...p, [doubt.id]: e.target.value }))}
                  placeholder="Add weekend mentor resolution note (e.g., use <= for single-element left half)..."
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
                <button
                  disabled={resolvingId === doubt.id}
                  onClick={async () => {
                    setResolvingId(doubt.id);
                    try {
                      await onResolveDoubt(
                        doubt.id,
                        replyDrafts[doubt.id] || 'Discussed pointer boundary dry-run in weekend live class.'
                      );
                    } finally {
                      setResolvingId(null);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  Mark Reviewed
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

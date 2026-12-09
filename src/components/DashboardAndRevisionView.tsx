import { useState } from 'react';
import {
  Award,
  CalendarClock,
  CheckCircle2,
  Flame,
  MessageSquare,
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
  onOpenProblem: (
    problemId: string,
    initialTab?: 'learn' | 'walkthrough' | 'code' | 'interview' | 'mentor'
  ) => void;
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
  const [resolveError, setResolveError] = useState<string | null>(null);

  if (mode === 'mastery') {
    const corePct = summary.total_core
      ? ((summary.total_solved_core / summary.total_core) * 100).toFixed(1)
      : '0.0';
    const weakPatterns = summary.pattern_mastery.filter((p) => p.mastery_pct < 40);

    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Core Solved</span>
              <Target className="h-4 w-4 text-blue-600" />
            </div>
            <div className="mt-1.5 text-2xl font-bold tracking-tight text-blue-600 tabular-nums">
              {summary.total_solved_core} / {summary.total_core}
            </div>
            <p className="mt-1 text-[11px] text-slate-500 tabular-nums">{corePct}% complete</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Stretch Solved</span>
              <Award className="h-4 w-4 text-indigo-600" />
            </div>
            <div className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {summary.total_solved_stretch} / {summary.total_stretch}
            </div>
            <p className="mt-1 text-[11px] text-slate-500">Advanced problem variations</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Daily Streak</span>
              <Flame className="h-4 w-4 text-blue-600" />
            </div>
            <div className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {summary.streak_days} days
            </div>
            <p className="mt-1 text-[11px] text-slate-500">Consistent daily practice</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Reviews &amp; Doubts</span>
              <CalendarClock className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {summary.due_revisions_count} due • {summary.flagged_doubts_count} open
            </div>
            <p className="mt-1 text-[11px] text-slate-500">Active revision items</p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3.5">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Topic Mastery</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Blue = Solved Independently • Amber = Solved with Hint
              </p>
            </div>
            {weakPatterns.length > 0 && (
              <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 tabular-nums">
                {weakPatterns.length} topics need practice
              </span>
            )}
          </div>

          <div className="divide-y divide-slate-100">
            {summary.pattern_mastery.map((pm) => {
              const indepPct = pm.must_do_total
                ? (pm.solved_independently / pm.must_do_total) * 100
                : 0;
              const hintPct = pm.must_do_total
                ? (pm.solved_with_hint / pm.must_do_total) * 100
                : 0;

              return (
                <div
                  key={pm.pattern}
                  className="grid grid-cols-1 items-center gap-3 py-3 text-xs md:grid-cols-12"
                >
                  <div className="flex items-center gap-2.5 md:col-span-4">
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600 tabular-nums">
                      {String(pm.week_numbers[0] ?? 1).padStart(2, '0')}
                    </span>
                    <span className="font-medium text-slate-900">{pm.pattern}</span>
                  </div>

                  <div className="md:col-span-5">
                    <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="bg-blue-600 transition-all"
                        style={{ width: `${indepPct}%` }}
                      />
                      <div
                        className="bg-amber-400 transition-all"
                        style={{ width: `${hintPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 font-mono text-[11px] tabular-nums md:col-span-3 md:justify-end">
                    <span className="text-blue-700">
                      {pm.solved_independently}/{pm.must_do_total} solved
                    </span>
                    <span className="text-amber-600">{pm.solved_with_hint} hint</span>
                    <span className="font-semibold text-slate-800">{pm.mastery_pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'revision') {
    const dueNow = spacedRepetition.filter((r) => r.is_due_now);
    const upcoming = spacedRepetition.filter((r) => !r.is_due_now);

    return (
      <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Revision Queue</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Problems solved with hints or bookmarked for review resurface automatically until solved independently.
            </p>
          </div>
          <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 tabular-nums">
            {dueNow.length} Due Today
          </span>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Due Now ({dueNow.length})
          </h3>
          {dueNow.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
              All caught up! No revisions due right now.
            </div>
          ) : (
            dueNow.map((item) => (
              <div
                key={item.problem_id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/60 px-4 py-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <RotateCcw className="h-3.5 w-3.5 text-blue-600" />
                    <span className="text-sm font-semibold text-slate-900">{item.title}</span>
                    <span className="rounded border border-blue-100 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                      {item.pattern_tag}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {item.difficulty} • Hints used previously: {item.progress.hints_used}
                  </p>
                </div>

                <button
                  onClick={() => onOpenProblem(item.problem_id, 'code')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Re-solve
                </button>
              </div>
            ))
          )}
        </div>

        {upcoming.length > 0 && (
          <div className="space-y-2.5 pt-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Upcoming ({upcoming.length})
            </h3>
            {upcoming.map((item) => (
              <div
                key={item.problem_id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-2.5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-slate-900">{item.title}</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600">
                      {item.pattern_tag}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                    Scheduled for {item.progress.next_revision_due?.slice(0, 10)}
                  </p>
                </div>
                <button
                  onClick={() => onOpenProblem(item.problem_id, 'code')}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-300 hover:text-blue-700"
                >
                  Practice Early
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Mentor Doubt Queue
  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Mentor Doubt Queue</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Code snapshots, failing test cases, and questions submitted from the studio.
          </p>
        </div>
        <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 tabular-nums">
          {mentorDoubts.filter((d) => d.status === 'queued').length} Open
        </span>
      </div>

      {resolveError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {resolveError}
        </div>
      )}

      <div className="space-y-3">
        {mentorDoubts.map((doubt) => (
          <div
            key={doubt.id}
            className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-blue-600" />
                  <button
                    onClick={() => onOpenProblem(doubt.problem_id, 'code')}
                    className="text-sm font-semibold text-slate-900 hover:text-blue-600"
                  >
                    {doubt.problem_title}
                  </button>
                  <span className="rounded bg-slate-200/80 px-2 py-0.5 text-[10px] font-medium text-slate-700">
                    {doubt.language.toUpperCase()}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  <span className="font-medium text-slate-800">{doubt.student_note}</span>
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  doubt.status === 'reviewed'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-blue-50 text-blue-700'
                }`}
              >
                {doubt.status === 'reviewed' && <CheckCircle2 className="h-3 w-3" />}
                {doubt.status === 'reviewed' ? 'Reviewed' : 'Open'}
              </span>
            </div>

            {doubt.failing_test_case && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                <strong>Failing Test Case:</strong> {doubt.failing_test_case}
                {doubt.error_output ? ` — ${doubt.error_output}` : ''}
              </div>
            )}

            <pre className="max-h-44 overflow-auto rounded-lg border border-slate-200 bg-slate-900 p-3 font-mono text-xs text-slate-100">
              <code>{doubt.code_snapshot}</code>
            </pre>

            {doubt.status === 'reviewed' && doubt.mentor_reply ? (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                <strong>Mentor Feedback:</strong> {doubt.mentor_reply}
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={replyDrafts[doubt.id] ?? ''}
                  onChange={(e) => setReplyDrafts((p) => ({ ...p, [doubt.id]: e.target.value }))}
                  placeholder="Add mentor resolution note..."
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                />
                <button
                  disabled={resolvingId === doubt.id}
                  onClick={async () => {
                    setResolvingId(doubt.id);
                    setResolveError(null);
                    try {
                      await onResolveDoubt(
                        doubt.id,
                        replyDrafts[doubt.id] || 'Reviewed and resolved.'
                      );
                    } catch (err) {
                      setResolveError(
                        err instanceof Error ? err.message : 'Failed to resolve doubt'
                      );
                    } finally {
                      setResolvingId(null);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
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

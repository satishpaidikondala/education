import type { SupabaseClient } from '@supabase/supabase-js';
import { createAdminClient } from '../../lib/supabase/admin';
import type {
  ProblemStatus,
  SupportedLanguage,
  UserProblemProgress,
} from '../../shared/types';
import { CURRICULUM_WEEKS } from './data/curriculum';
import { getProblemById } from './data/problems';
import {
  buildDashboardSummary,
  buildSpacedRepetitionQueue,
  computeNextRevisionState,
} from './store';

const TOPIC_THEME_MAP = new Map(CURRICULUM_WEEKS.map((w) => [w.week_number, w.theme]));

function isForeignKeyError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  if (error.code === '23503') return true;
  return /foreign key constraint|violates foreign key/i.test(error.message ?? '');
}

async function selfHealForeignKeyDependencies(
  userClient: SupabaseClient,
  userId: string,
  problemId: string
): Promise<boolean> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || !process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()) {
    console.warn('[supabaseStore] Missing SUPABASE_SERVICE_ROLE_KEY for FK self-healing');
    return false;
  }

  try {
    const admin = createAdminClient();
    const {
      data: { user },
    } = await userClient.auth.getUser();

    // 1. Ensure user profile row exists in public.profiles (prevents user_id FK violation)
    const targetEmail =
      user?.id === userId && user.email ? user.email : `${userId}@student.local`;
    const fullName =
      user?.id === userId && typeof user.user_metadata?.full_name === 'string'
        ? user.user_metadata.full_name
        : targetEmail.split('@')[0] || 'Student';

    const { error: profErr } = await admin.from('profiles').upsert(
      {
        id: userId,
        email: targetEmail,
        full_name: fullName,
        role: 'student',
        is_active: true,
      },
      { onConflict: 'id', ignoreDuplicates: true }
    );
    if (profErr) {
      console.error('[supabaseStore] profile self-heal failed:', profErr.message);
    }

    // 2. Ensure problem row exists in dsa_problems with current semantic problem_id
    if (problemId) {
      const prob = getProblemById(problemId);
      if (prob) {
        const topicTitle = TOPIC_THEME_MAP.get(prob.week_number) ?? `Topic ${prob.week_number}`;
        const { error: probErr } = await admin.from('dsa_problems').upsert(
          {
            id: prob.problem_id,
            week_number: prob.week_number,
            topic_title: topicTitle,
            title: prob.title,
            difficulty: prob.difficulty,
            is_core_120: prob.is_must_do,
            is_top_100: prob.is_last_minute_100,
            pattern_tag: prob.pattern_tag,
            pattern_trigger: prob.pattern_trigger,
            visualizer_type: prob.visualizer_type,
            statement_md: prob.description,
            constraints_md: prob.constraints.join('\n'),
            hints: prob.hints,
            approaches: prob.approaches,
            test_cases: prob.test_cases,
            company_tags: prob.company_tags,
            interview_followup: prob.interview_followup,
          },
          { onConflict: 'id' }
        );
        if (probErr) {
          console.error('[supabaseStore] dsa_problems self-heal failed:', probErr.message);
          return false;
        }
      }
    }
    return true;
  } catch (err) {
    console.error('[supabaseStore] selfHealForeignKeyDependencies threw:', err);
    return false;
  }
}

interface ProgressRow {
  user_id: string;
  problem_id: string;
  status: ProblemStatus;
  hints_used: number;
  time_taken_sec: number | null;
  last_language: SupportedLanguage | null;
  updated_at: string;
  next_revision_due: string | null;
  revision_stage: number;
  flagged_for_mentor: boolean | null;
  saved_code_json: Partial<Record<SupportedLanguage, string>> | null;
  personal_notes?: string | null;
  last_error_tag?: string | null;
  attempts_count?: number | null;
}

function isMissingTableError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  if (error.code === 'PGRST205' || error.code === '42P01') return true;
  return /Could not find the table|does not exist|schema cache/i.test(error.message ?? '');
}

function mapProgressRow(row: ProgressRow): UserProblemProgress {
  return {
    user_id: row.user_id,
    problem_id: row.problem_id,
    status: row.status,
    hints_used: row.hints_used ?? 0,
    time_taken_sec: row.time_taken_sec ?? 0,
    language: row.last_language ?? 'python',
    last_attempted_at: row.updated_at,
    next_revision_due: row.next_revision_due,
    revision_stage: row.revision_stage ?? 0,
    flagged_for_mentor: Boolean(row.flagged_for_mentor),
    saved_code: row.saved_code_json ?? {},
    personal_notes: row.personal_notes ?? '',
    last_error_tag: row.last_error_tag ?? undefined,
    attempts_count: row.attempts_count ?? 0,
  };
}

export async function getSupabaseUserProgressBundle(supabase: SupabaseClient, userId: string) {
  const [{ data: progRows, error: progError }, { data: studentRow }] = await Promise.all([
    supabase.from('user_dsa_progress').select('*').eq('user_id', userId),
    supabase
      .from('student_profiles')
      .select('daily_streak, last_solved_date, lesson_progress')
      .eq('user_id', userId)
      .maybeSingle(),
  ]);

  if (progError) {
    if (isMissingTableError(progError)) {
      const emptyProgress: Record<string, UserProblemProgress> = {};
      const emptyLessons: Record<string, boolean> = {};
      return {
        progress: emptyProgress,
        lesson_progress: emptyLessons,
        spaced_repetition: buildSpacedRepetitionQueue(emptyProgress),
        summary: buildDashboardSummary({
          userId,
          progressMap: emptyProgress,
          streakDays: 0,
          lastActiveDate: null,
        }),
        db_warning:
          'Supabase database tables are not initialized yet. Run supabase/setup_all_schemas.sql in Supabase SQL Editor to persist progress.',
      };
    }
    throw new Error(progError.message);
  }

  const progressMap: Record<string, UserProblemProgress> = {};
  for (const row of (progRows ?? []) as ProgressRow[]) {
    progressMap[row.problem_id] = mapProgressRow(row);
  }

  const streakDays = studentRow?.daily_streak ?? 0;
  const lastActiveDate = studentRow?.last_solved_date ?? null;
  const lessonProgress =
    (studentRow?.lesson_progress as Record<string, boolean> | null) ?? {};

  return {
    progress: progressMap,
    lesson_progress: lessonProgress,
    spaced_repetition: buildSpacedRepetitionQueue(progressMap),
    summary: buildDashboardSummary({
      userId,
      progressMap,
      streakDays,
      lastActiveDate,
    }),
  };
}

export async function upsertSupabaseProgress(
  supabase: SupabaseClient,
  userId: string,
  input: {
    problem_id: string;
    status: ProblemStatus;
    hints_used?: number;
    time_taken_sec?: number;
    language?: SupportedLanguage;
    code?: string;
    flagged_for_mentor?: boolean;
  }
) {
  const { data: prevRow } = await supabase
    .from('user_dsa_progress')
    .select('*')
    .eq('user_id', userId)
    .eq('problem_id', input.problem_id)
    .maybeSingle();

  const prev = prevRow ? mapProgressRow(prevRow as ProgressRow) : undefined;
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const { revisionStage, nextRevisionDue } = computeNextRevisionState(prev, input.status, now);

  const savedCodeJson: Partial<Record<SupportedLanguage, string>> = {
    ...(prev?.saved_code ?? {}),
  };
  if (input.language && typeof input.code === 'string') {
    savedCodeJson[input.language] = input.code;
  }

  const upsertPayload = {
    user_id: userId,
    problem_id: input.problem_id,
    status: input.status,
    hints_used: input.hints_used ?? prev?.hints_used ?? 0,
    time_taken_sec: input.time_taken_sec ?? prev?.time_taken_sec ?? 0,
    last_language: input.language ?? prev?.language ?? 'python',
    saved_code: typeof input.code === 'string' ? input.code : null,
    saved_code_json: savedCodeJson,
    revision_stage: revisionStage,
    next_revision_due: nextRevisionDue,
    flagged_for_mentor: input.flagged_for_mentor ?? prev?.flagged_for_mentor ?? false,
    updated_at: now.toISOString(),
  };

  let { data: savedRow, error: upsertError } = await supabase
    .from('user_dsa_progress')
    .upsert(upsertPayload, { onConflict: 'user_id,problem_id' })
    .select('*')
    .single();

  if (upsertError && isForeignKeyError(upsertError)) {
    const healed = await selfHealForeignKeyDependencies(supabase, userId, input.problem_id);
    if (healed) {
      const retry = await supabase
        .from('user_dsa_progress')
        .upsert(upsertPayload, { onConflict: 'user_id,problem_id' })
        .select('*')
        .single();
      savedRow = retry.data;
      upsertError = retry.error;
    }
  }

  if (upsertError && isMissingTableError(upsertError)) {
    const nowIso = now.toISOString();
    const fallbackProgress: UserProblemProgress = {
      user_id: userId,
      problem_id: input.problem_id,
      status: input.status,
      hints_used: upsertPayload.hints_used,
      time_taken_sec: upsertPayload.time_taken_sec,
      language: upsertPayload.last_language,
      last_attempted_at: nowIso,
      next_revision_due: nextRevisionDue,
      revision_stage: revisionStage,
      flagged_for_mentor: upsertPayload.flagged_for_mentor,
      saved_code: savedCodeJson,
    };
    return {
      updated: fallbackProgress,
      summary: buildDashboardSummary({
        userId,
        progressMap: { [input.problem_id]: fallbackProgress },
        streakDays: 0,
        lastActiveDate: null,
      }),
      spaced_repetition: buildSpacedRepetitionQueue({ [input.problem_id]: fallbackProgress }),
      lesson_progress: {},
    };
  }

  if (upsertError || !savedRow) {
    throw new Error(upsertError?.message || 'Failed to save progress.');
  }

  if (input.status === 'solved_independently' || input.status === 'solved_with_hint') {
    const { data: studentRow } = await supabase
      .from('student_profiles')
      .select('daily_streak, last_solved_date')
      .eq('user_id', userId)
      .maybeSingle();

    if (studentRow && studentRow.last_solved_date !== todayStr) {
      const yesterdayStr = new Date(now.getTime() - 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10);
      const nextStreak =
        studentRow.last_solved_date === yesterdayStr
          ? (studentRow.daily_streak ?? 0) + 1
          : 1;
      await supabase
        .from('student_profiles')
        .update({
          daily_streak: nextStreak,
          last_solved_date: todayStr,
          updated_at: now.toISOString(),
        })
        .eq('user_id', userId);
    }
  }

  const bundle = await getSupabaseUserProgressBundle(supabase, userId);
  return {
    updated: mapProgressRow(savedRow as ProgressRow),
    summary: bundle.summary,
    spaced_repetition: bundle.spaced_repetition,
    lesson_progress: bundle.lesson_progress,
  };
}

export async function patchSupabaseProblemDraft(
  supabase: SupabaseClient,
  userId: string,
  input: {
    problem_id: string;
    language?: SupportedLanguage;
    code?: string;
    personal_notes?: string;
    hints_used?: number;
    last_error_tag?: string;
    increment_attempt?: boolean;
  }
) {
  const { data: prevRow } = await supabase
    .from('user_dsa_progress')
    .select('*')
    .eq('user_id', userId)
    .eq('problem_id', input.problem_id)
    .maybeSingle();

  const prev = prevRow ? mapProgressRow(prevRow as ProgressRow) : undefined;
  const savedCodeJson: Partial<Record<SupportedLanguage, string>> = {
    ...(prev?.saved_code ?? {}),
  };
  if (input.language && typeof input.code === 'string') {
    savedCodeJson[input.language] = input.code;
  }

  const nextHints =
    prev?.status === 'solved_independently'
      ? 0
      : typeof input.hints_used === 'number'
        ? Math.max(prev?.hints_used ?? 0, input.hints_used)
        : prev?.hints_used ?? 0;

  const payload = {
    user_id: userId,
    problem_id: input.problem_id,
    status: prev?.status ?? 'unsolved',
    hints_used: nextHints,
    last_language: input.language ?? prev?.language ?? 'python',
    saved_code: typeof input.code === 'string' ? input.code : null,
    saved_code_json: savedCodeJson,
    personal_notes:
      typeof input.personal_notes === 'string'
        ? input.personal_notes
        : prev?.personal_notes ?? '',
    last_error_tag: input.last_error_tag ?? prev?.last_error_tag ?? null,
    attempts_count: (prev?.attempts_count ?? 0) + (input.increment_attempt ? 1 : 0),
    updated_at: new Date().toISOString(),
  };

  let { data: savedRow, error } = await supabase
    .from('user_dsa_progress')
    .upsert(payload, { onConflict: 'user_id,problem_id' })
    .select('*')
    .single();

  if (error && isForeignKeyError(error)) {
    const healed = await selfHealForeignKeyDependencies(supabase, userId, input.problem_id);
    if (healed) {
      const retry = await supabase
        .from('user_dsa_progress')
        .upsert(payload, { onConflict: 'user_id,problem_id' })
        .select('*')
        .single();
      savedRow = retry.data;
      error = retry.error;
    }
  }

  if (error && isMissingTableError(error)) {
    return {
      user_id: userId,
      problem_id: input.problem_id,
      status: prev?.status ?? 'unsolved',
      hints_used: nextHints,
      time_taken_sec: prev?.time_taken_sec ?? 0,
      language: payload.last_language,
      last_attempted_at: payload.updated_at,
      next_revision_due: prev?.next_revision_due ?? null,
      revision_stage: prev?.revision_stage ?? 0,
      flagged_for_mentor: prev?.flagged_for_mentor ?? false,
      saved_code: savedCodeJson,
      personal_notes: payload.personal_notes,
      last_error_tag: payload.last_error_tag ?? undefined,
      attempts_count: payload.attempts_count,
    };
  }

  if (error || !savedRow) {
    throw new Error(error?.message || 'Failed to save problem draft.');
  }

  return mapProgressRow(savedRow as ProgressRow);
}

export async function toggleSupabaseLessonProgress(
  supabase: SupabaseClient,
  userId: string,
  lessonId: string,
  completed: boolean
) {
  const { data: studentRow } = await supabase
    .from('student_profiles')
    .select('lesson_progress')
    .eq('user_id', userId)
    .maybeSingle();

  const next = {
    ...((studentRow?.lesson_progress as Record<string, boolean> | null) ?? {}),
    [lessonId]: completed,
  };

  const nowIso = new Date().toISOString();
  const writeLesson = () =>
    studentRow
      ? supabase
          .from('student_profiles')
          .update({ lesson_progress: next, updated_at: nowIso })
          .eq('user_id', userId)
      : supabase.from('student_profiles').insert({
          user_id: userId,
          college_name: 'Not specified',
          graduation_year: 2026,
          target_role: 'SDE-1 (Product / Core)',
          lesson_progress: next,
          updated_at: nowIso,
        });

  let { error } = await writeLesson();
  if (error && isForeignKeyError(error)) {
    const healed = await selfHealForeignKeyDependencies(supabase, userId, '');
    if (healed) {
      ({ error } = await writeLesson());
    }
  }
  if (error && !isMissingTableError(error)) {
    throw new Error(error.message);
  }

  return next;
}

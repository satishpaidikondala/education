import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  MentorDoubtSnapshot,
  ProblemStatus,
  SupportedLanguage,
  UserProblemProgress,
} from '../../shared/types';
import { PROBLEM_MAP } from './data/problems';
import {
  buildDashboardSummary,
  buildSpacedRepetitionQueue,
  computeNextRevisionState,
} from './store';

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

interface MentorDoubtRow {
  id: string;
  user_id: string;
  problem_id: string;
  problem_title: string;
  week_number: number;
  language: SupportedLanguage;
  code_snapshot: string;
  failing_test_case: string | null;
  error_output: string | null;
  error_tag: string | null;
  student_note: string;
  status: 'queued' | 'in_class' | 'reviewed';
  upvotes: number;
  mentor_reply: string | null;
  created_at: string;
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

function mapDoubtRow(row: MentorDoubtRow): MentorDoubtSnapshot {
  const prob = PROBLEM_MAP.get(row.problem_id);
  return {
    id: row.id,
    user_id: row.user_id,
    problem_id: row.problem_id,
    problem_title: row.problem_title || prob?.title || row.problem_id,
    week_number: row.week_number,
    pattern_tag: prob?.pattern_tag ?? 'General DSA',
    language: row.language,
    code_snapshot: row.code_snapshot,
    failing_test_case: row.failing_test_case ?? undefined,
    error_output: row.error_output ?? undefined,
    error_tag: row.error_tag ?? undefined,
    upvotes: row.upvotes ?? 1,
    student_note: row.student_note,
    created_at: row.created_at,
    status: row.status === 'reviewed' ? 'reviewed' : 'queued',
    mentor_reply: row.mentor_reply ?? undefined,
  };
}

export async function getSupabaseUserProgressBundle(supabase: SupabaseClient, userId: string) {
  const [{ data: progRows, error: progError }, { data: studentRow }, { data: doubtRows }] =
    await Promise.all([
      supabase.from('user_dsa_progress').select('*').eq('user_id', userId),
      supabase
        .from('student_profiles')
        .select('daily_streak, last_solved_date, lesson_progress')
        .eq('user_id', userId)
        .maybeSingle(),
      supabase
        .from('mentor_doubts')
        .select('*')
        .order('upvotes', { ascending: false })
        .order('created_at', { ascending: false }),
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
          mentorQueue: [],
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

  const mentorQueue = ((doubtRows ?? []) as MentorDoubtRow[]).map(mapDoubtRow);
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
      mentorQueue,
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

  const { data: savedRow, error: upsertError } = await supabase
    .from('user_dsa_progress')
    .upsert(upsertPayload, { onConflict: 'user_id,problem_id' })
    .select('*')
    .single();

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

  const { data: savedRow, error } = await supabase
    .from('user_dsa_progress')
    .upsert(payload, { onConflict: 'user_id,problem_id' })
    .select('*')
    .single();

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
  const { error } = studentRow
    ? await supabase
        .from('student_profiles')
        .update({ lesson_progress: next, updated_at: nowIso })
        .eq('user_id', userId)
    : await supabase.from('student_profiles').insert({
        user_id: userId,
        college_name: 'Not specified',
        graduation_year: 2026,
        target_role: 'SDE-1 (Product / Core)',
        lesson_progress: next,
        updated_at: nowIso,
      });
  if (error && !isMissingTableError(error)) {
    throw new Error(error.message);
  }

  return next;
}

export async function getSupabaseMentorQueue(supabase: SupabaseClient): Promise<MentorDoubtSnapshot[]> {
  const { data, error } = await supabase
    .from('mentor_doubts')
    .select('*')
    .order('upvotes', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    if (isMissingTableError(error)) return [];
    throw new Error(error.message);
  }
  return ((data ?? []) as MentorDoubtRow[]).map(mapDoubtRow);
}

export async function createSupabaseMentorDoubt(
  supabase: SupabaseClient,
  userId: string,
  input: {
    problem_id: string;
    language: SupportedLanguage;
    code_snapshot: string;
    failing_test_case?: string;
    error_output?: string;
    error_tag?: string;
    student_note: string;
  }
) {
  const problem = PROBLEM_MAP.get(input.problem_id);
  const { data, error } = await supabase
    .from('mentor_doubts')
    .insert({
      user_id: userId,
      problem_id: input.problem_id,
      problem_title: problem?.title ?? input.problem_id,
      week_number: problem?.week_number ?? 1,
      language: input.language,
      code_snapshot: input.code_snapshot,
      failing_test_case: input.failing_test_case ?? null,
      error_output: input.error_output ?? null,
      error_tag: input.error_tag ?? null,
      student_note: input.student_note.trim() || 'Need help debugging this edge case.',
      status: 'queued',
      upvotes: 1,
    })
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Failed to flag doubt.');
  }

  await supabase
    .from('user_dsa_progress')
    .upsert(
      {
        user_id: userId,
        problem_id: input.problem_id,
        flagged_for_mentor: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,problem_id' }
    );

  const bundle = await getSupabaseUserProgressBundle(supabase, userId);
  return {
    snapshot: mapDoubtRow(data as MentorDoubtRow),
    summary: bundle.summary,
  };
}

export async function upvoteSupabaseMentorDoubt(
  supabase: SupabaseClient,
  doubtId: string
): Promise<MentorDoubtSnapshot | null> {
  const { data, error } = await supabase.rpc('increment_doubt_upvote', {
    target_doubt_id: doubtId,
  });

  if (error) {
    throw new Error(error.message);
  }
  const row = Array.isArray(data) ? data[0] : data;
  return row ? mapDoubtRow(row as MentorDoubtRow) : null;
}

export async function resolveSupabaseMentorDoubt(
  supabase: SupabaseClient,
  userId: string,
  doubtId: string,
  mentorReply: string
) {
  const { data, error } = await supabase
    .from('mentor_doubts')
    .update({
      status: 'reviewed',
      mentor_reply: mentorReply,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', doubtId)
    .select('*')
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!data) return null;

  const bundle = await getSupabaseUserProgressBundle(supabase, userId);
  return {
    snapshot: mapDoubtRow(data as MentorDoubtRow),
    summary: bundle.summary,
  };
}

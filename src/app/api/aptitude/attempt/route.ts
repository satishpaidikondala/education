import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { z } from 'zod';
import { evaluateAptitudeAttempt } from '@/lib/aptitude/quadrant-classifier';
import { gradeSingleAptitudeAnswer } from '@/lib/queries/aptitude';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { APTITUDE_QUESTION_MAP } from '@/modules/aptitude/data/questions';
import { loadLocalAptitudeDb, saveLocalAptitudeDb } from '@/modules/aptitude/store';
import type { UserAptitudeAttempt, UserAptitudeProgress } from '@/modules/aptitude/types';

const attemptSchema = z.object({
  questionId: z.string().min(1),
  userResponse: z.string().min(1, 'Please select or enter an answer before submitting.'),
  timeTakenSec: z.number().int().min(0).max(3600).default(0),
  passNumber: z.union([z.literal(1), z.literal(2)]).default(1),
  usedCalculator: z.boolean().default(false),
});

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = attemptSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid attempt payload.' },
      { status: 400 }
    );
  }

  const question = APTITUDE_QUESTION_MAP.get(parsed.data.questionId);
  if (!question) {
    return NextResponse.json({ error: 'Aptitude question not found.' }, { status: 404 });
  }

  const graded = gradeSingleAptitudeAnswer(question, parsed.data.userResponse);
  const nowIso = new Date().toISOString();

  if (ctx.mode === 'local') {
    const db = loadLocalAptitudeDb();
    const prev = db.progress[question.id];
    const evalRes = evaluateAptitudeAttempt({
      isCorrect: graded.isCorrect,
      timeTakenSec: parsed.data.timeTakenSec,
      targetTimeSec: question.target_time_sec,
      prevStage: prev?.revision_stage ?? 0,
    });

    const bestTime =
      graded.isCorrect
        ? prev?.best_time_sec !== null && prev?.best_time_sec !== undefined
          ? Math.min(prev.best_time_sec, parsed.data.timeTakenSec)
          : parsed.data.timeTakenSec
        : prev?.best_time_sec ?? null;

    const updatedProgress: UserAptitudeProgress = {
      question_id: question.id,
      latest_quadrant: evalRes.quadrant,
      best_time_sec: bestTime,
      last_time_sec: parsed.data.timeTakenSec,
      attempts_count: (prev?.attempts_count ?? 0) + 1,
      revision_stage: evalRes.revisionStage,
      next_revision_due: evalRes.nextRevisionDue,
      marked_for_pass2: graded.isCorrect ? false : prev?.marked_for_pass2 ?? false,
      personal_notes: prev?.personal_notes ?? '',
      last_attempted_at: nowIso,
    };

    const attemptLog: UserAptitudeAttempt = {
      attempt_id: crypto.randomUUID(),
      question_id: question.id,
      mock_session_id: null,
      user_response: parsed.data.userResponse,
      is_correct: graded.isCorrect,
      time_taken_sec: parsed.data.timeTakenSec,
      pass_number: parsed.data.passNumber,
      used_calculator: parsed.data.usedCalculator,
      performance_quadrant: evalRes.quadrant,
      created_at: nowIso,
    };

    db.progress[question.id] = updatedProgress;
    db.attempts = [attemptLog, ...db.attempts].slice(0, 500);
    saveLocalAptitudeDb(db);

    return NextResponse.json({
      isCorrect: graded.isCorrect,
      essayFeedback: graded.essayFeedback,
      quadrant: evalRes.quadrant,
      revisionStage: evalRes.revisionStage,
      nextRevisionDue: evalRes.nextRevisionDue,
      dashboardAction: evalRes.dashboardAction,
      correctAnswer: question.correct_answer,
      shortcutMethodMd: question.shortcut_method_md,
      progress: updatedProgress,
    });
  }

  // Supabase persistence mode (falls back gracefully if question row isn't seeded by UUID yet)
  const { data: qRow } = await ctx.supabase
    .from('aptitude_questions')
    .select('id')
    .eq('question_code', question.question_code)
    .maybeSingle();

  const dbQuestionId = qRow?.id ? String(qRow.id) : null;
  let prevStage = 0;
  let prevBestTime: number | null = null;
  let prevAttemptsCount = 0;
  let prevMarkedPass2 = false;
  let prevNotes = '';

  if (dbQuestionId) {
    const { data: prevRow } = await ctx.supabase
      .from('user_aptitude_progress')
      .select('*')
      .eq('user_id', ctx.userId)
      .eq('question_id', dbQuestionId)
      .maybeSingle();

    if (prevRow) {
      prevStage = prevRow.revision_stage ?? 0;
      prevBestTime = prevRow.best_time_sec ?? null;
      prevAttemptsCount = prevRow.attempts_count ?? 0;
      prevMarkedPass2 = Boolean(prevRow.marked_for_pass2);
      prevNotes = prevRow.personal_notes ?? '';
    }
  }

  const evalRes = evaluateAptitudeAttempt({
    isCorrect: graded.isCorrect,
    timeTakenSec: parsed.data.timeTakenSec,
    targetTimeSec: question.target_time_sec,
    prevStage,
  });

  const bestTime = graded.isCorrect
    ? prevBestTime !== null
      ? Math.min(prevBestTime, parsed.data.timeTakenSec)
      : parsed.data.timeTakenSec
    : prevBestTime;

  const updatedProgress: UserAptitudeProgress = {
    question_id: question.id,
    latest_quadrant: evalRes.quadrant,
    best_time_sec: bestTime,
    last_time_sec: parsed.data.timeTakenSec,
    attempts_count: prevAttemptsCount + 1,
    revision_stage: evalRes.revisionStage,
    next_revision_due: evalRes.nextRevisionDue,
    marked_for_pass2: graded.isCorrect ? false : prevMarkedPass2,
    personal_notes: prevNotes,
    last_attempted_at: nowIso,
  };

  if (dbQuestionId) {
    await ctx.supabase.from('user_aptitude_progress').upsert(
      {
        user_id: ctx.userId,
        question_id: dbQuestionId,
        latest_quadrant: evalRes.quadrant,
        best_time_sec: bestTime,
        last_time_sec: parsed.data.timeTakenSec,
        attempts_count: updatedProgress.attempts_count,
        revision_stage: evalRes.revisionStage,
        next_revision_due: evalRes.nextRevisionDue,
        marked_for_pass2: updatedProgress.marked_for_pass2,
        personal_notes: prevNotes,
        last_attempted_at: nowIso,
      },
      { onConflict: 'user_id,question_id' }
    );

    await ctx.supabase.from('user_aptitude_attempts').insert({
      user_id: ctx.userId,
      question_id: dbQuestionId,
      user_response: parsed.data.userResponse,
      is_correct: graded.isCorrect,
      time_taken_sec: parsed.data.timeTakenSec,
      pass_number: parsed.data.passNumber,
      used_calculator: parsed.data.usedCalculator,
      performance_quadrant: evalRes.quadrant,
    });
  }

  return NextResponse.json({
    isCorrect: graded.isCorrect,
    essayFeedback: graded.essayFeedback,
    quadrant: evalRes.quadrant,
    revisionStage: evalRes.revisionStage,
    nextRevisionDue: evalRes.nextRevisionDue,
    dashboardAction: evalRes.dashboardAction,
    correctAnswer: question.correct_answer,
    shortcutMethodMd: question.shortcut_method_md,
    progress: updatedProgress,
  });
}

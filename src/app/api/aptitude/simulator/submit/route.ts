import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { z } from 'zod';
import { COMPANY_MOCK_BLUEPRINTS } from '@/lib/aptitude/company-blueprints';
import {
  computeTwoPassMetrics,
  evaluateAptitudeAttempt,
  type TwoPassAttemptSample,
} from '@/lib/aptitude/quadrant-classifier';
import { gradeSingleAptitudeAnswer } from '@/lib/queries/aptitude';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { APTITUDE_QUESTION_MAP } from '@/modules/aptitude/data/questions';
import { loadLocalAptitudeDb, saveLocalAptitudeDb } from '@/modules/aptitude/store';
import type { SectionalScoreEntry, UserAptitudeAttempt } from '@/modules/aptitude/types';

const responseItemSchema = z.object({
  sectionId: z.string().min(1),
  questionId: z.string().min(1),
  userResponse: z.string().default(''),
  timeTakenSec: z.number().int().min(0).max(3600).default(0),
  passNumber: z.union([z.literal(1), z.literal(2)]).default(1),
  usedCalculator: z.boolean().default(false),
});

const submitSchema = z.object({
  sessionId: z.string().min(1),
  companySlug: z.enum(['tcs-nqt', 'infosys-se-dse', 'accenture', 'cognizant-genc', 'wipro-nlth']),
  responses: z.array(responseItemSchema).min(1),
});

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = submitSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid simulator submit payload.' },
      { status: 400 }
    );
  }

  const blueprint = COMPANY_MOCK_BLUEPRINTS[parsed.data.companySlug];
  const sectionMap = new Map(blueprint.sections.map((s) => [s.sectionId, s]));
  const sectionalScores: Record<string, SectionalScoreEntry> = {};

  for (const sec of blueprint.sections) {
    sectionalScores[sec.sectionId] = {
      sectionId: sec.sectionId,
      label: sec.label,
      score: 0,
      total: 0,
      cutoff: sec.cutoffScore,
      passed: false,
      avgTimeSec: 0,
    };
  }

  const sectionTimeAccum = new Map<string, number>();
  const twoPassSamples: TwoPassAttemptSample[] = [];
  const topicAccuracy = new Map<string, { ok: number; total: number }>();
  const attemptLogs: UserAptitudeAttempt[] = [];
  const nowIso = new Date().toISOString();

  const localDb = ctx.mode === 'local' ? loadLocalAptitudeDb() : null;

  for (const item of parsed.data.responses) {
    const question = APTITUDE_QUESTION_MAP.get(item.questionId);
    const secEntry = sectionalScores[item.sectionId];
    if (!question || !secEntry) continue;

    const graded = gradeSingleAptitudeAnswer(question, item.userResponse);
    const prevProg = localDb?.progress[question.id];
    const evalRes = evaluateAptitudeAttempt({
      isCorrect: graded.isCorrect,
      timeTakenSec: item.timeTakenSec,
      targetTimeSec: question.target_time_sec,
      prevStage: prevProg?.revision_stage ?? 0,
    });

    secEntry.total += 1;
    if (graded.isCorrect) secEntry.score += 1;
    sectionTimeAccum.set(
      item.sectionId,
      (sectionTimeAccum.get(item.sectionId) ?? 0) + item.timeTakenSec
    );

    twoPassSamples.push({
      isCorrect: graded.isCorrect,
      timeTakenSec: item.timeTakenSec,
      passNumber: item.passNumber,
      quadrant: evalRes.quadrant,
    });

    const tStats = topicAccuracy.get(question.topic) ?? { ok: 0, total: 0 };
    tStats.total += 1;
    if (graded.isCorrect) tStats.ok += 1;
    topicAccuracy.set(question.topic, tStats);

    attemptLogs.push({
      attempt_id: crypto.randomUUID(),
      question_id: question.id,
      mock_session_id: parsed.data.sessionId,
      user_response: item.userResponse,
      is_correct: graded.isCorrect,
      time_taken_sec: item.timeTakenSec,
      pass_number: item.passNumber,
      used_calculator: item.usedCalculator,
      performance_quadrant: evalRes.quadrant,
      created_at: nowIso,
    });

    if (localDb) {
      localDb.progress[question.id] = {
        question_id: question.id,
        latest_quadrant: evalRes.quadrant,
        best_time_sec:
          graded.isCorrect
            ? prevProg?.best_time_sec !== null && prevProg?.best_time_sec !== undefined
              ? Math.min(prevProg.best_time_sec, item.timeTakenSec)
              : item.timeTakenSec
            : prevProg?.best_time_sec ?? null,
        last_time_sec: item.timeTakenSec,
        attempts_count: (prevProg?.attempts_count ?? 0) + 1,
        revision_stage: evalRes.revisionStage,
        next_revision_due: evalRes.nextRevisionDue,
        marked_for_pass2: !graded.isCorrect,
        personal_notes: prevProg?.personal_notes ?? '',
        last_attempted_at: nowIso,
      };
    }
  }

  let totalScore = 0;
  let totalQuestions = 0;
  for (const [secId, entry] of Object.entries(sectionalScores)) {
    const bp = sectionMap.get(secId);
    const effectiveCutoff = Math.min(bp?.cutoffScore ?? entry.cutoff, entry.total);
    entry.cutoff = effectiveCutoff;
    entry.passed = entry.total > 0 ? entry.score >= effectiveCutoff : true;
    entry.avgTimeSec =
      entry.total > 0 ? Math.round((sectionTimeAccum.get(secId) ?? 0) / entry.total) : 0;
    totalScore += entry.score;
    totalQuestions += entry.total;
  }

  const twoPassMetrics = computeTwoPassMetrics(twoPassSamples);
  const weakTopics = Array.from(topicAccuracy.entries())
    .filter(([, s]) => s.ok < s.total)
    .map(([topic, s]) => ({
      topic,
      accuracyPct: Math.round((s.ok / s.total) * 100),
    }))
    .sort((a, b) => a.accuracyPct - b.accuracyPct);

  const totalPct = totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;

  if (ctx.mode === 'local' && localDb) {
    const existingMock = localDb.mocks[parsed.data.sessionId];
    localDb.mocks[parsed.data.sessionId] = {
      session_id: parsed.data.sessionId,
      company_slug: parsed.data.companySlug,
      status: 'completed',
      question_ids: parsed.data.responses.map((r) => r.questionId),
      sectional_scores: sectionalScores,
      two_pass_metrics: twoPassMetrics,
      total_score: totalPct,
      started_at: existingMock?.started_at ?? nowIso,
      completed_at: nowIso,
    };
    localDb.attempts = [...attemptLogs, ...localDb.attempts].slice(0, 500);
    saveLocalAptitudeDb(localDb);
  } else if (ctx.mode === 'supabase') {
    await ctx.supabase
      .from('user_aptitude_mocks')
      .update({
        status: 'completed',
        sectional_scores: sectionalScores,
        two_pass_metrics: twoPassMetrics,
        total_score: totalPct,
        completed_at: nowIso,
      })
      .eq('session_id', parsed.data.sessionId)
      .eq('user_id', ctx.userId);
  }

  return NextResponse.json({
    sessionId: parsed.data.sessionId,
    companyName: blueprint.companyName,
    totalScore,
    totalQuestions,
    totalPct,
    sectionalScores,
    twoPassMetrics,
    weakTopics,
  });
}

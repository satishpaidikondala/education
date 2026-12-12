import { getDemoSessionFromCookies } from '@/lib/auth/demo-server';
import { evaluateInfosysEssay } from '@/lib/aptitude/company-blueprints';
import { gradeFubResponse } from '@/lib/aptitude/fub-parser';
import type { PerformanceQuadrant } from '@/lib/aptitude/quadrant-classifier';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';
import { INTERVIEW_PUZZLES } from '@/modules/aptitude/data/puzzles';
import { APTITUDE_QUESTION_MAP, APTITUDE_QUESTIONS } from '@/modules/aptitude/data/questions';
import { APTITUDE_WEEKS } from '@/modules/aptitude/data/weeks';
import { loadLocalAptitudeDb } from '@/modules/aptitude/store';
import {
  getSupabaseAptitudeAttempts,
  getSupabaseAptitudeMocks,
  getSupabaseAptitudeProgress,
} from '@/modules/aptitude/supabaseStore';
import type {
  AptitudeQuestion,
  AptitudeWeek,
  InterviewPuzzle,
  UserAptitudeAttempt,
  UserAptitudeMock,
  UserAptitudeProgress,
} from '@/modules/aptitude/types';

export interface Track02SummaryStats {
  totalQuestions: number;
  attemptedCount: number;
  fastAccurateCount: number;
  slowAccurateCount: number;
  sillyMistakeCount: number;
  conceptGapCount: number;
  accuracyPct: number;
  avgTimeSec: number;
  dueRevisionsCount: number;
  mocksCompletedCount: number;
  simulatorUnlocked: boolean;
  weakestTopic: { topic: string; accuracyPct: number; avgTimeSec: number } | null;
}

export interface AptitudeWorkspaceBundle {
  weeks: AptitudeWeek[];
  questions: AptitudeQuestion[];
  puzzles: InterviewPuzzle[];
  progress: Record<string, UserAptitudeProgress>;
  attempts: UserAptitudeAttempt[];
  mocks: UserAptitudeMock[];
  summary: Track02SummaryStats;
}

export function gradeSingleAptitudeAnswer(
  question: AptitudeQuestion,
  userResponse: string
): { isCorrect: boolean; essayFeedback?: string } {
  const trimmed = userResponse.trim();
  if (!trimmed) {
    return { isCorrect: false };
  }

  if (question.question_format === 'essay') {
    const essay = evaluateInfosysEssay(trimmed);
    return { isCorrect: essay.passed, essayFeedback: essay.feedback };
  }

  if (question.question_format === 'fub' || !question.options) {
    const res = gradeFubResponse(trimmed, question.correct_answer, question.numeric_tolerance);
    return { isCorrect: res.isCorrect };
  }

  return { isCorrect: trimmed === question.correct_answer };
}

export function computeTrack02Summary(
  questions: AptitudeQuestion[],
  progress: Record<string, UserAptitudeProgress>,
  mocks: UserAptitudeMock[]
): Track02SummaryStats {
  const nowMs = Date.now();
  const progressList = Object.values(progress);
  const attemptedCount = progressList.length;

  let fastAccurateCount = 0;
  let slowAccurateCount = 0;
  let sillyMistakeCount = 0;
  let conceptGapCount = 0;
  let dueRevisionsCount = 0;
  let totalLastTime = 0;
  let timedCount = 0;

  const byQuadrant = (q: PerformanceQuadrant) => {
    if (q === 'fast_accurate') fastAccurateCount++;
    else if (q === 'slow_accurate') slowAccurateCount++;
    else if (q === 'silly_mistake') sillyMistakeCount++;
    else conceptGapCount++;
  };

  for (const p of progressList) {
    byQuadrant(p.latest_quadrant);
    if (p.next_revision_due && new Date(p.next_revision_due).getTime() <= nowMs) {
      dueRevisionsCount++;
    }
    if (typeof p.last_time_sec === 'number' && p.last_time_sec > 0) {
      totalLastTime += p.last_time_sec;
      timedCount++;
    }
  }

  const accurateLatest = fastAccurateCount + slowAccurateCount;
  const accuracyPct =
    attemptedCount > 0 ? Math.round((accurateLatest / attemptedCount) * 100) : 0;
  const avgTimeSec = timedCount > 0 ? Math.round(totalLastTime / timedCount) : 0;

  // Topic-level pace + accuracy diagnostic
  const topicBuckets = new Map<string, { ok: number; total: number; timeSum: number }>();
  for (const p of progressList) {
    const q = APTITUDE_QUESTION_MAP.get(p.question_id);
    if (!q) continue;
    const prev = topicBuckets.get(q.topic) ?? { ok: 0, total: 0, timeSum: 0 };
    prev.total += 1;
    if (p.latest_quadrant === 'fast_accurate' || p.latest_quadrant === 'slow_accurate') {
      prev.ok += 1;
    }
    prev.timeSum += p.last_time_sec ?? q.target_time_sec;
    topicBuckets.set(q.topic, prev);
  }

  let weakestTopic: Track02SummaryStats['weakestTopic'] = null;
  for (const [topic, stats] of topicBuckets.entries()) {
    const pct = Math.round((stats.ok / stats.total) * 100);
    const avg = Math.round(stats.timeSum / stats.total);
    if (!weakestTopic || pct < weakestTopic.accuracyPct || (pct === weakestTopic.accuracyPct && avg > weakestTopic.avgTimeSec)) {
      weakestTopic = { topic, accuracyPct: pct, avgTimeSec: avg };
    }
  }

  const week6PlusStarted = progressList.some((p) => {
    const q = APTITUDE_QUESTION_MAP.get(p.question_id);
    return q ? q.week_number >= 6 : false;
  });

  return {
    totalQuestions: questions.length,
    attemptedCount,
    fastAccurateCount,
    slowAccurateCount,
    sillyMistakeCount,
    conceptGapCount,
    accuracyPct,
    avgTimeSec,
    dueRevisionsCount,
    mocksCompletedCount: mocks.filter((m) => m.status === 'completed').length,
    simulatorUnlocked: week6PlusStarted || attemptedCount >= 10,
    weakestTopic,
  };
}

export async function getAptitudeWorkspaceData(): Promise<AptitudeWorkspaceBundle | null> {
  if (!getSupabaseEnv().isConfigured) {
    const demo = await getDemoSessionFromCookies();
    if (!demo) return null;
    const db = loadLocalAptitudeDb();
    return {
      weeks: APTITUDE_WEEKS,
      questions: APTITUDE_QUESTIONS,
      puzzles: INTERVIEW_PUZZLES,
      progress: db.progress,
      attempts: db.attempts,
      mocks: Object.values(db.mocks).sort(
        (a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime()
      ),
      summary: computeTrack02Summary(
        APTITUDE_QUESTIONS,
        db.progress,
        Object.values(db.mocks)
      ),
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [progress, attempts, mocks] = await Promise.all([
    getSupabaseAptitudeProgress(supabase, user.id),
    getSupabaseAptitudeAttempts(supabase, user.id),
    getSupabaseAptitudeMocks(supabase, user.id),
  ]);

  return {
    weeks: APTITUDE_WEEKS,
    questions: APTITUDE_QUESTIONS,
    puzzles: INTERVIEW_PUZZLES,
    progress,
    attempts,
    mocks,
    summary: computeTrack02Summary(APTITUDE_QUESTIONS, progress, mocks),
  };
}

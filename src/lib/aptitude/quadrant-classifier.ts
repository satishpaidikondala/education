export type PerformanceQuadrant =
  | 'fast_accurate'
  | 'slow_accurate'
  | 'silly_mistake'
  | 'concept_gap';

export const APTITUDE_SR_INTERVALS_DAYS = [3, 7, 14] as const;
export const SILLY_MISTAKE_TIME_THRESHOLD_SEC = 25;

export interface AptitudeEvaluationInput {
  isCorrect: boolean;
  timeTakenSec: number;
  targetTimeSec: number;
  prevStage?: number;
  now?: Date;
}

export interface AptitudeEvaluationResult {
  quadrant: PerformanceQuadrant;
  revisionStage: number;
  nextRevisionDue: string | null;
  dashboardAction: string;
}

/**
 * Classifies an aptitude attempt into one of 4 speed+accuracy quadrants and computes
 * its next 1d / 3d / 7d / 14d spaced-repetition review timestamp.
 */
export function evaluateAptitudeAttempt(
  input: AptitudeEvaluationInput
): AptitudeEvaluationResult {
  const now = input.now ?? new Date();
  const prevStage = Math.max(0, Math.min(3, input.prevStage ?? 0));
  const timeTakenSec = Math.max(0, Math.round(input.timeTakenSec));
  const targetTimeSec = Math.max(15, Math.round(input.targetTimeSec));

  if (input.isCorrect && timeTakenSec <= targetTimeSec) {
    return {
      quadrant: 'fast_accurate',
      revisionStage: 0,
      nextRevisionDue: null,
      dashboardAction: 'Mastered',
    };
  }

  if (input.isCorrect && timeTakenSec > targetTimeSec) {
    const nextStage = Math.min(prevStage + 1, 3);
    const days = APTITUDE_SR_INTERVALS_DAYS[nextStage - 1] ?? 14;
    return {
      quadrant: 'slow_accurate',
      revisionStage: nextStage,
      nextRevisionDue: new Date(now.getTime() + days * 24 * 60 * 60 * 1000).toISOString(),
      dashboardAction: 'Shortcut Drill',
    };
  }

  if (!input.isCorrect && timeTakenSec < SILLY_MISTAKE_TIME_THRESHOLD_SEC) {
    return {
      quadrant: 'silly_mistake',
      revisionStage: prevStage,
      nextRevisionDue: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString(),
      dashboardAction: 'Reading Discipline',
    };
  }

  const nextStage = Math.min(prevStage + 1, 3);
  const days = APTITUDE_SR_INTERVALS_DAYS[nextStage - 1] ?? 14;
  return {
    quadrant: 'concept_gap',
    revisionStage: nextStage,
    nextRevisionDue: new Date(now.getTime() + days * 24 * 60 * 60 * 1000).toISOString(),
    dashboardAction: 'Concept & Pattern Review',
  };
}

export interface TwoPassAttemptSample {
  isCorrect: boolean;
  timeTakenSec: number;
  passNumber: 1 | 2;
  quadrant: PerformanceQuadrant;
}

export interface TwoPassSummaryMetrics {
  pass1AvgSec: number;
  pass2RecoveryPct: number;
  timeLostOver90Sec: number;
  quadrantBreakdown: Record<PerformanceQuadrant, number>;
}

/**
 * Computes Pass-1 pace, Pass-2 recovery efficiency, and time lost above 90s for mock scorecards.
 */
export function computeTwoPassMetrics(
  attempts: TwoPassAttemptSample[]
): TwoPassSummaryMetrics {
  const pass1 = attempts.filter((a) => a.passNumber === 1);
  const pass2 = attempts.filter((a) => a.passNumber === 2);

  const pass1AvgSec =
    pass1.length > 0
      ? Math.round(pass1.reduce((sum, a) => sum + a.timeTakenSec, 0) / pass1.length)
      : 0;

  const pass2Correct = pass2.filter((a) => a.isCorrect).length;
  const pass2RecoveryPct =
    pass2.length > 0 ? Math.round((pass2Correct / pass2.length) * 100) : 0;

  const timeLostOver90Sec = attempts.reduce(
    (sum, a) => sum + Math.max(0, a.timeTakenSec - 90),
    0
  );

  const quadrantBreakdown: Record<PerformanceQuadrant, number> = {
    fast_accurate: 0,
    slow_accurate: 0,
    silly_mistake: 0,
    concept_gap: 0,
  };
  for (const a of attempts) {
    quadrantBreakdown[a.quadrant] += 1;
  }

  return {
    pass1AvgSec,
    pass2RecoveryPct,
    timeLostOver90Sec,
    quadrantBreakdown,
  };
}

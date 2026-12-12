export type CoreCsMasteryStatus =
  | 'unsolved'
  | 'passed_with_hint'
  | 'mastered'
  | 'needs_revision';

export const CORE_CS_SR_INTERVALS_DAYS = [3, 7, 14] as const;

export interface CoreCsEvalInput {
  passed: boolean;
  hintsUsed: number;
  prevStatus?: CoreCsMasteryStatus;
  prevStage?: number;
  now?: Date;
}

export interface CoreCsEvalResult {
  status: CoreCsMasteryStatus;
  revisionStage: number;
  nextRevisionDue: string | null;
  actionLabel: string;
}

/**
 * Evaluates Track 04 4-state mastery and schedules 3d -> 7d -> 14d spaced repetition.
 */
export function evaluateCoreCsProgress(input: CoreCsEvalInput): CoreCsEvalResult {
  const now = input.now ?? new Date();
  const prevStage = Math.max(0, Math.min(3, input.prevStage ?? 0));
  const hintsUsed = Math.max(0, Math.round(input.hintsUsed));

  if (input.prevStatus === 'mastered' && input.passed) {
    return {
      status: 'mastered',
      revisionStage: 0,
      nextRevisionDue: null,
      actionLabel: 'Mastered',
    };
  }

  if (input.passed && hintsUsed === 0) {
    return {
      status: 'mastered',
      revisionStage: 0,
      nextRevisionDue: null,
      actionLabel: 'Mastered',
    };
  }

  const nextStage = Math.min(prevStage + 1, 3);
  const days = CORE_CS_SR_INTERVALS_DAYS[nextStage - 1] ?? 14;
  const dueIso = new Date(now.getTime() + days * 24 * 60 * 60 * 1000).toISOString();

  if (input.passed && hintsUsed > 0) {
    return {
      status: 'passed_with_hint',
      revisionStage: nextStage,
      nextRevisionDue: dueIso,
      actionLabel: `Re-solve solo in ${days}d`,
    };
  }

  return {
    status: 'needs_revision',
    revisionStage: nextStage,
    nextRevisionDue: dueIso,
    actionLabel: `Review gap in ${days}d`,
  };
}

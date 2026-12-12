export const COMM_SR_INTERVALS_DAYS = [3, 7] as const;

export interface CommRuleSrInput {
  isCorrect: boolean;
  prevConsecutive?: number;
  prevStage?: number;
  now?: Date;
}

export interface CommRuleSrResult {
  consecutiveCorrect: number;
  revisionStage: number; // 0 = graduated/resolved, 1 = +3d, 2 = +7d
  nextRevisionDue: string | null;
  graduated: boolean;
}

/**
 * Schedules Track 03 grammar/listening rules at +3d and +7d intervals.
 * A flagged rule_tag graduates only after 2 consecutive accurate submissions.
 */
export function computeCommRuleSrTransition(input: CommRuleSrInput): CommRuleSrResult {
  const now = input.now ?? new Date();
  const prevConsecutive = Math.max(0, input.prevConsecutive ?? 0);

  if (!input.isCorrect) {
    const due3d = new Date(now.getTime() + COMM_SR_INTERVALS_DAYS[0] * 24 * 60 * 60 * 1000);
    return {
      consecutiveCorrect: 0,
      revisionStage: 1,
      nextRevisionDue: due3d.toISOString(),
      graduated: false,
    };
  }

  const nextConsecutive = prevConsecutive + 1;
  if (nextConsecutive >= 2) {
    return {
      consecutiveCorrect: nextConsecutive,
      revisionStage: 0,
      nextRevisionDue: null,
      graduated: true,
    };
  }

  const due7d = new Date(now.getTime() + COMM_SR_INTERVALS_DAYS[1] * 24 * 60 * 60 * 1000);
  return {
    consecutiveCorrect: 1,
    revisionStage: 2,
    nextRevisionDue: due7d.toISOString(),
    graduated: false,
  };
}

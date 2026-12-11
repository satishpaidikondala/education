import type { ExecuteCodeResponse, ProblemStatus } from '../../shared/types.js';

export const REVISION_INTERVALS_DAYS = [3, 7, 21] as const;

export interface SpacedRepetitionResult {
  status: ProblemStatus;
  revisionStage: number;
  nextRevisionDue: string | null;
  hintsUsed: number;
}

/**
 * Computes deterministic spaced-repetition transitions when a student passes
 * all test cases:
 * - Already permanently mastered -> remains solved_independently (never downgraded)
 * - Passed with 0 hints -> graduates to solved_independently, clears queue
 * - Passed with hints (> 0) -> cycles 3d (stage 1) -> 7d (stage 2) -> 21d (stage 3)
 */
export function computeSpacedRepetitionTransition(params: {
  prevStatus?: ProblemStatus;
  prevStage?: number;
  prevHintsUsed?: number;
  hintsUsed: number;
  now?: Date;
}): SpacedRepetitionResult {
  const now = params.now ?? new Date();
  const prevStatus = params.prevStatus ?? 'unsolved';

  if (prevStatus === 'solved_independently') {
    return {
      status: 'solved_independently',
      revisionStage: 0,
      nextRevisionDue: null,
      hintsUsed: 0,
    };
  }

  if (params.hintsUsed <= 0) {
    return {
      status: 'solved_independently',
      revisionStage: 0,
      nextRevisionDue: null,
      hintsUsed: 0,
    };
  }

  const nextStage = Math.min((params.prevStage ?? 0) + 1, 3);
  const days = REVISION_INTERVALS_DAYS[nextStage - 1] ?? 21;
  const due = new Date(now.getTime() + days * 24 * 60 * 60 * 1000).toISOString();

  return {
    status: 'solved_with_hint',
    revisionStage: nextStage,
    nextRevisionDue: due,
    hintsUsed: Math.max(params.prevHintsUsed ?? 0, params.hintsUsed),
  };
}

/**
 * Strips raw hidden test case inputs and expected outputs before returning
 * submission diagnostics to the browser.
 */
export function sanitizeSubmitExecutionResult(
  execRes: ExecuteCodeResponse
): ExecuteCodeResponse & { first_failed_case_index: number } {
  const results = execRes.results.map((r) =>
    r.is_hidden
      ? {
          ...r,
          input_display: 'Hidden Test Case',
          expected_display: 'Hidden',
          actual_display: r.passed ? 'Matched' : 'Did not match hidden output',
          stdout: undefined,
        }
      : r
  );

  const firstFailedIdx = results.findIndex((r) => !r.passed);
  return {
    ...execRes,
    results,
    first_failed_case_index: firstFailedIdx,
  };
}

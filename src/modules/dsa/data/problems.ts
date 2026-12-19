import type { ProblemRecord } from '../../../shared/types';
import { applyProblemEditorial } from './editorials';
import { LEGACY_PROBLEM_ID_ALIASES, resolveCanonicalProblemId } from './legacy-aliases';
import { PROBLEMS_W1_W4 } from './problems_w1_w4';
import { PROBLEMS_W5_W8 } from './problems_w5_w8';
import { PROBLEMS_W9_W12 } from './problems_w9_w12';

export { LEGACY_PROBLEM_ID_ALIASES, resolveCanonicalProblemId };

export const ALL_PROBLEMS: ProblemRecord[] = [
  ...PROBLEMS_W1_W4,
  ...PROBLEMS_W5_W8,
  ...PROBLEMS_W9_W12,
].map(applyProblemEditorial);

export const PROBLEM_MAP = new Map<string, ProblemRecord>(
  ALL_PROBLEMS.map((p) => [p.problem_id, p])
);

export function getProblemById(problemId: string): ProblemRecord | undefined {
  return PROBLEM_MAP.get(problemId) ?? PROBLEM_MAP.get(resolveCanonicalProblemId(problemId));
}

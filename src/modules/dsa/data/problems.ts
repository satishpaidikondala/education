import type { ProblemRecord } from '../../../shared/types.js';
import { PROBLEMS_W1_W4 } from './problems_w1_w4.js';
import { PROBLEMS_W5_W8 } from './problems_w5_w8.js';
import { PROBLEMS_W9_W12 } from './problems_w9_w12.js';

export const ALL_PROBLEMS: ProblemRecord[] = [
  ...PROBLEMS_W1_W4,
  ...PROBLEMS_W5_W8,
  ...PROBLEMS_W9_W12,
];

export const PROBLEM_MAP = new Map<string, ProblemRecord>(
  ALL_PROBLEMS.map((p) => [p.problem_id, p])
);

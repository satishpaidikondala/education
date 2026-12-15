import type { ProblemRecord } from '@shared/types';

/**
 * Exact LeetCode problem slugs for titles that include descriptors, Roman/number variants,
 * or classic DSA aliases whose slug differs from naive title slugification.
 */
const LEETCODE_SLUG_BY_PROBLEM_ID: Record<string, string> = {
  'dsa-w1-09': 'find-greatest-common-divisor-of-array',
  'dsa-w1-12': 'powx-n',
  'dsa-w2-03': 'two-sum-ii-input-array-is-sorted',
  'dsa-w2-10': 'rotate-array',
  'dsa-w4-02': 'find-first-and-last-position-of-element-in-sorted-array',
  'dsa-w4-09': 'sqrtx',
  'dsa-w4-11': 'magnetic-force-between-two-balls',
  'dsa-w4-15': 'minimum-number-of-days-to-make-m-bouquets',
  'dsa-w4-20': 'split-array-largest-sum',
  'dsa-w5-02': 'linked-list-cycle',
  'dsa-w6-12': 'unique-paths-iii',
  'dsa-w7-12': 'construct-binary-tree-from-preorder-and-inorder-traversal',
  'dsa-w7-19': 'lowest-common-ancestor-of-a-binary-search-tree',
  'dsa-w7-20': 'flatten-binary-tree-to-linked-list',
  'dsa-w8-08': 'divide-intervals-into-minimum-number-of-groups',
  'dsa-w8-20': 'maximum-profit-in-job-scheduling',
  'dsa-w10-08': 'find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance',
  'dsa-w10-13': 'critical-connections-in-a-network',
  'dsa-w11-05': 'ones-and-zeroes',
  'dsa-w12-01': 'implement-trie-prefix-tree',
  'dsa-w12-03': 'design-add-and-search-words-data-structure',
  'dsa-w12-14': 'design-search-autocomplete-system',
};

const LEETCODE_SEARCH_BY_PROBLEM_ID: Record<string, string> = {
  'dsa-w10-10': 'https://leetcode.com/problemset/?search=Shortest+Path+in+Binary+Matrix',
};

function stripParenthetical(title: string): string {
  return title.replace(/\s*\([^)]*\)/g, '').trim();
}

export function getLeetCodeSlug(problem: Pick<ProblemRecord, 'problem_id' | 'title'>): string {
  const override = LEETCODE_SLUG_BY_PROBLEM_ID[problem.problem_id];
  if (override) {
    return override;
  }

  return stripParenthetical(problem.title)
    .toLowerCase()
    .replace(/\?/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getLeetCodeUrl(problem: Pick<ProblemRecord, 'problem_id' | 'title'>): string {
  const searchOverride = LEETCODE_SEARCH_BY_PROBLEM_ID[problem.problem_id];
  if (searchOverride) {
    return searchOverride;
  }

  const slug = getLeetCodeSlug(problem);
  return `https://leetcode.com/problems/${slug}/`;
}

import type { ProblemRecord } from '@shared/types';

/**
 * Exact LeetCode problem slugs for titles that include descriptors, Roman/number variants,
 * or classic DSA aliases whose slug differs from naive title slugification.
 */
const LEETCODE_SLUG_BY_PROBLEM_ID: Record<string, string> = {
  'dsa-fnd-09': 'find-greatest-common-divisor-of-array',
  'dsa-fnd-12': 'powx-n',
  'dsa-arr-03': 'two-sum-ii-input-array-is-sorted',
  'dsa-arr-10': 'rotate-array',
  'dsa-bs-02': 'find-first-and-last-position-of-element-in-sorted-array',
  'dsa-bs-09': 'sqrtx',
  'dsa-bs-11': 'magnetic-force-between-two-balls',
  'dsa-bs-15': 'minimum-number-of-days-to-make-m-bouquets',
  'dsa-bs-20': 'split-array-largest-sum',
  'dsa-llq-02': 'linked-list-cycle',
  'dsa-rec-12': 'unique-paths-iii',
  'dsa-tree-12': 'construct-binary-tree-from-preorder-and-inorder-traversal',
  'dsa-tree-19': 'lowest-common-ancestor-of-a-binary-search-tree',
  'dsa-tree-20': 'flatten-binary-tree-to-linked-list',
  'dsa-heap-08': 'divide-intervals-into-minimum-number-of-groups',
  'dsa-heap-20': 'maximum-profit-in-job-scheduling',
  'dsa-dsu-08': 'find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance',
  'dsa-dsu-13': 'critical-connections-in-a-network',
  'dsa-dp-05': 'ones-and-zeroes',
  'dsa-adv-01': 'implement-trie-prefix-tree',
  'dsa-adv-03': 'design-add-and-search-words-data-structure',
  'dsa-adv-14': 'design-search-autocomplete-system',
};

const LEETCODE_SEARCH_BY_PROBLEM_ID: Record<string, string> = {
  'dsa-dsu-10': 'https://leetcode.com/problemset/?search=Shortest+Path+in+Binary+Matrix',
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

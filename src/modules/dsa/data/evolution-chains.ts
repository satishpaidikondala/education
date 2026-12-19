export interface EvolutionStep {
  problemId: string;
  label: string;
  invariantShift: string;
}

export interface PatternEvolutionChain {
  chainId: string;
  familyTitle: string;
  steps: EvolutionStep[];
}

export const PATTERN_EVOLUTION_CHAINS: PatternEvolutionChain[] = [
  {
    chainId: 'chain-pair-sum',
    familyTitle: 'Pair Sum -> K-Sum -> Prefix Sum Family',
    steps: [
      {
        problemId: 'dsa-fnd-01',
        label: 'Two Sum',
        invariantShift: 'Unsorted array -> HashMap value-to-index lookup in O(N) time.',
      },
      {
        problemId: 'dsa-arr-03',
        label: 'Two Sum II',
        invariantShift: 'Array sorted -> Drop HashMap to O(1) space using converging L/R pointers.',
      },
      {
        problemId: 'dsa-arr-04',
        label: '3Sum',
        invariantShift: 'Fix anchor nums[i] + sorted Two Sum II on suffix + skip duplicate values.',
      },
      {
        problemId: 'dsa-arr-06',
        label: 'Subarray Sum = K',
        invariantShift: 'Arbitrary negatives break pointers -> Count prefixSum - K via HashMap.',
      },
    ],
  },
  {
    chainId: 'chain-bitwise-xor',
    familyTitle: 'Bitwise Parity & XOR Cancellation Family',
    steps: [
      {
        problemId: 'dsa-fnd-02',
        label: 'Single Number',
        invariantShift: 'Pairs appear 2x -> Direct x ^ x = 0 self-cancellation in O(1) space.',
      },
      {
        problemId: 'dsa-fnd-05',
        label: 'Missing Number',
        invariantShift: 'XOR expected range [0..n] with nums[] so matching indices cancel out.',
      },
      {
        problemId: 'dsa-fnd-18',
        label: 'Single Number II',
        invariantShift: 'Pairs become triples (3x) -> Accumulate per-bit modulo 3 state (ones, twos).',
      },
      {
        problemId: 'dsa-adv-04',
        label: 'Max XOR of Two Numbers',
        invariantShift: 'Multiple candidates -> Insert bits MSB-to-LSB into Trie and pick opposite bit.',
      },
    ],
  },
  {
    chainId: 'chain-sliding-window',
    familyTitle: 'Sliding Window Invariant Family',
    steps: [
      {
        problemId: 'dsa-str-02',
        label: 'Max Average Subarray I',
        invariantShift: 'Fixed window K -> Slide sum by +in -out in strict O(1) per step.',
      },
      {
        problemId: 'dsa-str-01',
        label: 'Longest Substring Without Repeat',
        invariantShift: 'Variable window -> Expand R, shrink L while char count > 1.',
      },
      {
        problemId: 'dsa-str-03',
        label: 'Character Replacement',
        invariantShift: 'Budget K mismatches -> Window valid when (len - maxFreq <= k).',
      },
      {
        problemId: 'dsa-str-11',
        label: 'Minimum Window Substring',
        invariantShift: 'Minimize instead of maximize -> Shrink L greedily while formed == required.',
      },
    ],
  },
  {
    chainId: 'chain-binary-search',
    familyTitle: 'Monotonic Half-Space & Search on Answer',
    steps: [
      {
        problemId: 'dsa-bs-01',
        label: 'Binary Search',
        invariantShift: 'Sorted target lookup -> Standard mid split discarding half each step.',
      },
      {
        problemId: 'dsa-bs-03',
        label: 'Search in Rotated Array',
        invariantShift: 'Rotated array -> Identify which half [lo..mid] or [mid..hi] stays sorted.',
      },
      {
        problemId: 'dsa-bs-05',
        label: 'Koko Eating Bananas',
        invariantShift: 'Search answer space [1..maxPile] via monotonic feasible(speed) check.',
      },
      {
        problemId: 'dsa-bs-13',
        label: 'Split Array Largest Sum',
        invariantShift: 'Minimax partition -> Binary search max subarray cap against greedy chunk count.',
      },
    ],
  },
  {
    chainId: 'chain-monotonic-stack',
    familyTitle: 'Monotonic Stack & Histogram Family',
    steps: [
      {
        problemId: 'dsa-llq-05',
        label: 'Valid Parentheses',
        invariantShift: 'Basic LIFO stack matching closest unclosed opening delimiter.',
      },
      {
        problemId: 'dsa-llq-07',
        label: 'Daily Temperatures',
        invariantShift: 'Monotonic decreasing stack storing indices until warmer day arrives.',
      },
      {
        problemId: 'dsa-llq-12',
        label: 'Largest Rectangle in Histogram',
        invariantShift: 'Store increasing bar heights; pop resolves width [leftSmaller..rightSmaller].',
      },
      {
        problemId: 'dsa-arr-11',
        label: 'Trapping Rain Water',
        invariantShift: 'Envelope bottleneck min(maxL, maxR) solved in O(1) space via two pointers.',
      },
    ],
  },
  {
    chainId: 'chain-backtracking',
    familyTitle: 'Choose-Explore-Unchoose Backtracking Family',
    steps: [
      {
        problemId: 'dsa-rec-01',
        label: 'Subsets',
        invariantShift: 'Record every node in decision tree; move start index i + 1 per branch.',
      },
      {
        problemId: 'dsa-rec-02',
        label: 'Subsets II',
        invariantShift: 'Sort duplicates first; prune same-depth siblings (i > start && a[i] == a[i-1]).',
      },
      {
        problemId: 'dsa-rec-04',
        label: 'Combination Sum',
        invariantShift: 'Reuse allowed -> Pass i (not i + 1) while remaining target >= 0.',
      },
      {
        problemId: 'dsa-rec-10',
        label: 'N-Queens',
        invariantShift: 'Place 1 queen per row; prune cols, main-diags (r-c), anti-diags (r+c) in O(1).',
      },
    ],
  },
  {
    chainId: 'chain-trees',
    familyTitle: 'Single-Node Subtree Contract Family',
    steps: [
      {
        problemId: 'dsa-tree-01',
        label: 'Max Depth of Binary Tree',
        invariantShift: 'Base post-order contract: return 1 + max(left, right).',
      },
      {
        problemId: 'dsa-tree-02',
        label: 'Diameter of Binary Tree',
        invariantShift: 'Update global max (L + R) at node, return single deeper branch max(L, R) + 1.',
      },
      {
        problemId: 'dsa-tree-11',
        label: 'Binary Tree Max Path Sum',
        invariantShift: 'Clamp negative branches with max(0, gain) before splitting L + val + R.',
      },
    ],
  },
  {
    chainId: 'chain-intervals',
    familyTitle: 'Interval Sorting & Sweep Line Family',
    steps: [
      {
        problemId: 'dsa-adv-17',
        label: 'Meeting Rooms',
        invariantShift: 'Sort by start time and verify intervals[i][0] >= intervals[i-1][1].',
      },
      {
        problemId: 'dsa-heap-03',
        label: 'Merge Intervals',
        invariantShift: 'Sort by start time; extend last.end = max(last.end, next.end) on overlap.',
      },
      {
        problemId: 'dsa-heap-04',
        label: 'Non-overlapping Intervals',
        invariantShift: 'Maximize kept intervals -> Flip sort key to END time (earliest finish greedy).',
      },
      {
        problemId: 'dsa-adv-08',
        label: 'Meeting Rooms II',
        invariantShift: 'Track concurrent rooms via Min-Heap of end times or sorted sweep events.',
      },
    ],
  },
  {
    chainId: 'chain-graphs',
    familyTitle: 'Graph Modeling -> Shortest Path -> Connectivity',
    steps: [
      {
        problemId: 'dsa-grp-01',
        label: 'Number of Islands',
        invariantShift: 'Flood-fill connected grid components once per unvisited land cell.',
      },
      {
        problemId: 'dsa-grp-02',
        label: 'Rotting Oranges',
        invariantShift: 'Multi-source BFS seeding ALL t=0 sources together to get minimum minutes.',
      },
      {
        problemId: 'dsa-grp-04',
        label: 'Course Schedule',
        invariantShift: "Directed cycle / prerequisite order via Kahn's Indegree BFS.",
      },
      {
        problemId: 'dsa-dsu-01',
        label: 'Network Delay Time',
        invariantShift: 'Non-negative weighted edges -> Upgrade unweighted BFS queue to Dijkstra Min-Heap.',
      },
    ],
  },
  {
    chainId: 'chain-dp',
    familyTitle: 'State DP -> Knapsack -> Interval DP Family',
    steps: [
      {
        problemId: 'dsa-dp-01',
        label: 'Climbing Stairs',
        invariantShift: '1D recurrence dp[i] = dp[i-1] + dp[i-2] with O(1) two-variable compression.',
      },
      {
        problemId: 'dsa-dp-02',
        label: 'House Robber',
        invariantShift: 'Add binary choice per step: max(skip = dp[i-1], rob = nums[i] + dp[i-2]).',
      },
      {
        problemId: 'dsa-dp-04',
        label: 'Partition Equal Subset Sum',
        invariantShift: '0/1 Knapsack target sum/2 -> Iterate capacity backwards so each item used <= 1x.',
      },
      {
        problemId: 'dsa-dp-15',
        label: 'Burst Balloons',
        invariantShift: 'Interval DP dp[l][r]: pick which balloon k bursts LAST so subproblems decouple.',
      },
    ],
  },
];

export function getEvolutionChainForProblem(problemId: string): PatternEvolutionChain | null {
  return (
    PATTERN_EVOLUTION_CHAINS.find((chain) =>
      chain.steps.some((step) => step.problemId === problemId)
    ) ?? null
  );
}

import type { CheatSheet, CheatSheetId } from '../../../shared/types';

export const CHEAT_SHEETS: Record<CheatSheetId, CheatSheet> = {
  foundations: {
    id: 'foundations',
    week_number: 1,
    title: 'Foundations & Complexity Cheat Sheet',
    subtitle: 'Complexity Table, Constraint-to-Algorithm Lookup & C++/Java/Python Syntax Guide',
    sections: [
      {
        heading: '1. Constraint-to-Algorithm Lookup (10^8 Ops Rule)',
        markdownOrTable: `| Input Size (N) | Max Allowed Complexity | Typical Algorithmic Patterns |
| --- | --- | --- |
| N <= 10–12 | O(N!) or O(2^N) | Permutations, N-Queens, Travelling Salesman |
| N <= 20–25 | O(2^N) or O(N * 2^N) | Subsets, Backtracking, Bitmask DP |
| N <= 100–400 | O(N^3) | Floyd-Warshall, Matrix Chain DP |
| N <= 2,000–5,000 | O(N^2) | 2D DP, Nested Pairs, Grid Search |
| N <= 10^5 – 10^6 | O(N log N) or O(N) | Sorting, Binary Search, Heap, Sliding Window, Two Pointers, DSU, Dijkstra |
| N <= 10^9+ | O(log N) or O(1) | Binary Search on Answer, Math, Bit Manipulation, Matrix Exponentiation |`,
      },
      {
        heading: '2. Common Time & Space Complexities',
        markdownOrTable: `- **HashMap / HashSet Lookup:** O(1) average, O(N) worst-case (prefer array[128] or array[26] for ASCII strings).
- **Sorting (std::sort / Arrays.sort / sorted):** O(N log N) time; O(log N) to O(N) auxiliary stack/merge space.
- **Recursion Stack Depth:** Always counts toward Space Complexity! DFS on a skewed tree of N nodes uses O(N) stack space.`,
      },
      {
        heading: '3. Standard Library Quick Syntax (C++ / Java / Python)',
        markdownOrTable: `Keep these 6 containers memorized for timed coding rounds:`,
        codeSnippet: {
          language: 'cpp',
          code: `// C++ STL Essentials
vector<int> a(n, 0);
unordered_map<int, int> freq;          // O(1) avg lookup
priority_queue<int, vector<int>, greater<int>> minHeap;
sort(a.begin(), a.end());

// Java Collections Essentials
Map<Integer, Integer> freq = new HashMap<>();
PriorityQueue<Integer> minHeap = new PriorityQueue<>();
Arrays.sort(arr);

# Python Essentials
from collections import Counter, defaultdict, deque
import heapq
freq = Counter(nums)
q = deque([start])`,
        },
      },
    ],
  },
  'core-patterns': {
    id: 'core-patterns',
    week_number: 6,
    title: 'Core Patterns & Templates Cheat Sheet',
    subtitle: 'Battle-Tested Templates: Binary Search, Sliding Window, Monotonic Stack & Backtracking',
    sections: [
      {
        heading: '1. Variable Sliding Window Template (O(N))',
        markdownOrTable: `Expand \`right\` every step; shrink \`left\` while the window violates the invariant.`,
        codeSnippet: {
          language: 'python',
          code: `def sliding_window(nums):
    left = 0
    best = 0
    window_state = {}
    for right, val in enumerate(nums):
        window_state[val] = window_state.get(val, 0) + 1
        while not is_valid(window_state):
            out = nums[left]
            window_state[out] -= 1
            if window_state[out] == 0:
                del window_state[out]
            left += 1
        best = max(best, right - left + 1)
    return best`,
        },
      },
      {
        heading: '2. Binary Search on Answer Template',
        markdownOrTable: `Use when the predicate \`feasible(mid)\` transitions monotonically from \`False -> True\` (find first True).`,
        codeSnippet: {
          language: 'python',
          code: `def min_feasible_answer(low, high):
    ans = high
    while low <= high:
        mid = low + (high - low) // 2
        if feasible(mid):
            ans = mid
            high = mid - 1
        else:
            low = mid + 1
    return ans`,
        },
      },
      {
        heading: '3. Monotonic Decreasing Stack (Next Greater Element)',
        markdownOrTable: `Pop smaller elements when a larger element arrives; each index is pushed and popped at most once.`,
        codeSnippet: {
          language: 'python',
          code: `def next_greater(nums):
    res = [-1] * len(nums)
    st = []  # stores indices
    for i, x in enumerate(nums):
        while st and nums[st[-1]] < x:
            res[st.pop()] = x
        st.append(i)
    return res`,
        },
      },
      {
        heading: '4. Backtracking (Choose → Explore → Unchoose)',
        markdownOrTable: `Sort input first when deduplicating repeated candidates via \`if i > start and nums[i] == nums[i - 1]: continue\`.`,
        codeSnippet: {
          language: 'python',
          code: `def backtrack(start, path, res, nums):
    res.append(path[:])
    for i in range(start, len(nums)):
        if i > start and nums[i] == nums[i - 1]:
            continue
        path.append(nums[i])
        backtrack(i + 1, path, res, nums)
        path.pop()`,
        },
      },
    ],
  },
  'advanced-dp-graphs': {
    id: 'advanced-dp-graphs',
    week_number: 12,
    title: 'Trees, Graphs & DP Decision Sheet',
    subtitle: 'Graph Algorithm Decision Matrix & 10 Classic DP State Transitions',
    sections: [
      {
        heading: '1. Graph Algorithm Decision Matrix (BFS vs Dijkstra vs DSU)',
        markdownOrTable: `| Problem Clue | Algorithm | Time Complexity |
| --- | --- | --- |
| Shortest path, unweighted graph / grid | **BFS** | O(V + E) |
| Shortest path, 0/1 edge weights | **0-1 BFS (Deque)** | O(V + E) |
| Shortest path, non-negative weights | **Dijkstra (Min-Heap)** | O((V + E) log V) |
| Shortest path, negative edges / cycle check | **Bellman-Ford** | O(V * E) |
| Dependency ordering in DAG | **Kahn's Topo Sort (BFS)** | O(V + E) |
| Dynamic connectivity / redundant edges / MST | **Disjoint Set Union (DSU)** | O(E * α(V)) ≈ O(E) |`,
      },
      {
        heading: '2. 10 Classic DP State Transitions',
        markdownOrTable: `1. **Climbing Stairs / Fibonacci:** \`dp[i] = dp[i-1] + dp[i-2]\`
2. **House Robber:** \`dp[i] = max(dp[i-1], nums[i] + dp[i-2])\`
3. **0/1 Knapsack:** \`dp[w] = max(dp[w], val + dp[w - wt])\` *(iterate w backwards)*
4. **Unbounded Knapsack / Coin Change:** \`dp[a] = min(dp[a], 1 + dp[a - coin])\` *(iterate a forwards)*
5. **Longest Increasing Subsequence (LIS):** \`dp[i] = 1 + max(dp[j] for j < i if a[j] < a[i])\` *(or O(N log N) patience sorting)*
6. **Grid Unique Paths:** \`dp[r][c] = dp[r-1][c] + dp[r][c-1]\`
7. **Longest Common Subsequence (LCS):** \`if s[i]==t[j]: 1+dp[i-1][j-1] else max(dp[i-1][j], dp[i][j-1])\`
8. **Edit Distance:** \`1 + min(insert, delete, replace)\`
9. **Best Time to Buy/Sell Stock (State Machine):** track \`hold\` and \`sold/cooldown\` states
10. **Partition / Interval DP (Burst Balloons / MCM):** \`dp[l][r] = max/min over split k in [l..r]\``,
      },
    ],
  },
};

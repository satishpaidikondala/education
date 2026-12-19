export interface DsaConceptLesson {
  id: string;
  topicNumber: number;
  type: 'Foundation Primer' | 'Invariant & Edge Cases';
  duration: string;
  title: string;
  summary: string;
  invariants: string[];
  edgeCaseTraps: string[];
  bridgeProblemIds: string[];
  codePattern: string;
}

export const DSA_CONCEPT_LESSONS: DsaConceptLesson[] = [
  // Topic 1: Complexity & Foundations
  {
    id: 'topic-1-complexity-ops',
    topicNumber: 1,
    type: 'Foundation Primer',
    duration: '12 min',
    title: 'Reading Constraints Before Writing Code (10^8 Ops Rule)',
    summary:
      'Every problem gives you an input bound N in its constraints. Estimating operations before coding prevents building an O(N^2) solution when N = 10^5 requires O(N) or O(N log N).',
    invariants: [
      'N <= 20 allows exponential O(2^N) backtracking; N <= 5,000 allows O(N^2); N <= 10^5 requires O(N log N) or O(N).',
      'Trade O(N) space (HashMap / HashSet) to turn repeated linear scans into O(1) lookups.',
      'Recursion stack frames count toward Space Complexity (max recursion depth <= N).',
    ],
    edgeCaseTraps: [
      'Integer sum formulas like n*(n+1)/2 overflow 32-bit ints when n > 10^5 — prefer XOR or 64-bit types.',
      'Duplicate elements break naive value-to-index maps unless you check complement before inserting.',
    ],
    bridgeProblemIds: ['dsa-fnd-01', 'dsa-fnd-03'],
    codePattern: `seen = {}\nfor i, x in enumerate(nums):\n    if target - x in seen:\n        return [seen[target - x], i]\n    seen[x] = i`,
  },
  {
    id: 'topic-1-bitwise-invariants',
    topicNumber: 1,
    type: 'Invariant & Edge Cases',
    duration: '10 min',
    title: 'XOR Self-Cancellation & Brian Kernighan Bit Tricks',
    summary:
      'Bit manipulation replaces O(N) frequency maps with O(1) space when parity or power-of-two properties hold.',
    invariants: [
      'a ^ a = 0, a ^ 0 = a, and XOR is both commutative and associative.',
      'n & (n - 1) clears the rightmost set 1-bit in O(number of set bits).',
    ],
    edgeCaseTraps: [
      'Signed negative integers in Python have infinite leading 1-bits — mask with & 0xFFFFFFFF for 32-bit ops.',
    ],
    bridgeProblemIds: ['dsa-fnd-02', 'dsa-fnd-05'],
    codePattern: `acc = 0\nfor x in nums:\n    acc ^= x\nreturn acc`,
  },
  {
    id: 'topic-1-sorting-elementary',
    topicNumber: 1,
    type: 'Foundation Primer',
    duration: '15 min',
    title: 'Elementary Sorting: Selection, Bubble & Insertion Sort',
    summary:
      'Understanding sorting prefixes is the gateway to greedy and two-pointer algorithms. Selection Sort grows a fixed minimum prefix, Bubble Sort pushes the largest element to the end each pass, and Insertion Sort shifts elements into a growing sorted hand.',
    invariants: [
      'Selection Sort: index `boundary` separates sorted prefix [0..boundary-1] from unsorted suffix [boundary..n-1]; find `minIndex` in [boundary+1..n-1] and swap if `minIndex != boundary`.',
      'Bubble Sort: track `swapped` flag each pass; exit early in O(N) when an already-sorted array makes zero swaps.',
      'Insertion Sort: pick `key = arr[i]` and shift strictly larger sorted elements right until the invariant gap opens -> O(N) on nearly sorted inputs.',
    ],
    edgeCaseTraps: [
      'Selection Sort is NOT stable: swapping `[4a, 2, 4b, 1]` moves `4a` behind `4b`. Bubble and Insertion Sort remain stable if using strict `>` instead of `>=`.',
      'Worst-case comparison count for Selection Sort is (n-1) + (n-2) + ... + 1 = n(n-1)/2 = O(N^2) even on already sorted inputs.',
    ],
    bridgeProblemIds: ['dsa-arr-02', 'dsa-arr-17'],
    codePattern: `for boundary in range(len(arr) - 1):\n    min_idx = boundary\n    for cur in range(boundary + 1, len(arr)):\n        if arr[cur] < arr[min_idx]: min_idx = cur\n    if min_idx != boundary:\n        arr[boundary], arr[min_idx] = arr[min_idx], arr[boundary]`,
  },
  {
    id: 'topic-1-sorting-divide-conquer',
    topicNumber: 1,
    type: 'Invariant & Edge Cases',
    duration: '15 min',
    title: 'Divide & Conquer Sorts: Merge Sort & Quick Sort',
    summary:
      'Split an array in half log2(N) times to break the O(N^2) comparison barrier down to O(N log N). Merge Sort uses O(N) auxiliary buffer for guaranteed O(N log N) stability; Quick Sort partitions around a pivot in O(1) extra stack space.',
    invariants: [
      'Merge Sort: recursively sort `[lo..mid]` and `[mid+1..hi]`, then stitch via two pointers using `<=` on left elements to keep equal keys stable.',
      'Quick Sort Partition: move all elements `<= pivot` left and `> pivot` right so the pivot lands in its final sorted index.',
    ],
    edgeCaseTraps: [
      'Picking first/last element as Quick Sort pivot on an already-sorted array degrades runtime to O(N^2) — randomize pivot or use median-of-three.',
      'Base case `if lo >= hi: return` stops 0-element or 1-element slices cleanly without infinite recursion.',
    ],
    bridgeProblemIds: ['dsa-arr-16', 'dsa-arr-18'],
    codePattern: `def merge_sort(arr, lo, hi):\n    if lo >= hi: return\n    mid = lo + (hi - lo) // 2\n    merge_sort(arr, lo, mid); merge_sort(arr, mid + 1, hi)\n    merge(arr, lo, mid, hi)`,
  },

  // Topic 2: Arrays & Two Pointers
  {
    id: 'topic-2-two-pointers',
    topicNumber: 2,
    type: 'Foundation Primer',
    duration: '12 min',
    title: 'Converging vs Same-Direction Two Pointers',
    summary:
      'Two pointers eliminate nested loops whenever monotonicity lets you safely discard an entire row or column of pairs in one comparison.',
    invariants: [
      'Opposite ends (L=0, R=n-1): when sorted array sum < target, only L++ can increase it.',
      'Slow/Fast write pointer (w=0): invariant keeps valid compacted elements inside [0..w-1].',
    ],
    edgeCaseTraps: [
      'Deduplicate 3Sum / 4Sum triplets by skipping equal values both at the outer anchor and after finding a hit.',
      'Forgetting left < right inside inner while loops causes out-of-bounds reads or double-counting.',
    ],
    bridgeProblemIds: ['dsa-arr-03', 'dsa-arr-04'],
    codePattern: `l, r = 0, len(nums) - 1\nwhile l < r:\n    s = nums[l] + nums[r]\n    if s == target: return [l, r]\n    if s < target: l += 1\n    else: r -= 1`,
  },
  {
    id: 'topic-2-prefix-kadane',
    topicNumber: 2,
    type: 'Invariant & Edge Cases',
    duration: '12 min',
    title: 'Prefix Sum + HashMap vs Kadane Maximum Subarray',
    summary:
      'Sliding windows break on negative numbers because growing a window no longer increases the sum monotonically. Prefix Sum + HashMap handles arbitrary negatives in O(N).',
    invariants: [
      'Seed prefix_freq = {0: 1} before iterating so subarrays starting at index 0 are counted.',
      'Kadane tracks best subarray ending EXACTLY at i: cur = max(nums[i], cur + nums[i]).',
    ],
    edgeCaseTraps: [
      'All-negative arrays fail if maxSum is initialized to 0 instead of nums[0].',
    ],
    bridgeProblemIds: ['dsa-arr-06', 'dsa-arr-01'],
    codePattern: `pref, ans, freq = 0, 0, {0: 1}\nfor x in nums:\n    pref += x\n    ans += freq.get(pref - k, 0)\n    freq[pref] = freq.get(pref, 0) + 1`,
  },

  // Topic 3: Sliding Window & Strings
  {
    id: 'topic-3-sliding-window',
    topicNumber: 3,
    type: 'Foundation Primer',
    duration: '15 min',
    title: 'Variable Sliding Window Expand-Then-Shrink Invariant',
    summary:
      'Every element enters the window once (right++) and leaves at most once (left++), guaranteeing O(N) amortized runtime.',
    invariants: [
      'Expand right unconditionally, update window_state, then shrink left while window violates the invariant.',
      'For "longest valid window", record maxLen AFTER the while loop restores validity.',
    ],
    edgeCaseTraps: [
      'Never mutate frequency map count down to 0 and leave the key inside len(window_state) — delete key when count hits 0.',
    ],
    bridgeProblemIds: ['dsa-str-01', 'dsa-str-05'],
    codePattern: `l, best = 0, 0\nfor r, ch in enumerate(s):\n    add(ch)\n    while invalid():\n        remove(s[l]); l += 1\n    best = max(best, r - l + 1)`,
  },
  {
    id: 'topic-3-anagram-counts',
    topicNumber: 3,
    type: 'Invariant & Edge Cases',
    duration: '10 min',
    title: 'Fixed-Size Window & 26-Char Frequency Parity',
    summary:
      'Maintaining a running "matches" counter turns O(26) per-step map comparisons into strict O(1) transitions.',
    invariants: [
      'Keep window length equal to len(p) by evicting s[r - len(p)] once r >= len(p).',
    ],
    edgeCaseTraps: [
      'String shorter than pattern length must return empty/false immediately.',
    ],
    bridgeProblemIds: ['dsa-str-04', 'dsa-str-12'],
    codePattern: `if len(s1) > len(s2): return False\n# compare int[26] arrays on slide`,
  },

  // Topic 4: Binary Search Mastery
  {
    id: 'topic-4-bs-bounds',
    topicNumber: 4,
    type: 'Foundation Primer',
    duration: '15 min',
    title: 'Half-Interval Pruning & Binary Search on Answer',
    summary:
      'Binary search applies to ANY monotonic boolean predicate feasible(mid): False..False..True..True, not just sorted input arrays.',
    invariants: [
      'With inclusive bounds [lo, hi], always move lo = mid + 1 or hi = mid - 1 while saving candidate ans = mid.',
      'In rotated sorted arrays, one of [lo..mid] or [mid..hi] is ALWAYS sorted.',
    ],
    edgeCaseTraps: [
      'Infinite loop when hi = lo + 1 and code sets lo = mid without upper midpoint rounding.',
      'Rotated arrays with duplicates require shrinking lo++, hi-- when nums[lo] == nums[mid] == nums[hi].',
    ],
    bridgeProblemIds: ['dsa-bs-01', 'dsa-bs-13'],
    codePattern: `while lo <= hi:\n    mid = lo + (hi - lo) // 2\n    if feasible(mid): ans = mid; hi = mid - 1\n    else: lo = mid + 1`,
  },
  {
    id: 'topic-4-matrix-peak',
    topicNumber: 4,
    type: 'Invariant & Edge Cases',
    duration: '10 min',
    title: 'Flattening 2D Sorted Matrices & Local Peak Slopes',
    summary:
      'Convert virtual index idx in [0..m*n-1] via row = idx // n, col = idx % n to run exact O(log(m*n)) search.',
    invariants: [
      'When finding a peak, step toward the neighbor that is strictly larger — boundary -infinity guarantees a peak exists.',
    ],
    edgeCaseTraps: [
      'Single-row or single-column matrices: test 1x1 grids explicitly.',
    ],
    bridgeProblemIds: ['dsa-bs-04', 'dsa-bs-14'],
    codePattern: `r, c = mid // cols, mid % cols`,
  },

  // Topic 5: Linked Lists & Stacks/Queues
  {
    id: 'topic-5-linked-list',
    topicNumber: 5,
    type: 'Foundation Primer',
    duration: '12 min',
    title: 'Dummy Head Sentinel, Fast/Slow & Reversal Pointers',
    summary:
      'Dummy nodes eliminate special-case head deletion logic, and slow/fast pointers locate midpoints or cycles in O(1) space.',
    invariants: [
      'Save nxt = cur.next BEFORE rewiring cur.next = prev so you never drop the rest of the list.',
      'Check while fast and fast.next before dereferencing fast.next.next.',
    ],
    edgeCaseTraps: [
      'Empty list (head == None) or single node cycles.',
    ],
    bridgeProblemIds: ['dsa-llq-01', 'dsa-llq-02'],
    codePattern: `prev, cur = None, head\nwhile cur:\n    nxt = cur.next\n    cur.next = prev\n    prev, cur = cur, nxt`,
  },
  {
    id: 'topic-5-monotonic-stack',
    topicNumber: 5,
    type: 'Invariant & Edge Cases',
    duration: '14 min',
    title: 'Monotonic Stack for Next Greater / Histogram Span',
    summary:
      'Store indices (not values) in a stack whose heights stay strictly monotonic; every element is pushed once and popped at most once -> O(N).',
    invariants: [
      'When incoming item breaks monotonicity, pop and resolve answers for popped indices immediately.',
    ],
    edgeCaseTraps: [
      'Leftover items remaining on stack at end of loop default to -1 or array end boundary.',
    ],
    bridgeProblemIds: ['dsa-llq-05', 'dsa-llq-06'],
    codePattern: `st = []\nfor i, x in enumerate(nums):\n    while st and nums[st[-1]] < x:\n        res[st.pop()] = x\n    st.append(i)`,
  },

  // Topic 6: Recursion & Backtracking
  {
    id: 'topic-6-backtracking-tree',
    topicNumber: 6,
    type: 'Foundation Primer',
    duration: '15 min',
    title: 'Choose → Explore → Unchoose & Sibling Deduplication',
    summary:
      'Backtracking explores a decision tree while mutating a single shared path buffer cleanly via push before recursion and pop after return.',
    invariants: [
      'Append a shallow copy path[:] when saving results; mutating path later would corrupt saved arrays.',
      'Pass start index for combinations; pass used[] boolean array for permutations.',
    ],
    edgeCaseTraps: [
      'Duplicate candidates: sort first and skip only same-depth siblings: if i > start and nums[i] == nums[i-1]: continue.',
    ],
    bridgeProblemIds: ['dsa-rec-01', 'dsa-rec-04'],
    codePattern: `def dfs(start, path):\n    res.append(path[:])\n    for i in range(start, len(nums)):\n        if i > start and nums[i] == nums[i-1]: continue\n        path.append(nums[i])\n        dfs(i + 1, path)\n        path.pop()`,
  },
  {
    id: 'topic-6-grid-pruning',
    topicNumber: 6,
    type: 'Invariant & Edge Cases',
    duration: '12 min',
    title: 'In-Place Grid Visited Marking & Constraint Sets',
    summary:
      'Temporarily overwrite visited cells with "#" and restore on backtrack to keep auxiliary space O(L) stack depth.',
    invariants: [
      'Check out-of-bounds and mismatch BEFORE marking or recursing into 4 neighbors.',
    ],
    edgeCaseTraps: [
      'Forgetting to restore board[r][c] when a branch returns False breaks sibling searches.',
    ],
    bridgeProblemIds: ['dsa-rec-02', 'dsa-rec-05'],
    codePattern: `saved = board[r][c]; board[r][c] = '#'\n# recurse 4 dirs\nboard[r][c] = saved`,
  },

  // Topic 7: Binary Trees & BSTs
  {
    id: 'topic-7-tree-recursion',
    topicNumber: 7,
    type: 'Foundation Primer',
    duration: '14 min',
    title: 'Single-Node Subtree Contract (Height, Diameter, Path Sum)',
    summary:
      'Think purely at one node: trust left and right recursive calls to return subtree summaries, update global best if path splits through node, and return single branch upward.',
    invariants: [
      'Distinguish what a function RETURNS to parent (single downward path) vs what it UPDATES globally (arched left+node+right path).',
      'BST inorder traversal visits values in strictly non-decreasing order.',
    ],
    edgeCaseTraps: [
      'Validate BST using minBound < node.val < maxBound passed top-down — checking only immediate children misses deep right-subtree violations.',
    ],
    bridgeProblemIds: ['dsa-tree-01', 'dsa-tree-11'],
    codePattern: `def dfs(node):\n    if not node: return 0\n    L, R = max(0, dfs(node.left)), max(0, dfs(node.right))\n    ans = max(ans, node.val + L + R)\n    return node.val + max(L, R)`,
  },
  {
    id: 'topic-7-bfs-lca',
    topicNumber: 7,
    type: 'Invariant & Edge Cases',
    duration: '10 min',
    title: 'Level-Order Snapshots & Lowest Common Ancestor',
    summary:
      'Freeze levelSize = len(queue) at the start of each BFS wave to separate tree depths cleanly.',
    invariants: [
      'For LCA, return root when root in (p, q); if both left and right return non-null, current node is the split LCA.',
    ],
    edgeCaseTraps: [
      'Empty root (None) must return [] cleanly in level-order serialization.',
    ],
    bridgeProblemIds: ['dsa-tree-04', 'dsa-tree-17'],
    codePattern: `for _ in range(len(q)):\n    node = q.popleft()`,
  },

  // Topic 8: Heaps & Greedy Algorithms
  {
    id: 'topic-8-heaps-topk',
    topicNumber: 8,
    type: 'Foundation Primer',
    duration: '12 min',
    title: 'Top-K Min-Heap Eviction & Python Max-Heap Negation',
    summary:
      'Finding K largest elements only needs a size-K Min-Heap (evict smallest whenever size > K) — reducing memory from O(N) to O(K) and runtime to O(N log K).',
    invariants: [
      'Wait until heap size > K, then heappop(): the remaining K items are strictly the largest K.',
    ],
    edgeCaseTraps: [
      'Python heapq is a Min-Heap by default; negate priorities (-val) for Max-Heap behavior.',
    ],
    bridgeProblemIds: ['dsa-heap-01', 'dsa-heap-02'],
    codePattern: `for x in nums:\n    heapq.heappush(h, x)\n    if len(h) > k: heapq.heappop(h)\nreturn h[0]`,
  },
  {
    id: 'topic-8-intervals-greedy',
    topicNumber: 8,
    type: 'Invariant & Edge Cases',
    duration: '14 min',
    title: 'Sort by Start (Merge) vs Sort by End (Scheduling)',
    summary:
      'Sorting key depends on objective: sort by START when merging overlaps; sort by END when maximizing disjoint intervals.',
    invariants: [
      'Two closed intervals overlap iff next.start <= cur.end (when sorted by start).',
      'Keeping the earliest-ending interval always leaves strictly >= free timeline for remaining intervals.',
    ],
    edgeCaseTraps: [
      'Single interval or touching endpoints ([1,4] and [4,5]): verify whether touching counts as overlap.',
    ],
    bridgeProblemIds: ['dsa-heap-03', 'dsa-heap-04'],
    codePattern: `intervals.sort(key=lambda x: x[0])\nmerged = [intervals[0]]\nfor s, e in intervals[1:]:\n    if s <= merged[-1][1]: merged[-1][1] = max(merged[-1][1], e)\n    else: merged.append([s, e])`,
  },

  // Topic 9: Graphs — Traversals & Topo Sort
  {
    id: 'topic-9-grid-bfs',
    topicNumber: 9,
    type: 'Foundation Primer',
    duration: '14 min',
    title: 'Mark Visited on Enqueue & Multi-Source BFS Waves',
    summary:
      'Always mark visited = True at the moment you PUSH onto the queue, never on pop — otherwise duplicate enqueues blow up memory to O(V^2).',
    invariants: [
      'Multi-source shortest grid distance starts by seeding ALL sources into the queue at t = 0 simultaneously.',
    ],
    edgeCaseTraps: [
      'Disconnected components require looping over all vertices 0..V-1 instead of assuming node 0 reaches everything.',
    ],
    bridgeProblemIds: ['dsa-grp-01', 'dsa-grp-02'],
    codePattern: `for r, c in sources: q.append((r, c)); seen.add((r, c))`,
  },
  {
    id: 'topic-9-topo-cycles',
    topicNumber: 9,
    type: 'Invariant & Edge Cases',
    duration: '12 min',
    title: "Kahn's Indegree BFS vs 3-Color Directed Cycle Check",
    summary:
      'Topological sort exists if and only if Kahn emits all V vertices (zero remaining indegree cycles).',
    invariants: [
      'Directed DFS uses 3 states (0=unvisited, 1=on current path, 2=fully processed); seeing state 1 signals a back-edge cycle.',
    ],
    edgeCaseTraps: [
      'Undirected cycle detection only flags visited neighbors if neighbor != parent.',
    ],
    bridgeProblemIds: ['dsa-grp-04', 'dsa-grp-05'],
    codePattern: `while q:\n    u = q.popleft(); order.append(u)\n    for v in adj[u]:\n        indeg[v] -= 1\n        if indeg[v] == 0: q.append(v)`,
  },

  // Topic 10: Graphs — Shortest Path & DSU
  {
    id: 'topic-10-dijkstra',
    topicNumber: 10,
    type: 'Foundation Primer',
    duration: '14 min',
    title: "Dijkstra's Lazy Deletion & Non-Negative Edge Invariant",
    summary:
      'Dijkstra settles vertices in increasing distance order via Min-Heap. Skip stale queue entries using if d > dist[u]: continue.',
    invariants: [
      'Works ONLY when all edge weights >= 0; use Bellman-Ford when negative weights appear.',
    ],
    edgeCaseTraps: [
      'Forgetting stale-entry check turns O((V+E) log V) into redundant neighbor expansions.',
    ],
    bridgeProblemIds: ['dsa-dsu-01', 'dsa-dsu-02'],
    codePattern: `while pq:\n    d, u = heapq.heappop(pq)\n    if d > dist[u]: continue\n    for v, w in adj[u]:\n        if d + w < dist[v]: dist[v] = d + w; heapq.heappush(pq, (dist[v], v))`,
  },
  {
    id: 'topic-10-dsu',
    topicNumber: 10,
    type: 'Invariant & Edge Cases',
    duration: '12 min',
    title: 'Disjoint Set Union (Path Compression + Union by Rank)',
    summary:
      'Track dynamic connected components and Kruskal MST edges in nearly O(1) inverse-Ackermann time per operation.',
    invariants: [
      'union(u, v) returns False when find(u) == find(v) — immediately identifying redundant cycle-forming edges.',
    ],
    edgeCaseTraps: [
      'Initialize parent[i] = i cleanly before processing edges; never union nodes before calling find().',
    ],
    bridgeProblemIds: ['dsa-dsu-03', 'dsa-dsu-05'],
    codePattern: `def find(x):\n    if parent[x] != x: parent[x] = find(parent[x])\n    return parent[x]`,
  },

  // Topic 11: Dynamic Programming (1D & 2D)
  {
    id: 'topic-11-dp-state',
    topicNumber: 11,
    type: 'Foundation Primer',
    duration: '15 min',
    title: 'Defining DP State, Recurrence, Base Case & Loop Order',
    summary:
      'DP is simply DAG recursion where overlapping subproblems are cached. Start top-down from choices, then read iteration direction bottom-up.',
    invariants: [
      '0/1 Knapsack iterates capacity BACKWARDS (each item used <= 1 time); Unbounded Knapsack iterates FORWARDS (reuse allowed).',
    ],
    edgeCaseTraps: [
      'Impossible targets (like Coin Change): return -1 if dp[amount] still equals INF.',
    ],
    bridgeProblemIds: ['dsa-dp-01', 'dsa-dp-04'],
    codePattern: `# 0/1 Knapsack 1D\nfor wt, val in items:\n    for w in range(W, wt - 1, -1):\n        dp[w] = max(dp[w], val + dp[w - wt])`,
  },
  {
    id: 'topic-11-string-grid-dp',
    topicNumber: 11,
    type: 'Invariant & Edge Cases',
    duration: '12 min',
    title: '2D Grid Paths, LCS & Space-Compressed Rolling Rows',
    summary:
      'When dp[i][j] depends only on row i-1 and current row i, a 1D array reduces O(M*N) memory to O(N).',
    invariants: [
      'Pad DP grid with index 0 empty prefix (len + 1) so boundary transitions never need negative-index checks.',
    ],
    edgeCaseTraps: [
      'Save diagonal dp[i-1][j-1] before overwriting dp[j] during 1D compression.',
    ],
    bridgeProblemIds: ['dsa-dp-09', 'dsa-dp-13'],
    codePattern: `if s[i - 1] == t[j - 1]: dp[i][j] = 1 + dp[i - 1][j - 1]\nelse: dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])`,
  },

  // Topic 12: Tries, Intervals & Mixed Revision
  {
    id: 'topic-12-trie',
    topicNumber: 12,
    type: 'Foundation Primer',
    duration: '12 min',
    title: 'Prefix Trees (Trie) & Bitwise Max-XOR Tries',
    summary:
      'Tries share common string/bit prefixes in O(L) lookup time per query, independent of dictionary size N.',
    invariants: [
      'Separate isEnd flag on nodes so prefix searches ("app") differ cleanly from full-word matches ("apple").',
      'For Max XOR, insert 31-bit MSB-to-LSB numbers and walk the OPPOSITE bit (1 - bit) greedily whenever possible.',
    ],
    edgeCaseTraps: [
      'Prefix match succeeding when dictionary only contains longer superstrings.',
    ],
    bridgeProblemIds: ['dsa-adv-01', 'dsa-adv-04'],
    codePattern: `node = root\nfor ch in word:\n    node = node.children.setdefault(ch, TrieNode())\nnode.is_end = True`,
  },
  {
    id: 'topic-12-sweep-line',
    topicNumber: 12,
    type: 'Invariant & Edge Cases',
    duration: '12 min',
    title: 'Sweep Line Events & Cross-Pattern Recognition Review',
    summary:
      'Convert intervals [s, e) into +1 at s and -1 at e events; tie-break -1 ends BEFORE +1 starts for half-open room counts.',
    invariants: [
      'Two half-open intervals [s1, e1) and [s2, e2) overlap iff s1 < e2 and s2 < e1.',
    ],
    edgeCaseTraps: [
      'Boundary meeting times [0, 30] and [30, 60] do NOT overlap in Meeting Rooms II — process end before start at x=30.',
    ],
    bridgeProblemIds: ['dsa-adv-02', 'dsa-adv-08'],
    codePattern: `events.sort(key=lambda e: (e[0], e[1]))  # end (-1) before start (+1)`,
  },
];

export function getLessonsForTopic(topicNumber: number): DsaConceptLesson[] {
  return DSA_CONCEPT_LESSONS.filter((lesson) => lesson.topicNumber === topicNumber);
}

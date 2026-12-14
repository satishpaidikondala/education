import type { ProblemRecord } from '../../../shared/types';
import { makeProblem, type CompactProblemInput } from './problemBuilder';

const RAW_W9_W12: CompactProblemInput[] = [
  // =========================================================================
  // WEEK 9: Graphs — Traversals & Topo Sort (10 Core + 10 Stretch = 20)
  // =========================================================================
  {
    problem_id: 'dsa-w9-01',
    week_number: 9,
    title: 'Number of Islands',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Grid Flood-Fill (BFS / DFS)',
    pattern_trigger: 'Count connected components of 1s in 2D grid -> Loop cells; on "1", increment count and sink entire island via BFS/DFS.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Mutating visited land cells from "1" to "0" acts as an in-place O(1) visited set.',
    description: 'Given an m x n 2D binary grid representing a map of "1"s (land) and "0"s (water), return the number of islands.',
    constraints: ['1 <= m, n <= 300'],
    examples: [{ input: 'grid = [["1","1","0"],["1","1","0"],["0","0","1"]]', output: '2' }],
    hints: [
      'Grid DFS / BFS Connected Components',
      'Scan all (r, c); when grid[r][c] == "1", start traversal.',
      'Mark visited cells as "0" immediately upon enqueueing/visiting to prevent duplicate visits.',
    ],
    approaches: {
      brute: { time: 'O(M*N)', space: 'O(M*N)', summary: 'Separate visited boolean matrix + DFS.' },
      better: { time: 'O(M*N)', space: 'O(min(M,N))', summary: 'BFS sinking cells in-place.' },
      optimal: {
        time: 'O(M * N)',
        space: 'O(M * N) worst DFS / O(min(M,N)) BFS',
        summary: 'In-place grid flood-fill.',
        python: `def numIslands(grid):\n    if not grid: return 0\n    R, C = len(grid), len(grid[0])\n    ans = 0\n    for r in range(R):\n        for c in range(C):\n            if grid[r][c] == '1':\n                ans += 1\n                stack = [(r, c)]\n                grid[r][c] = '0'\n                while stack:\n                    cr, cc = stack.pop()\n                    for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):\n                        nr, nc = cr + dr, cc + dc\n                        if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == '1':\n                            grid[nr][nc] = '0'\n                            stack.append((nr, nc))\n    return ans`,
      },
    },
    company_tags: ['Amazon', 'Microsoft', 'Google', 'Flipkart', 'Adobe'],
    interview_followup: 'Why is BFS safer than recursive DFS on a 1000x1000 grid?',
    function_name: 'numIslands',
    params: [{ name: 'grid', cppType: 'vector<vector<string>>&', javaType: 'String[][]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '2 islands', inputDisplay: '3x3 grid', args: [[['1', '1', '0'], ['1', '1', '0'], ['0', '0', '1']]], expected: 2 },
    ],
  },
  {
    problem_id: 'dsa-w9-02',
    week_number: 9,
    title: 'Rotting Oranges (Multi-Source BFS)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Multi-Source BFS',
    pattern_trigger: 'Simultaneous spread over grid minutes -> Enqueue ALL initial sources (value 2) at t=0 before starting BFS.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Multi-source BFS propagates wave fronts level-by-level in exact minimum time.',
    description: 'In a grid (0=empty, 1=fresh, 2=rotten), every minute any fresh orange adjacent to a rotten orange becomes rotten. Return minimum minutes until no fresh orange remains, or -1.',
    constraints: ['1 <= m, n <= 10'],
    examples: [{ input: 'grid = [[2,1,1],[1,1,0],[0,1,1]]', output: '4' }],
    hints: ['Multi-Source BFS', 'Seed queue with all cells == 2 and count fresh oranges.', 'Process queue level by level; decrement fresh count as neighbors rot.'],
    approaches: {
      brute: { time: 'O((M*N)^2)', space: 'O(M*N)', summary: 'Simulate minute-by-minute full grid scans.' },
      better: { time: 'O(M * N)', space: 'O(M * N)', summary: 'Multi-source BFS.' },
      optimal: { time: 'O(M * N)', space: 'O(M * N)', summary: 'Single multi-source BFS tracking fresh count.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Flipkart', 'Swiggy', 'Paytm'],
    interview_followup: 'What edge case returns 0 immediately without any BFS steps?',
    function_name: 'orangesRotting',
    params: [{ name: 'grid', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '4 mins', inputDisplay: '[[2,1,1],[1,1,0],[0,1,1]]', args: [[[2, 1, 1], [1, 1, 0], [0, 1, 1]]], expected: 4 },
      { id: 't2', label: 'Unreachable', inputDisplay: '[[2,1,1],[0,1,1],[1,0,1]]', args: [[[2, 1, 1], [0, 1, 1], [1, 0, 1]]], expected: -1, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w9-03',
    week_number: 9,
    title: 'Flood Fill',
    difficulty: 'Easy',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Grid BFS / DFS',
    pattern_trigger: 'Recolor connected region of same initial color -> Guard newColor == origColor to avoid infinite loop!',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Forgetting the origColor == newColor guard is the #1 bug in Flood Fill.',
    description: 'Perform a flood fill on image starting from (sr, sc) with color and return the updated image.',
    constraints: ['1 <= m, n <= 50'],
    examples: [{ input: 'image = [[1,1,1],[1,1,0],[1,0,1]], sr = 1, sc = 1, color = 2', output: '[[2,2,2],[2,2,0],[2,0,1]]' }],
    hints: ['Grid DFS/BFS', 'Save old = image[sr][sc]; if old == color return image.', 'Recursively or iteratively recolor 4-neighbors matching old.'],
    approaches: {
      brute: { time: 'O(M*N)', space: 'O(M*N)', summary: 'BFS/DFS with visited matrix.' },
      better: { time: 'O(M*N)', space: 'O(M*N)', summary: 'In-place DFS.' },
      optimal: { time: 'O(M*N)', space: 'O(M*N)', summary: 'Early-return guard + DFS/BFS recoloring.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'TCS', 'Adobe'],
    interview_followup: 'What happens if you omit `if (orig == newColor) return`?',
    function_name: 'floodFill',
    params: [
      { name: 'image', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
      { name: 'sr', cppType: 'int', javaType: 'int' },
      { name: 'sc', cppType: 'int', javaType: 'int' },
      { name: 'color', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'vector<vector<int>>', java: 'int[][]' },
    test_cases: [
      { id: 't1', label: 'Sample', inputDisplay: '3x3, (1,1)->2', args: [[[1, 1, 1], [1, 1, 0], [1, 0, 1]], 1, 1, 2], expected: [[2, 2, 2], [2, 2, 0], [2, 0, 1]] },
    ],
  },
  {
    problem_id: 'dsa-w9-04',
    week_number: 9,
    title: "Course Schedule (Kahn's Topological Sort)",
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: "Kahn's BFS Cycle Detection (DAG)",
    pattern_trigger: 'Prerequisites / dependency ordering -> Build directed graph + indegree[]; peel indegree-0 nodes with BFS queue.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'If total popped nodes == numCourses, the graph is a DAG with no prerequisite cycles.',
    description: 'There are numCourses courses (0..numCourses-1) and prerequisites [a, b] meaning b must be taken before a. Return true if you can finish all courses.',
    constraints: ['1 <= numCourses <= 2000'],
    examples: [{ input: 'numCourses = 2, prerequisites = [[1,0]]', output: 'true' }, { input: 'numCourses = 2, prerequisites = [[1,0],[0,1]]', output: 'false' }],
    hints: [
      "Kahn's Topological Sort",
      'Build adj[b].append(a) and indegree[a] += 1.',
      'Push all nodes with indegree 0 into queue; decrement neighbors and count visited nodes.',
    ],
    approaches: {
      brute: { time: 'O(V * (V + E))', space: 'O(V + E)', summary: 'Repeatedly search for 0-indegree node.' },
      better: { time: 'O(V + E)', space: 'O(V + E)', summary: '3-color DFS cycle detection (0=unvisited, 1=visiting, 2=done).' },
      optimal: {
        time: 'O(V + E)',
        space: 'O(V + E)',
        summary: "Kahn's BFS indegree queue.",
        python: `def canFinish(n, prereq):\n    from collections import deque\n    adj = [[] for _ in range(n)]\n    indeg = [0] * n\n    for a, b in prereq:\n        adj[b].append(a)\n        indeg[a] += 1\n    q = deque([i for i in range(n) if indeg[i] == 0])\n    done = 0\n    while q:\n        u = q.popleft()\n        done += 1\n        for v in adj[u]:\n            indeg[v] -= 1\n            if indeg[v] == 0: q.append(v)\n    return done == n`,
      },
    },
    company_tags: ['Amazon', 'Google', 'Microsoft', 'Flipkart', 'Uber'],
    interview_followup: 'How do you return a valid course ordering (Course Schedule II)?',
    function_name: 'canFinish',
    params: [
      { name: 'numCourses', cppType: 'int', javaType: 'int' },
      { name: 'prerequisites', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
    ],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'Acyclic', inputDisplay: '2, [[1,0]]', args: [2, [[1, 0]]], expected: true },
      { id: 't2', label: 'Cycle', inputDisplay: '2, [[1,0],[0,1]]', args: [2, [[1, 0], [0, 1]]], expected: false, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w9-05',
    week_number: 9,
    title: 'Course Schedule II (Topological Order)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: "Kahn's Topological Sort",
    pattern_trigger: 'Output valid dependency sequence -> Append each popped node from Kahn queue into order[]; return [] if len < n.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Directly extends Course Schedule I by collecting the popped queue sequence.',
    description: 'Return an ordering of courses you should take to finish all courses (if multiple valid orders, return any; if impossible, return []).',
    constraints: ['1 <= numCourses <= 2000'],
    examples: [{ input: 'numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]', output: '[0,1,2,3]' }],
    hints: ["Kahn's BFS Order", 'Push 0-indegree nodes.', 'Collect popped nodes into res; return res if len(res) == numCourses else [].'],
    approaches: {
      brute: { time: 'O(V^2)', space: 'O(V + E)', summary: 'Linear scan for 0-indegree nodes.' },
      better: { time: 'O(V + E)', space: 'O(V + E)', summary: 'DFS post-order reverse.' },
      optimal: { time: 'O(V + E)', space: 'O(V + E)', summary: "Kahn's BFS topological order." },
    },
    company_tags: ['Amazon', 'Facebook', 'Google', 'Razorpay'],
    interview_followup: 'How would you ensure the LEXICOGRAPHICALLY SMALLEST topological order?',
    function_name: 'findOrder',
    params: [
      { name: 'numCourses', cppType: 'int', javaType: 'int' },
      { name: 'prerequisites', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
    ],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      { id: 't1', label: 'Sample', inputDisplay: '2, [[1,0]]', args: [2, [[1, 0]]], expected: [0, 1] },
    ],
  },
  {
    problem_id: 'dsa-w9-06',
    week_number: 9,
    title: 'Max Area of Island',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Grid DFS Component Size',
    pattern_trigger: 'Largest connected land region -> Return 1 + sum of 4-neighbor DFS sizes.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Each DFS call returns the size of the unexplored component reachable from (r, c).',
    description: 'Given an m x n binary matrix grid, return the maximum area of an island in grid (0 if none).',
    constraints: ['1 <= m, n <= 50'],
    examples: [{ input: 'grid = [[0,1,1],[0,1,0],[1,0,0]]', output: '3' }],
    hints: ['Grid DFS Component Count', 'Zero out grid[r][c] on visit.', 'Return 1 + dfs(up) + dfs(down) + dfs(left) + dfs(right).'],
    approaches: {
      brute: { time: 'O(M*N)', space: 'O(M*N)', summary: 'BFS/DFS with visited matrix.' },
      better: { time: 'O(M*N)', space: 'O(M*N)', summary: 'In-place DFS component sizing.' },
      optimal: { time: 'O(M*N)', space: 'O(M*N)', summary: 'In-place DFS/BFS component area maximization.' },
    },
    company_tags: ['Amazon', 'DoorDash', 'Google'],
    interview_followup: 'How do you find the PERIMETER of an island?',
    function_name: 'maxAreaOfIsland',
    params: [{ name: 'grid', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Area 3', inputDisplay: '3x3 grid', args: [[[0, 1, 1], [0, 1, 0], [1, 0, 0]]], expected: 3 },
    ],
  },
  {
    problem_id: 'dsa-w9-07',
    week_number: 9,
    title: 'Is Graph Bipartite? (2-Coloring)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Graph 2-Coloring BFS/DFS',
    pattern_trigger: 'Split vertices so every edge crosses partitions -> Color nodes 0/1; conflict if neighbor already shares same color.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'A graph is bipartite if and only if it contains no odd-length cycle.',
    description: 'Given an undirected graph adjacency list graph, return true if and only if it is bipartite.',
    constraints: ['1 <= n <= 100'],
    examples: [{ input: 'graph = [[1,3],[0,2],[1,3],[0,2]]', output: 'true' }, { input: 'graph = [[1,2,3],[0,2],[0,1,3],[0,2]]', output: 'false' }],
    hints: ['BFS 2-Coloring', 'Iterate all vertices 0..n-1 (graph may be disconnected).', 'Color uncolored root 0, color neighbors 1 - color[u]; return false on conflict.'],
    approaches: {
      brute: { time: 'O(2^V)', space: 'O(V)', summary: 'Test all 2-partitions.' },
      better: { time: 'O(V + E)', space: 'O(V)', summary: 'DFS 2-coloring.' },
      optimal: { time: 'O(V + E)', space: 'O(V)', summary: 'BFS 2-coloring across all components.' },
    },
    company_tags: ['Facebook', 'Amazon', 'Samsung', 'Microsoft'],
    interview_followup: 'Why can odd-length cycles never be 2-colored?',
    function_name: 'isBipartite',
    params: [{ name: 'graph', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'Even cycle', inputDisplay: '4-cycle', args: [[[1, 3], [0, 2], [1, 3], [0, 2]]], expected: true },
      { id: 't2', label: 'Odd cycle', inputDisplay: 'Triangle', args: [[[1, 2, 3], [0, 2], [0, 1, 3], [0, 2]]], expected: false, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w9-08',
    week_number: 9,
    title: '01 Matrix (Nearest Zero Distance)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Multi-Source BFS from Targets',
    pattern_trigger: 'Distance to nearest 0 from every cell -> Start BFS from ALL 0-cells simultaneously rather than from each 1-cell.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Reversing the source (from 0s outward) turns O((M*N)^2) into O(M*N).',
    description: 'Given an m x n binary matrix mat, return the distance of the nearest 0 for each cell.',
    constraints: ['1 <= m, n <= 10^4'],
    examples: [{ input: 'mat = [[0,0,0],[0,1,0],[1,1,1]]', output: '[[0,0,0],[0,1,0],[1,2,1]]' }],
    hints: ['Multi-Source BFS from 0s', 'Initialize 0 cells to dist 0 in queue, 1 cells to inf.', 'Relax neighbor if dist[nr][nc] > dist[r][c] + 1.'],
    approaches: {
      brute: { time: 'O((M*N)^2)', space: 'O(M*N)', summary: 'BFS independently from each 1.' },
      better: { time: 'O(M * N)', space: 'O(M * N)', summary: 'Multi-source BFS from all 0s.' },
      optimal: { time: 'O(M * N)', space: 'O(1) aux', summary: '2-pass DP (top-left then bottom-right).' },
    },
    company_tags: ['Google', 'Amazon', 'Microsoft'],
    interview_followup: 'How does the 2-pass DP solution avoid using a BFS queue?',
    function_name: 'updateMatrix',
    params: [{ name: 'mat', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'vector<vector<int>>', java: 'int[][]' },
    test_cases: [
      { id: 't1', label: 'Sample', inputDisplay: '[[0,0,0],[0,1,0],[1,1,1]]', args: [[[0, 0, 0], [0, 1, 0], [1, 1, 1]]], expected: [[0, 0, 0], [0, 1, 0], [1, 2, 1]] },
    ],
  },
  {
    problem_id: 'dsa-w9-09',
    week_number: 9,
    title: 'Surrounded Regions (Boundary DFS)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Reverse Border Flood-Fill',
    pattern_trigger: 'Capture regions NOT touching board border -> Mark all "O"s connected to border as safe ("S"), flip remaining "O"->"X", restore "S"->"O".',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Invert the problem: find what survives (border-connected) instead of checking enclosure.',
    description: 'Given an m x n matrix board containing "X" and "O", capture all regions surrounded by "X" (flip enclosed "O" to "X") and return the board.',
    constraints: ['1 <= m, n <= 200'],
    examples: [{ input: 'board = [["X","X","X","X"],["X","O","O","X"],["X","X","O","X"],["X","O","X","X"]]', output: '[["X","X","X","X"],["X","X","X","X"],["X","X","X","X"],["X","O","X","X"]]' }],
    hints: ['Border-Seeded DFS', 'Launch DFS from every "O" on the 4 borders.', 'Mark border-reachable "O" as "#", then sweep grid converting O->X and #->O.'],
    approaches: {
      brute: { time: 'O((M*N)^2)', space: 'O(M*N)', summary: 'Check each O component for border contact.' },
      better: { time: 'O(M*N)', space: 'O(M*N)', summary: 'Border DFS marking safe cells.' },
      optimal: { time: 'O(M*N)', space: 'O(M*N)', summary: 'Three-state border flood-fill.' },
    },
    company_tags: ['Amazon', 'Google', 'Microsoft'],
    interview_followup: 'How do you solve Number of Enclaves with the exact same pattern?',
    function_name: 'solveSurrounded',
    params: [{ name: 'board', cppType: 'vector<vector<string>>&', javaType: 'String[][]' }],
    returnType: { cpp: 'vector<vector<string>>', java: 'String[][]' },
    test_cases: [
      {
        id: 't1',
        label: 'Capture inner O',
        inputDisplay: '4x4 board',
        args: [[['X', 'X', 'X', 'X'], ['X', 'O', 'O', 'X'], ['X', 'X', 'O', 'X'], ['X', 'O', 'X', 'X']]],
        expected: [['X', 'X', 'X', 'X'], ['X', 'X', 'X', 'X'], ['X', 'X', 'X', 'X'], ['X', 'O', 'X', 'X']],
      },
    ],
  },
  {
    problem_id: 'dsa-w9-10',
    week_number: 9,
    title: 'Number of Provinces (Connected Components)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Adjacency Matrix DFS/BFS',
    pattern_trigger: 'Count connected components in NxN matrix -> Loop cities i; if !visited[i], increment count and DFS all connected j.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Classic undirected connected components traversal over an adjacency matrix.',
    description: 'Given an n x n matrix isConnected where isConnected[i][j] = 1 means city i and j are directly connected, return the total number of provinces.',
    constraints: ['1 <= n <= 200'],
    examples: [{ input: 'isConnected = [[1,1,0],[1,1,0],[0,0,1]]', output: '2' }],
    hints: ['Connected Components DFS', 'Maintain visited[n].', 'For i in 0..n-1, if not visited[i]: provinces++, dfs(i).'],
    approaches: {
      brute: { time: 'O(N^3)', space: 'O(N^2)', summary: 'Floyd-Warshall transitive closure.' },
      better: { time: 'O(N^2)', space: 'O(N)', summary: 'DSU union-find over upper triangle.' },
      optimal: { time: 'O(N^2)', space: 'O(N)', summary: 'DFS/BFS over adjacency matrix.' },
    },
    company_tags: ['Amazon', 'Flipkart', 'TCS Digital', 'Paytm'],
    interview_followup: 'Compare DFS vs Union-Find if edges arrive dynamically as a stream.',
    function_name: 'findCircleNum',
    params: [{ name: 'isConnected', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '2 provinces', inputDisplay: '[[1,1,0],[1,1,0],[0,0,1]]', args: [[[1, 1, 0], [1, 1, 0], [0, 0, 1]]], expected: 2 },
    ],
  },
  // Week 9 Stretch (5)
  {
    problem_id: 'dsa-w9-11',
    week_number: 9,
    title: 'Word Ladder (Shortest Transformation BFS)',
    difficulty: 'Hard',
    is_must_do: false,
    is_last_minute_100: true,
    pattern_tag: 'Unweighted Shortest Path BFS',
    pattern_trigger: 'Minimum edits from beginWord to endWord -> BFS substituting 26 letters at each position, deleting visited words from wordSet.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Generating 26*L neighbors is O(26*L) vs O(N*L) pairwise word comparison.',
    description: 'Given beginWord, endWord, and wordList, return the number of words in the shortest transformation sequence changing 1 letter at a time (0 if impossible).',
    constraints: ['1 <= wordList.length <= 5000'],
    examples: [{ input: 'beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log","cog"]', output: '5' }],
    hints: ['Level-by-Level BFS', 'Put wordList in a HashSet; return 0 if endWord missing.', 'Mutate each index i with a..z; if in set, enqueue and remove from set.'],
    approaches: {
      brute: { time: 'O(N^2 * L)', space: 'O(N^2)', summary: 'Explicit graph construction + BFS.' },
      better: { time: 'O(N * L^2 * 26)', space: 'O(N * L)', summary: 'Single-end BFS over wildcard/26-char mutations.' },
      optimal: { time: 'O(N * L * 26)', space: 'O(N * L)', summary: 'Bidirectional BFS meeting in the middle.' },
    },
    company_tags: ['Amazon', 'Google', 'Facebook', 'Microsoft', 'Uber'],
    interview_followup: 'How much faster is Bidirectional BFS vs standard BFS?',
    function_name: 'ladderLength',
    params: [
      { name: 'beginWord', cppType: 'string', javaType: 'String' },
      { name: 'endWord', cppType: 'string', javaType: 'String' },
      { name: 'wordList', cppType: 'vector<string>&', javaType: 'List<String>' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '5 steps', inputDisplay: '"hit", "cog", 6 words', args: ['hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log', 'cog']], expected: 5 },
    ],
  },
  {
    problem_id: 'dsa-w9-12',
    week_number: 9,
    title: 'Pacific Atlantic Water Flow',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: true,
    pattern_tag: 'Reverse Uphill Multi-Source BFS/DFS',
    pattern_trigger: 'Cells flowing to BOTH oceans -> Climb UPHILL (neighbor >= curr) from Pacific borders and Atlantic borders separately; intersect sets.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Climbing uphill from the two ocean borders avoids O((M*N)^2) downhill searches.',
    description: 'Return a sorted list of grid coordinates [r, c] where rain water can flow to both the Pacific (top/left) and Atlantic (bottom/right) oceans.',
    constraints: ['1 <= m, n <= 200'],
    examples: [{ input: 'heights = [[1,2,2,3,5],[3,2,3,4,4],[2,4,5,3,1],[6,7,1,4,5],[5,1,1,2,4]]', output: '[[0,4],[1,3],[1,4],[2,2],[3,0],[3,1],[4,0]]' }],
    hints: ['Reverse Flow from Borders', 'Run DFS/BFS uphill from top+left edges into pacVisited.', 'Run DFS/BFS uphill from bottom+right edges into atlVisited; return intersection.'],
    approaches: {
      brute: { time: 'O((M*N)^2)', space: 'O(M*N)', summary: 'Downhill BFS from every cell.' },
      better: { time: 'O(M*N)', space: 'O(M*N)', summary: 'Two reverse uphill traversals + set intersection.' },
      optimal: { time: 'O(M*N)', space: 'O(M*N)', summary: 'Uphill BFS/DFS from Pacific and Atlantic edges.' },
    },
    company_tags: ['Google', 'Amazon', 'Uber'],
    interview_followup: 'What changes if strictly greater height (>) is required instead of >=?',
    function_name: 'pacificAtlantic',
    params: [{ name: 'heights', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'vector<vector<int>>', java: 'List<List<Integer>>' },
    test_cases: [
      {
        id: 't1',
        label: '5x5',
        inputDisplay: '5x5 heights',
        args: [[[1, 2, 2, 3, 5], [3, 2, 3, 4, 4], [2, 4, 5, 3, 1], [6, 7, 1, 4, 5], [5, 1, 1, 2, 4]]],
        expected: [[0, 4], [1, 3], [1, 4], [2, 2], [3, 0], [3, 1], [4, 0]],
      },
    ],
  },
  {
    problem_id: 'dsa-w9-13',
    week_number: 9,
    title: 'Shortest Path in Binary Matrix',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: '8-Directional Grid BFS',
    pattern_trigger: 'Shortest unweighted path with diagonals -> Standard BFS with 8 direction deltas from (0,0) to (n-1,n-1).',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'BFS guarantees shortest path in unweighted 8-connected grids.',
    description: 'Given an n x n binary matrix grid, return the length of the shortest clear path (0s) from top-left (0,0) to bottom-right (n-1,n-1) moving in 8 directions, or -1.',
    constraints: ['1 <= n <= 100'],
    examples: [{ input: 'grid = [[0,1],[1,0]]', output: '2' }],
    hints: ['8-Direction BFS', 'Check grid[0][0] == 0 and grid[n-1][n-1] == 0.', 'Mark visited by setting grid[nr][nc] = 1 when pushing to queue.'],
    approaches: {
      brute: { time: 'O(8^(N^2))', space: 'O(N^2)', summary: 'DFS backtracking.' },
      better: { time: 'O(N^2)', space: 'O(N^2)', summary: '8-directional BFS.' },
      optimal: { time: 'O(N^2)', space: 'O(N^2)', summary: '8-directional BFS (or A* with Chebyshev heuristic).' },
    },
    company_tags: ['Facebook', 'Amazon', 'Google'],
    interview_followup: 'Why does DFS fail to find shortest paths cleanly without revisiting?',
    function_name: 'shortestPathBinaryMatrix',
    params: [{ name: 'grid', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '2x2', inputDisplay: '[[0,1],[1,0]]', args: [[[0, 1], [1, 0]]], expected: 2 },
    ],
  },
  {
    problem_id: 'dsa-w9-14',
    week_number: 9,
    title: 'Alien Dictionary (Topological Sort)',
    difficulty: 'Hard',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: "Adjacency Comparison + Kahn's Topo Sort",
    pattern_trigger: 'Infer alphabet order from sorted words -> First differing char between words[i] and words[i+1] gives directed edge u -> v.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Watch out for invalid prefix edge case: ["abc", "ab"] is impossible and must return "".',
    description: 'Given a sorted dictionary of an alien language words, return a valid topological ordering of its characters, or "" if invalid.',
    constraints: ['1 <= words.length <= 100'],
    examples: [{ input: 'words = ["wrt","wrf","er","ett","rftt"]', output: '"wertf"' }],
    hints: ["Compare Adjacent Words + Kahn's BFS", 'Check prefix invalidation: len(w1) > len(w2) and w1.startswith(w2) -> "".', 'Add edge w1[k] -> w2[k] at first mismatch, break, then Kahn BFS.'],
    approaches: {
      brute: { time: 'O(C)', space: 'O(1)', summary: 'Build graph of unique chars (<= 26) and topo sort.' },
      better: { time: 'O(C)', space: 'O(1)', summary: 'DFS post-order topo sort.' },
      optimal: { time: 'O(C)', space: 'O(1)', summary: "Prefix guard + Kahn's BFS over <= 26 nodes." },
    },
    company_tags: ['Airbnb', 'Google', 'Amazon', 'Facebook'],
    interview_followup: 'Why do we break immediately after finding the FIRST differing character between w1 and w2?',
    function_name: 'alienOrder',
    params: [{ name: 'words', cppType: 'vector<string>&', javaType: 'String[]' }],
    returnType: { cpp: 'string', java: 'String' },
    test_cases: [
      { id: 't1', label: 'wertf', inputDisplay: '["wrt","wrf","er","ett","rftt"]', args: [['wrt', 'wrf', 'er', 'ett', 'rftt']], expected: 'wertf' },
    ],
  },
  {
    problem_id: 'dsa-w9-15',
    week_number: 9,
    title: 'Find Eventual Safe States',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Reverse Graph Topo Sort / 3-State DFS',
    pattern_trigger: 'Nodes not leading to any cycle -> Either 3-color DFS or reverse edges + Kahn BFS from terminal nodes (outdegree 0).',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Reversing directed edges turns outdegree-0 terminal nodes into indegree-0 Kahn starting nodes.',
    description: 'Given a directed graph adjacency list, return a sorted list of all eventual safe nodes (every path from them leads to a terminal node).',
    constraints: ['1 <= n <= 10^4'],
    examples: [{ input: 'graph = [[1,2],[2,3],[5],[0],[5],[],[]]', output: '[2,4,5,6]' }],
    hints: ['3-Color DFS or Reverse Kahn', 'Color 0=unvisited, 1=visiting, 2=safe.', 'A node is safe iff all outgoing neighbors are safe (return false if neighbor is color 1).'],
    approaches: {
      brute: { time: 'O(V * (V + E))', space: 'O(V)', summary: 'DFS cycle check from each vertex.' },
      better: { time: 'O(V + E)', space: 'O(V + E)', summary: 'Reverse graph + Kahn BFS.' },
      optimal: { time: 'O(V + E)', space: 'O(V)', summary: '3-color DFS marking safe nodes.' },
    },
    company_tags: ['Google', 'Amazon', 'Microsoft'],
    interview_followup: 'Compare 3-color DFS vs Reverse Kahn BFS.',
    function_name: 'eventualSafeNodes',
    params: [{ name: 'graph', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'vector<int>', java: 'List<Integer>' },
    test_cases: [
      { id: 't1', label: 'Safe nodes', inputDisplay: '7-node graph', args: [[[1, 2], [2, 3], [5], [0], [5], [], []]], expected: [2, 4, 5, 6] },
    ],
  },
  {
    problem_id: 'dsa-w9-16',
    week_number: 9,
    title: 'Keys and Rooms',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Directed Graph Reachability DFS/BFS',
    pattern_trigger: 'Unlock rooms recursively from room 0 -> Run DFS/BFS from node 0 and check len(visited) == n.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Keys act as directed edges from room u to key v; all rooms are accessible iff node 0 reaches all n vertices.',
    description: 'There are n rooms labeled 0 to n - 1 and all rooms except room 0 are locked. rooms[i] contains the keys inside room i. Return true if you can visit all rooms starting from room 0.',
    constraints: ['2 <= rooms.length <= 1000', '0 <= rooms[i].length <= 1000'],
    examples: [
      { input: 'rooms = [[1],[2],[3],[]]', output: 'true' },
      { input: 'rooms = [[1,3],[3,0,1],[2],[0]]', output: 'false' },
    ],
    hints: [
      'Treat rooms as vertices and keys inside rooms[u] as directed edges u -> v.',
      'Start a BFS or DFS from room 0 using a visited set or boolean array.',
      'Return len(visited) == len(rooms).',
    ],
    approaches: {
      brute: { time: 'O(V + E)', space: 'O(V)', summary: 'Iterative BFS collecting reachable rooms in a set.' },
      better: { time: 'O(V + E)', space: 'O(V)', summary: 'Recursive DFS marking visited array.' },
      optimal: {
        time: 'O(V + E)',
        space: 'O(V)',
        summary: 'Iterative stack DFS starting at room 0 checking full vertex coverage.',
        python: `def canVisitAllRooms(rooms):
    seen = {0}
    stack = [0]
    while stack:
        u = stack.pop()
        for v in rooms[u]:
            if v not in seen:
                seen.add(v)
                stack.append(v)
    return len(seen) == len(rooms)`,
      },
    },
    company_tags: ['Google', 'Amazon', 'Microsoft'],
    interview_followup: 'What if some keys could only open a room if held simultaneously in pairs?',
    function_name: 'canVisitAllRooms',
    params: [{ name: 'rooms', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'Linear chain', inputDisplay: '[[1],[2],[3],[]]', args: [[[1], [2], [3], []]], expected: true },
      { id: 't2', label: 'Room 2 unreachable', inputDisplay: '[[1,3],[3,0,1],[2],[0]]', args: [[[1, 3], [3, 0, 1], [2], [0]]], expected: false, isHidden: true },
      { id: 't3', label: 'Single room', inputDisplay: '[[]]', args: [[[]]], expected: true, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w9-17',
    week_number: 9,
    title: 'Walls and Gates',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Multi-Source Grid BFS',
    pattern_trigger: 'Nearest distance from any gate (0) to every room (INF) -> Enqueue all gates simultaneously at distance 0 and expand level-by-level.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Multi-source BFS guarantees the first wave arriving at any INF room is strictly the shortest distance to its nearest gate.',
    description: 'Given an m x n grid rooms initialized with -1 (wall), 0 (gate), or 2147483647 (INF, empty room), fill each empty room with the distance to its nearest gate (leaving INF if unreachable) and return the updated grid.',
    constraints: ['1 <= m, n <= 250'],
    examples: [
      {
        input: '[[INF,-1,0,INF],[INF,INF,INF,-1],[INF,-1,INF,-1],[0,-1,INF,INF]]',
        output: '[[3,-1,0,1],[2,2,1,-1],[1,-1,2,-1],[0,-1,3,4]]',
      },
    ],
    hints: [
      'Running BFS outward from each INF room repeats work and becomes O(M^2 * N^2).',
      'Instead invert the search: enqueue ALL gate cells (value == 0) at once.',
      'Only relax neighbors equal to INF (2147483647), setting dist + 1.',
    ],
    approaches: {
      brute: { time: 'O((M*N)^2)', space: 'O(M*N)', summary: 'Run separate BFS from each empty INF cell.' },
      better: { time: 'O(K * M * N)', space: 'O(M*N)', summary: 'Run BFS from each gate maintaining minimum distance.' },
      optimal: {
        time: 'O(M * N)',
        space: 'O(M * N)',
        summary: 'Single multi-source BFS seeded with all gates simultaneously.',
        python: `from collections import deque

def wallsAndGates(rooms):
    INF = 2147483647
    m, n = len(rooms), len(rooms[0])
    grid = [row[:] for row in rooms]
    q = deque()
    for r in range(m):
        for c in range(n):
            if grid[r][c] == 0:
                q.append((r, c))
    while q:
        r, c = q.popleft()
        d = grid[r][c] + 1
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < m and 0 <= nc < n and grid[nr][nc] == INF:
                grid[nr][nc] = d
                q.append((nr, nc))
    return grid`,
      },
    },
    company_tags: ['Meta', 'Google', 'Amazon', 'Uber'],
    interview_followup: 'How is this pattern identical to 01 Matrix and Rotting Oranges?',
    function_name: 'wallsAndGates',
    params: [{ name: 'rooms', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'vector<vector<int>>', java: 'int[][]' },
    test_cases: [
      {
        id: 't1',
        label: '4x4 rooms',
        inputDisplay: '4x4 INF/gates grid',
        args: [[[2147483647, -1, 0, 2147483647], [2147483647, 2147483647, 2147483647, -1], [2147483647, -1, 2147483647, -1], [0, -1, 2147483647, 2147483647]]],
        expected: [[3, -1, 0, 1], [2, 2, 1, -1], [1, -1, 2, -1], [0, -1, 3, 4]],
      },
      { id: 't2', label: 'All walls', inputDisplay: '[[-1]]', args: [[[-1]]], expected: [[-1]], isHidden: true },
      { id: 't3', label: 'Single gate', inputDisplay: '[[0,INF],[-1,INF]]', args: [[[0, 2147483647], [-1, 2147483647]]], expected: [[0, 1], [-1, 2]], isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w9-18',
    week_number: 9,
    title: 'Count Sub Islands',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Synchronized Grid Flood-Fill',
    pattern_trigger: 'Island in grid2 fully covered by land in grid1 -> Flood-fill every full grid2 component; never short-circuit traversal.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Returning early when grid1[r][c] == 0 would leave half an island unvisited and miscount the remainder later.',
    description: 'Given two m x n binary matrices grid1 and grid2 (1 = land, 0 = water), return the number of islands in grid2 that are sub-islands (every cell in the grid2 island also has 1 in grid1).',
    constraints: ['1 <= m, n <= 500'],
    examples: [
      { input: '5x5 grid1, grid2', output: '3' },
    ],
    hints: [
      'Traverse each unvisited land cell (grid2[r][c] == 1).',
      'Always visit the ENTIRE connected component in grid2 so no leftover cells start fake sub-islands.',
      'Track ok = ok and (grid1[nr][nc] == 1) across all cells of that component.',
    ],
    approaches: {
      brute: { time: 'O(M * N)', space: 'O(M * N)', summary: 'Collect component cell lists in grid2, then verify grid1.' },
      better: { time: 'O(M * N)', space: 'O(M * N)', summary: 'DFS clearing non-sub-islands first, then counting remaining.' },
      optimal: {
        time: 'O(M * N)',
        space: 'O(M * N)',
        summary: 'Single-pass flood-fill verifying grid1[r][c] == 1 across full component.',
        python: `from collections import deque

def countSubIslands(grid1, grid2):
    m, n = len(grid1), len(grid1[0])
    seen = [[False] * n for _ in range(m)]
    ans = 0
    for r in range(m):
        for c in range(n):
            if grid2[r][c] == 1 and not seen[r][c]:
                seen[r][c] = True
                q = deque([(r, c)])
                ok = True
                while q:
                    cr, cc = q.popleft()
                    if grid1[cr][cc] == 0:
                        ok = False
                    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nr, nc = cr + dr, cc + dc
                        if 0 <= nr < m and 0 <= nc < n and grid2[nr][nc] == 1 and not seen[nr][nc]:
                            seen[nr][nc] = True
                            q.append((nr, nc))
                if ok:
                    ans += 1
    return ans`,
      },
    },
    company_tags: ['Google', 'Twitter', 'Amazon'],
    interview_followup: 'Why must you avoid returning False immediately when encountering a cell where grid1[r][c] == 0?',
    function_name: 'countSubIslands',
    params: [
      { name: 'grid1', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
      { name: 'grid2', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      {
        id: 't1',
        label: '3 sub-islands',
        inputDisplay: '5x5 two-grid test',
        args: [
          [[1, 1, 1, 0, 0], [0, 1, 1, 1, 1], [0, 0, 0, 0, 0], [1, 0, 0, 0, 0], [1, 1, 0, 1, 1]],
          [[1, 1, 1, 0, 0], [0, 0, 1, 1, 1], [0, 1, 0, 0, 0], [1, 0, 1, 1, 0], [0, 1, 0, 1, 0]],
        ],
        expected: 3,
      },
      {
        id: 't2',
        label: '2 corner sub-islands',
        inputDisplay: '5x5 bridge case',
        args: [
          [[1, 0, 1, 0, 1], [1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [1, 1, 1, 1, 1], [1, 0, 1, 0, 1]],
          [[0, 0, 0, 0, 0], [1, 1, 1, 1, 1], [0, 1, 0, 1, 0], [0, 1, 0, 1, 0], [1, 0, 0, 0, 1]],
        ],
        expected: 2,
        isHidden: true,
      },
      {
        id: 't3',
        label: 'None valid',
        inputDisplay: '2x2 overlap failure',
        args: [[[1, 1], [0, 0]], [[1, 1], [1, 0]]],
        expected: 0,
        isHidden: true,
      },
    ],
  },
  {
    problem_id: 'dsa-w9-19',
    week_number: 9,
    title: 'Open the Lock',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Implicit State-Space BFS',
    pattern_trigger: 'Minimum moves on 4-wheel lock avoiding deadends -> Run BFS from "0000" generating 8 +/-1 single-wheel neighbors.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Each 4-digit lock state is a vertex in a 10^4-state graph; level-by-level BFS finds the minimum dial turns.',
    description: 'A 4-wheel lock starts at "0000". Each move rotates one wheel one slot (+1 or -1 wrapping around 0..9). Given forbidden deadends and target, return minimum turns to reach target or -1 if impossible.',
    constraints: ['1 <= deadends.length <= 500', 'target.length == 4'],
    examples: [
      { input: 'deadends = ["0201","0101","0102","1212","2002"], target = "0202"', output: '6' },
      { input: 'deadends = ["8888"], target = "0009"', output: '1' },
    ],
    hints: [
      'Check early if "0000" itself is inside deadends.',
      'Pre-populate seen with deadends to skip them identically to visited states.',
      'For each of 4 wheel indices, branch +1 mod 10 and -1 mod 10.',
    ],
    approaches: {
      brute: { time: 'O(10^4)', space: 'O(10^4)', summary: 'Standard single-source BFS over all 4-digit combinations.' },
      better: { time: 'O(10^4)', space: 'O(10^4)', summary: 'BFS initializing visited set with deadends.' },
      optimal: {
        time: 'O(10^4) / faster Bidirectional',
        space: 'O(10^4)',
        summary: 'Bidirectional BFS expanding the smaller frontier between start and target.',
        python: `from collections import deque

def openLock(deadends, target):
    dead = set(deadends)
    if '0000' in dead:
        return -1
    if target == '0000':
        return 0
    seen = set(dead)
    seen.add('0000')
    q = deque([('0000', 0)])
    while q:
        state, steps = q.popleft()
        for i in range(4):
            d = int(state[i])
            for delta in (-1, 1):
                nd = (d + delta) % 10
                nxt = state[:i] + str(nd) + state[i + 1:]
                if nxt == target:
                    return steps + 1
                if nxt not in seen:
                    seen.add(nxt)
                    q.append((nxt, steps + 1))
    return -1`,
      },
    },
    company_tags: ['Google', 'Uber', 'Amazon'],
    interview_followup: 'How much search space does Bidirectional BFS save compared to unidirectional BFS?',
    function_name: 'openLock',
    params: [
      { name: 'deadends', cppType: 'vector<string>&', javaType: 'String[]' },
      { name: 'target', cppType: 'string', javaType: 'String' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '6 turns', inputDisplay: '["0201",...], "0202"', args: [['0201', '0101', '0102', '1212', '2002'], '0202'], expected: 6 },
      { id: 't2', label: '1 turn wrap', inputDisplay: '["8888"], "0009"', args: [['8888'], '0009'], expected: 1, isHidden: true },
      { id: 't3', label: 'Blocked start', inputDisplay: '["0000"], "8888"', args: [['0000'], '8888'], expected: -1, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w9-20',
    week_number: 9,
    title: 'Snakes and Ladders',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Boustrophedon Coordinate Mapping + BFS',
    pattern_trigger: 'Minimum die rolls with teleports -> Map square 1..n^2 to (row, col) and run BFS taking at most 1 snake/ladder per move.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Mark squares visited rather than re-following chains; each die roll takes at most one board[r][c] warp immediately on arrival.',
    description: 'Given an n x n Boustrophedon board labeled 1 to n^2 from bottom-left alternating directions per row, return the fewest 6-sided die rolls needed to reach square n^2 from square 1, or -1 if impossible.',
    constraints: ['2 <= n <= 20', 'board[i][j] is -1 or in [1, n^2]'],
    examples: [
      { input: '6x6 board with ladder 2->15 and 14->35', output: '4' },
      { input: '[[-1,-1],[-1,3]]', output: '1' },
    ],
    hints: [
      'Convert 0-based square idx = s - 1: rowFromBottom = idx // n, row = n - 1 - rowFromBottom.',
      'If rowFromBottom is odd, reverse column: col = n - 1 - (idx % n).',
      'On rolling next_s = s + 1..min(s + 6, n^2), follow board[r][c] once if != -1 before enqueueing.',
    ],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(N^2)', summary: 'Build explicit adjacency list then run unweighted shortest path.' },
      better: { time: 'O(N^2)', space: 'O(N^2)', summary: 'Direct BFS computing (r, c) coordinate mapping on the fly.' },
      optimal: {
        time: 'O(N^2)',
        space: 'O(N^2)',
        summary: 'Shortest-path BFS over squares 1..N^2 with Boustrophedon coordinate conversion.',
        python: `from collections import deque

def snakesAndLadders(board):
    n = len(board)
    target = n * n

    def coords(s):
        idx = s - 1
        rb = idx // n
        c = idx % n
        if rb % 2 == 1:
            c = n - 1 - c
        return n - 1 - rb, c

    seen = {1}
    q = deque([(1, 0)])
    while q:
        s, rolls = q.popleft()
        for step in range(1, 7):
            ns = s + step
            if ns > target:
                break
            r, c = coords(ns)
            dest = board[r][c] if board[r][c] != -1 else ns
            if dest == target:
                return rolls + 1
            if dest not in seen:
                seen.add(dest)
                q.append((dest, rolls + 1))
    return -1`,
      },
    },
    company_tags: ['Amazon', 'Meta', 'Google', 'Goldman Sachs'],
    interview_followup: 'Why do you mark dest as visited rather than marking only ns?',
    function_name: 'snakesAndLadders',
    params: [{ name: 'board', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      {
        id: 't1',
        label: '6x6 classic',
        inputDisplay: '6x6 board',
        args: [[[-1, -1, -1, -1, -1, -1], [-1, -1, -1, -1, -1, -1], [-1, -1, -1, -1, -1, -1], [-1, 35, -1, -1, 13, -1], [-1, -1, -1, -1, -1, -1], [-1, 15, -1, -1, -1, -1]]],
        expected: 4,
      },
      { id: 't2', label: '2x2 ladder', inputDisplay: '[[-1,-1],[-1,3]]', args: [[[-1, -1], [-1, 3]]], expected: 1, isHidden: true },
      { id: 't3', label: 'Trapped by snakes', inputDisplay: '3x3 loop to 1', args: [[[1, -1, -1], [1, 1, 1], [-1, 1, 1]]], expected: -1, isHidden: true },
    ],
  },

  // =========================================================================
  // WEEK 10: Graphs — Shortest Path & DSU (10 Core + 10 Stretch = 20)
  // =========================================================================
  {
    problem_id: 'dsa-w10-01',
    week_number: 10,
    title: 'Network Delay Time (Dijkstra)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: "Dijkstra's Algorithm (Min-Heap)",
    pattern_trigger: 'Single-source shortest path with positive edge weights -> Min-Heap of (dist, node) + stale-entry skip.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Always check if d > dist[u]: continue to skip outdated heap entries cleanly.',
    description: 'Given times [u, v, w] (directed edge weight w), n nodes (1..n), and source k, return the minimum time for all n nodes to receive the signal, or -1.',
    constraints: ['1 <= k <= n <= 100', '0 <= w <= 100'],
    examples: [{ input: 'times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2', output: '2' }],
    hints: ["Dijkstra's Min-Heap", 'Initialize dist[1..n] = inf, dist[k] = 0.', 'Pop smallest (d, u); if d > dist[u] continue; relax edges (u->v, w).'],
    approaches: {
      brute: { time: 'O(V * E)', space: 'O(V)', summary: 'Bellman-Ford relaxation.' },
      better: { time: 'O(V^2)', space: 'O(V^2)', summary: 'Array-based Dijkstra for dense graphs.' },
      optimal: {
        time: 'O((V + E) log V)',
        space: 'O(V + E)',
        summary: 'Priority-queue Dijkstra with stale-entry skip.',
        python: `def networkDelayTime(times, n, k):\n    import heapq\n    adj = [[] for _ in range(n + 1)]\n    for u, v, w in times: adj[u].append((v, w))\n    dist = [float('inf')] * (n + 1)\n    dist[k] = 0\n    pq = [(0, k)]\n    while pq:\n        d, u = heapq.heappop(pq)\n        if d > dist[u]: continue\n        for v, w in adj[u]:\n            if d + w < dist[v]:\n                dist[v] = d + w\n                heapq.heappush(pq, (dist[v], v))\n    ans = max(dist[1:])\n    return -1 if ans == float('inf') else ans`,
      },
    },
    company_tags: ['Google', 'Amazon', 'Uber', 'Microsoft'],
    interview_followup: 'Why does Dijkstra fail when negative edge weights exist?',
    function_name: 'networkDelayTime',
    params: [
      { name: 'times', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
      { name: 'n', cppType: 'int', javaType: 'int' },
      { name: 'k', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Delay 2', inputDisplay: '[[2,1,1],[2,3,1],[3,4,1]], 4, 2', args: [[[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2], expected: 2 },
    ],
  },
  {
    problem_id: 'dsa-w10-02',
    week_number: 10,
    title: 'Redundant Connection (Union-Find / DSU)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Disjoint Set Union (Cycle Edge)',
    pattern_trigger: 'First edge creating a cycle in undirected graph -> Process edges [u, v] in order; if find(u) == find(v), return [u, v].',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Path compression + union by rank keeps find/union nearly O(1) amortized.',
    description: 'Given edges of a tree plus one extra edge (nodes 1..n), return the edge that can be removed so the resulting graph is a tree.',
    constraints: ['3 <= n <= 1000'],
    examples: [{ input: 'edges = [[1,2],[1,3],[2,3]]', output: '[2,3]' }],
    hints: ['Union-Find (DSU)', 'Implement find(x) with path compression.', 'For each [u, v], if find(u) == find(v) return [u, v]; else union(u, v).'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(N)', summary: 'DFS check reachability before adding each edge.' },
      better: { time: 'O(N * α(N))', space: 'O(N)', summary: 'DSU with path compression and union by rank.' },
      optimal: {
        time: 'O(N * α(N))',
        space: 'O(N)',
        summary: 'DSU cycle edge detection.',
        python: `def findRedundantConnection(edges):\n    n = len(edges)\n    parent = list(range(n + 1))\n    def find(x):\n        while parent[x] != x:\n            parent[x] = parent[parent[x]]\n            x = parent[x]\n        return x\n    for u, v in edges:\n        pu, pv = find(u), find(v)\n        if pu == pv: return [u, v]\n        parent[pu] = pv\n    return []`,
      },
    },
    company_tags: ['Google', 'Amazon', 'Flipkart', 'Microsoft'],
    interview_followup: 'How do you handle Redundant Connection II on a DIRECTED tree?',
    function_name: 'findRedundantConnection',
    params: [{ name: 'edges', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      { id: 't1', label: 'Triangle', inputDisplay: '[[1,2],[1,3],[2,3]]', args: [[[1, 2], [1, 3], [2, 3]]], expected: [2, 3] },
    ],
  },
  {
    problem_id: 'dsa-w10-03',
    week_number: 10,
    title: 'Cheapest Flights Within K Stops',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Bounded Bellman-Ford / State BFS',
    pattern_trigger: 'Shortest path with at most K stops -> Run K+1 Bellman-Ford relaxation rounds using prevDist copy (avoids cascading within same round).',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Cloning dist before each of the K+1 rounds guarantees paths use at most i edges after round i.',
    description: 'Find the cheapest price from src to dst with at most k stops (-1 if none).',
    constraints: ['1 <= n <= 100', '0 <= k < n'],
    examples: [{ input: 'n = 4, flights = [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]], src = 0, dst = 3, k = 1', output: '700' }],
    hints: ['K+1 Rounds of Bellman-Ford', 'Start dist[src] = 0.', 'In each of k+1 iterations, read from prev = dist[:] and relax into dist[].'],
    approaches: {
      brute: { time: 'O(V^K)', space: 'O(K)', summary: 'Pruned DFS.' },
      better: { time: 'O(E * K)', space: 'O(V)', summary: 'K+1 rounds Bellman-Ford with prev-round snapshot.' },
      optimal: { time: 'O((V + E) * K)', space: 'O(V)', summary: 'Level-bounded BFS / K+1 Bellman-Ford.' },
    },
    company_tags: ['Amazon', 'Airbnb', 'Uber', 'Flipkart'],
    interview_followup: 'Why does naive Dijkstra without tracking stops in the state fail here?',
    function_name: 'findCheapestPrice',
    params: [
      { name: 'n', cppType: 'int', javaType: 'int' },
      { name: 'flights', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
      { name: 'src', cppType: 'int', javaType: 'int' },
      { name: 'dst', cppType: 'int', javaType: 'int' },
      { name: 'k', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'k=1 -> 700', inputDisplay: '4 nodes, k=1', args: [4, [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], 0, 3, 1], expected: 700 },
    ],
  },
  {
    problem_id: 'dsa-w10-04',
    week_number: 10,
    title: 'Path With Minimum Effort (Grid Dijkstra)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Grid Dijkstra (Minimax Edge)',
    pattern_trigger: 'Minimize maximum step |h[u] - h[v]| from (0,0) to (R-1,C-1) -> Dijkstra relaxing with max(curEffort, absDiff).',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Any monotonic path cost function like max-edge-so-far satisfies Dijkstra optimal substructure.',
    description: 'Given heights 2D array, return the minimum effort (max absolute height difference between consecutive cells) required to travel from top-left to bottom-right.',
    constraints: ['1 <= rows, cols <= 100'],
    examples: [{ input: 'heights = [[1,2,2],[3,8,2],[5,3,5]]', output: '2' }],
    hints: ['Grid Dijkstra', 'Use Min-Heap of (effort, r, c).', 'newEffort = max(effort, abs(heights[nr][nc] - heights[r][c])).'],
    approaches: {
      brute: { time: 'O(R*C log(maxH))', space: 'O(R*C)', summary: 'Binary search effort + BFS reachability.' },
      better: { time: 'O(R*C log(R*C))', space: 'O(R*C)', summary: 'Dijkstra over grid.' },
      optimal: { time: 'O(R*C log(R*C))', space: 'O(R*C)', summary: 'Min-Heap Dijkstra stopping as soon as (R-1, C-1) is popped.' },
    },
    company_tags: ['Google', 'Amazon', 'DE Shaw'],
    interview_followup: 'Compare Binary Search + BFS vs Grid Dijkstra.',
    function_name: 'minimumEffortPath',
    params: [{ name: 'heights', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Effort 2', inputDisplay: '[[1,2,2],[3,8,2],[5,3,5]]', args: [[[1, 2, 2], [3, 8, 2], [5, 3, 5]]], expected: 2 },
    ],
  },
  {
    problem_id: 'dsa-w10-05',
    week_number: 10,
    title: 'Min Cost to Connect All Points (MST)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: "Minimum Spanning Tree (Prim's / Kruskal's)",
    pattern_trigger: 'Connect all N points with minimum Manhattan edge sum -> Prim O(N^2) dense MST or Kruskal + DSU.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Because the complete graph has N^2 edges, array-based Prim runs in O(N^2) time and O(N) space without building all edges.',
    description: 'Given points [x, y], return the minimum cost (Manhattan distance |x1-x2| + |y1-y2|) to make all points connected.',
    constraints: ['1 <= points.length <= 1000'],
    examples: [{ input: 'points = [[0,0],[2,2],[3,10],[5,2],[7,0]]', output: '20' }],
    hints: ["Prim's O(N^2) MST", 'Maintain minDist[i] to current MST and visited[i].', 'Pick unvisited min node u, add minDist[u] to cost, update neighbors.'],
    approaches: {
      brute: { time: 'O(N^2 log N)', space: 'O(N^2)', summary: "Generate all N^2 edges, sort, run Kruskal's DSU." },
      better: { time: 'O(N^2 log N)', space: 'O(N^2)', summary: 'Heap-based Prim.' },
      optimal: { time: 'O(N^2)', space: 'O(N)', summary: "Dense Prim's algorithm using minDist[] array." },
    },
    company_tags: ['Amazon', 'Google', 'Microsoft'],
    interview_followup: 'Why is array-based Prim faster and lower-memory than Kruskal on a dense complete graph?',
    function_name: 'minCostConnectPoints',
    params: [{ name: 'points', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Cost 20', inputDisplay: '5 points', args: [[[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]]], expected: 20 },
    ],
  },
  {
    problem_id: 'dsa-w10-06',
    week_number: 10,
    title: 'Number of Operations to Make Network Connected',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'DSU Connected Components',
    pattern_trigger: 'Rewire redundant cables to connect C components -> Possible iff edges >= n - 1; answer is (components - 1).',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Any spanning tree of n nodes needs n - 1 edges; excess edges can always bridge remaining components.',
    description: 'Given n computers and connections [a, b], return minimum cable moves to connect all computers, or -1 if impossible.',
    constraints: ['1 <= n <= 10^5'],
    examples: [{ input: 'n = 4, connections = [[0,1],[0,2],[1,2]]', output: '1' }],
    hints: ['DSU Component Count', 'If len(connections) < n - 1 return -1.', 'Count components via DSU (start at n, decrement on successful union); return components - 1.'],
    approaches: {
      brute: { time: 'O(V + E)', space: 'O(V + E)', summary: 'Adjacency list DFS.' },
      better: { time: 'O(V + E * α(V))', space: 'O(V)', summary: 'DSU counting disjoint components.' },
      optimal: { time: 'O(E * α(V))', space: 'O(V)', summary: 'DSU component merge counter.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Paytm'],
    interview_followup: 'Why do we NOT even need to track which specific edges are redundant?',
    function_name: 'makeConnected',
    params: [
      { name: 'n', cppType: 'int', javaType: 'int' },
      { name: 'connections', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '1 op', inputDisplay: '4, [[0,1],[0,2],[1,2]]', args: [4, [[0, 1], [0, 2], [1, 2]]], expected: 1 },
      { id: 't2', label: 'Not enough', inputDisplay: '6, [[0,1],[0,2],[0,3],[1,2]]', args: [6, [[0, 1], [0, 2], [0, 3], [1, 2]]], expected: -1, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w10-07',
    week_number: 10,
    title: 'Accounts Merge (DSU on Strings)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'DSU Mapping Emails -> Account Index',
    pattern_trigger: 'Merge accounts sharing any email -> Map each email to first account index seen; union current index on collision.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Unioning account indices instead of string objects keeps DSU clean and fast.',
    description: 'Given accounts [name, email1, email2, ...], merge accounts sharing common emails and return sorted lists [name, sorted emails...] sorted by first email.',
    constraints: ['1 <= accounts.length <= 1000'],
    examples: [{ input: '[["John","j1@m","j2@m"],["John","j1@m","j3@m"],["Mary","m@m"]]', output: '[["John","j1@m","j2@m","j3@m"],["Mary","m@m"]]' }],
    hints: ['DSU over Account IDs', 'emailToAcc[email] -> first acc index.', 'On duplicate email, union(accIdx, emailToAcc[email]); group emails by find(accIdx).'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(N)', summary: 'Pairwise set intersection.' },
      better: { time: 'O(NK log NK)', space: 'O(NK)', summary: 'Email graph DFS.' },
      optimal: { time: 'O(NK log NK)', space: 'O(NK)', summary: 'DSU over account indices + email grouping.' },
    },
    company_tags: ['Facebook', 'Google', 'Amazon', 'Uber'],
    interview_followup: 'How do you handle two different people having the same name?',
    function_name: 'accountsMerge',
    params: [{ name: 'accounts', cppType: 'vector<vector<string>>&', javaType: 'List<List<String>>' }],
    returnType: { cpp: 'vector<vector<string>>', java: 'List<List<String>>' },
    test_cases: [
      {
        id: 't1',
        label: 'Merge John',
        inputDisplay: '3 accounts',
        args: [[['John', 'j1@m', 'j2@m'], ['John', 'j1@m', 'j3@m'], ['Mary', 'm@m']]],
        expected: [['John', 'j1@m', 'j2@m', 'j3@m'], ['Mary', 'm@m']],
      },
    ],
  },
  {
    problem_id: 'dsa-w10-08',
    week_number: 10,
    title: 'Find the City With Smallest Neighbors at Threshold',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Floyd-Warshall All-Pairs Shortest Path',
    pattern_trigger: 'All-pairs shortest paths with N <= 100 -> Floyd-Warshall k-i-j triple loop.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Remember the intermediate vertex k MUST be the outermost loop in Floyd-Warshall.',
    description: 'Return the city with the smallest number of cities reachable with distance <= distanceThreshold (break ties by largest city index).',
    constraints: ['2 <= n <= 100'],
    examples: [{ input: 'n = 4, edges = [[0,1,3],[1,2,1],[1,3,4],[2,3,1]], distanceThreshold = 4', output: '3' }],
    hints: ['Floyd-Warshall', 'Initialize dist[i][i] = 0 and edge weights.', 'Loop k, then i, then j: dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]).'],
    approaches: {
      brute: { time: 'O(N * E log N)', space: 'O(N + E)', summary: 'Run Dijkstra from every node.' },
      better: { time: 'O(N^3)', space: 'O(N^2)', summary: 'Floyd-Warshall.' },
      optimal: { time: 'O(N^3)', space: 'O(N^2)', summary: 'Floyd-Warshall + tie-break scan.' },
    },
    company_tags: ['Amazon', 'Google', 'Goldman Sachs'],
    interview_followup: 'Why does putting k inside i and j produce wrong shortest paths?',
    function_name: 'findTheCity',
    params: [
      { name: 'n', cppType: 'int', javaType: 'int' },
      { name: 'edges', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
      { name: 'distanceThreshold', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'City 3', inputDisplay: '4, 4 edges, thresh=4', args: [4, [[0, 1, 3], [1, 2, 1], [1, 3, 4], [2, 3, 1]], 4], expected: 3 },
    ],
  },
  {
    problem_id: 'dsa-w10-09',
    week_number: 10,
    title: 'Satisfiability of Equality Equations',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'DSU Equivalence Classes',
    pattern_trigger: 'Process == constraints first with DSU, then verify != constraints have find(a) != find(b).',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Two-pass DSU over 26 lowercase variables separates merging from contradiction checking.',
    description: 'Given equations like ["a==b","b!=a"], return true if it is possible to assign integers to variables to satisfy all equations.',
    constraints: ['1 <= equations.length <= 500'],
    examples: [{ input: 'equations = ["a==b","b!=a"]', output: 'false' }, { input: 'equations = ["b==a","a==b"]', output: 'true' }],
    hints: ['Two-Pass DSU (26 vars)', 'Pass 1: union all "x==y".', 'Pass 2: for "x!=y", return false if find(x) == find(y).'],
    approaches: {
      brute: { time: 'O(N * 26)', space: 'O(26)', summary: 'Graph BFS component coloring.' },
      better: { time: 'O(N)', space: 'O(1)', summary: 'DSU over 26 alphabet nodes.' },
      optimal: { time: 'O(N * α(26))', space: 'O(1)', summary: 'Two-pass 26-element DSU.' },
    },
    company_tags: ['Google', 'Facebook', 'Amazon'],
    interview_followup: 'What if variables can be arbitrary strings instead of single letters?',
    function_name: 'equationsPossible',
    params: [{ name: 'equations', cppType: 'vector<string>&', javaType: 'String[]' }],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'Contradiction', inputDisplay: '["a==b","b!=a"]', args: [['a==b', 'b!=a']], expected: false },
      { id: 't2', label: 'Consistent', inputDisplay: '["b==a","a==b"]', args: [['b==a', 'a==b']], expected: true, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w10-10',
    week_number: 10,
    title: 'Shortest Path in Weighted Undirected Graph (Path Recovery)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Dijkstra + Parent Pointer Reconstruction',
    pattern_trigger: 'Return actual shortest path nodes, not just distance -> Store parent[v] = u whenever dist[v] relaxes.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Walking backward from target via parent[] and reversing reconstructs the path in O(V).',
    description: 'Given n (nodes 1..n) and weighted undirected edges [u, v, w], return the shortest path node list from 1 to n (or [-1] if unreachable).',
    constraints: ['2 <= n <= 10^4'],
    examples: [{ input: 'n = 5, edges = [[1,2,2],[2,5,5],[2,3,4],[1,4,1],[4,3,3],[3,5,1]]', output: '[1,4,3,5]' }],
    hints: ['Dijkstra + parent[] Array', 'Set parent[v] = u on relaxation.', 'Backtrack cur = n until cur == 1, reverse path.'],
    approaches: {
      brute: { time: 'O(V!)', space: 'O(V)', summary: 'Backtrack all simple paths.' },
      better: { time: 'O((V+E) log V)', space: 'O(V+E)', summary: 'Dijkstra storing full path in heap (memory heavy).' },
      optimal: { time: 'O((V + E) log V)', space: 'O(V + E)', summary: 'Dijkstra with parent[] backtracking.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Flipkart'],
    interview_followup: 'How do you break ties for the lexicographically smallest shortest path?',
    function_name: 'shortestPath',
    params: [
      { name: 'n', cppType: 'int', javaType: 'int' },
      { name: 'edges', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
    ],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      { id: 't1', label: '1->4->3->5', inputDisplay: 'n=5, 6 edges', args: [5, [[1, 2, 2], [2, 5, 5], [2, 3, 4], [1, 4, 1], [4, 3, 3], [3, 5, 1]]], expected: [1, 4, 3, 5] },
    ],
  },
  // Week 10 Stretch (5)
  {
    problem_id: 'dsa-w10-11',
    week_number: 10,
    title: 'Swim in Rising Water (Binary Search / Dijkstra)',
    difficulty: 'Hard',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Grid Dijkstra (Minimax Path)',
    pattern_trigger: 'Minimum time t to swim (0,0)->(n-1,n-1) -> Dijkstra minimizing max elevation on path.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Identical minimax structure to Path With Minimum Effort.',
    description: 'Given an n x n elevation grid, return the least time until you can reach (n-1, n-1) starting from (0, 0).',
    constraints: ['1 <= n <= 50'],
    examples: [{ input: 'grid = [[0,2],[1,3]]', output: '3' }],
    hints: ['Min-Heap Dijkstra', 'Start heap with (grid[0][0], 0, 0).', 'Push max(t, grid[nr][nc]) for unvisited neighbors.'],
    approaches: {
      brute: { time: 'O(N^2 log N)', space: 'O(N^2)', summary: 'Binary search t + BFS.' },
      better: { time: 'O(N^2 log N)', space: 'O(N^2)', summary: 'DSU adding cells in sorted elevation order.' },
      optimal: { time: 'O(N^2 log N)', space: 'O(N^2)', summary: 'Priority queue Dijkstra.' },
    },
    company_tags: ['Google', 'Amazon', 'Uber'],
    interview_followup: 'Explain the sorted-elevation DSU solution.',
    function_name: 'swimInWater',
    params: [{ name: 'grid', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '2x2 -> 3', inputDisplay: '[[0,2],[1,3]]', args: [[[0, 2], [1, 3]]], expected: 3 },
    ],
  },
  {
    problem_id: 'dsa-w10-12',
    week_number: 10,
    title: 'Number of Ways to Arrive at Destination',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Dijkstra + Path Counting DP',
    pattern_trigger: 'Count shortest paths modulo 10^9+7 -> When d + w < dist[v]: ways[v] = ways[u]; when d + w == dist[v]: ways[v] += ways[u].',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Because edge weights are positive, Dijkstra pops vertices in increasing distance order, forming a shortest-path DAG.',
    description: 'Return the number of ways you can arrive at intersection n-1 from 0 in the shortest amount of time modulo 10^9 + 7.',
    constraints: ['1 <= n <= 200'],
    examples: [{ input: 'n = 7, roads = [[0,6,7],[0,1,2],[1,2,3],[1,3,3],[6,3,3],[3,5,1],[6,5,1],[2,5,1],[0,4,5],[4,6,2]]', output: '4' }],
    hints: ['Dijkstra with ways[]', 'ways[0] = 1.', 'On strict improvement set ways[v] = ways[u]; on tie add ways[u] mod 1e9+7.'],
    approaches: {
      brute: { time: 'O(V!)', space: 'O(V)', summary: 'DFS all paths.' },
      better: { time: 'O((V+E) log V)', space: 'O(V+E)', summary: 'Dijkstra updating dist[] and ways[] simultaneously.' },
      optimal: { time: 'O((V + E) log V)', space: 'O(V + E)', summary: 'Dijkstra DAG DP counting.' },
    },
    company_tags: ['Google', 'Amazon', 'Flipkart'],
    interview_followup: 'What happens if 0-weight edges are allowed?',
    function_name: 'countPaths',
    params: [
      { name: 'n', cppType: 'int', javaType: 'int' },
      { name: 'roads', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '4 ways', inputDisplay: 'n=7, 10 roads', args: [7, [[0, 6, 7], [0, 1, 2], [1, 2, 3], [1, 3, 3], [6, 3, 3], [3, 5, 1], [6, 5, 1], [2, 5, 1], [0, 4, 5], [4, 6, 2]]], expected: 4 },
    ],
  },
  {
    problem_id: 'dsa-w10-13',
    week_number: 10,
    title: 'Critical Connections (Tarjan Bridges)',
    difficulty: 'Hard',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: "Tarjan's Low-Link DFS",
    pattern_trigger: 'Find bridges in undirected graph -> Edge (u, v) is a bridge iff low[v] > tin[u].',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'low[v] tracks the earliest discovery timestamp reachable from v subtree without reusing edge (u, v).',
    description: 'Return all critical connections (bridges) in the network sorted lexicographically.',
    constraints: ['2 <= n <= 10^5'],
    examples: [{ input: 'n = 4, connections = [[0,1],[1,2],[2,0],[1,3]]', output: '[[1,3]]' }],
    hints: ["Tarjan's Bridge Algorithm", 'Track tin[u] and low[u] during DFS.', 'On tree edge u->v, if low[v] > tin[u], [min(u,v), max(u,v)] is a bridge.'],
    approaches: {
      brute: { time: 'O(E * (V + E))', space: 'O(V + E)', summary: 'Remove each edge and check connectivity.' },
      better: { time: 'O(V + E)', space: 'O(V + E)', summary: "Tarjan's single-DFS bridge detection." },
      optimal: { time: 'O(V + E)', space: 'O(V + E)', summary: "Tarjan's tin/low DFS." },
    },
    company_tags: ['Amazon', 'Google', 'Microsoft'],
    interview_followup: 'What changes to find Articulation Points instead of Bridges?',
    function_name: 'criticalConnections',
    params: [
      { name: 'n', cppType: 'int', javaType: 'int' },
      { name: 'connections', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
    ],
    returnType: { cpp: 'vector<vector<int>>', java: 'List<List<Integer>>' },
    test_cases: [
      { id: 't1', label: 'Bridge [1,3]', inputDisplay: '4, [[0,1],[1,2],[2,0],[1,3]]', args: [4, [[0, 1], [1, 2], [2, 0], [1, 3]]], expected: [[1, 3]] },
    ],
  },
  {
    problem_id: 'dsa-w10-14',
    week_number: 10,
    title: 'Making A Large Island (DSU Component Sizes)',
    difficulty: 'Hard',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Component Coloring / DSU + Flip',
    pattern_trigger: 'Flip at most one 0 to 1 to maximize island size -> Precompute size of each island ID, then check unique neighbor IDs around each 0.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Deduplicate neighbor island IDs with a small set so you never double-count the same island twice.',
    description: 'Given an n x n binary matrix grid, you are allowed to change at most one 0 to be 1. Return the size of the largest island possible.',
    constraints: ['1 <= n <= 500'],
    examples: [{ input: 'grid = [[1,0],[0,1]]', output: '3' }],
    hints: ['Component Labeling + Size Map', 'Label each island with ID >= 2 and store area[id].', 'For each 0 cell, sum 1 + unique neighbor area[id].'],
    approaches: {
      brute: { time: 'O(N^4)', space: 'O(N^2)', summary: 'Flip each 0 and run full DFS.' },
      better: { time: 'O(N^2)', space: 'O(N^2)', summary: 'Label components + test every 0 cell.' },
      optimal: { time: 'O(N^2)', space: 'O(N^2)', summary: 'Component ID coloring + 4-neighbor unique set.' },
    },
    company_tags: ['Facebook', 'Google', 'Amazon'],
    interview_followup: 'What edge case occurs if the entire grid is already all 1s?',
    function_name: 'largestIsland',
    params: [{ name: 'grid', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '2x2 -> 3', inputDisplay: '[[1,0],[0,1]]', args: [[[1, 0], [0, 1]]], expected: 3 },
    ],
  },
  {
    problem_id: 'dsa-w10-15',
    week_number: 10,
    title: 'Most Stones Removed with Same Row or Column',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Bipartite Row-Col DSU',
    pattern_trigger: 'Stones sharing row or col belong to same component -> Union row r with col (c + 10001) in DSU; max removed = N - components.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'In any connected component of size S, you can always remove S - 1 stones leaving 1 survivor.',
    description: 'Given stones at integer coordinates [r, c], a stone can be removed if it shares a row or column with another stone. Return the largest number of stones that can be removed.',
    constraints: ['1 <= stones.length <= 1000'],
    examples: [{ input: 'stones = [[0,0],[0,1],[1,0],[1,2],[2,1],[2,2]]', output: '5' }],
    hints: ['Row-Column DSU', 'Offset columns by +10001 (or ~c) so rows and cols do not collide.', 'Union row and col for each stone; answer = len(stones) - uniqueRoots.'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(N)', summary: 'Build explicit graph of N stones and DFS.' },
      better: { time: 'O(N * α(N))', space: 'O(N)', summary: 'DSU over row and offset-column nodes.' },
      optimal: { time: 'O(N * α(N))', space: 'O(N)', summary: 'Row-Column DSU component counting.' },
    },
    company_tags: ['Google', 'Amazon', 'Uber'],
    interview_followup: 'Why can you ALWAYS reduce any connected component down to exactly 1 stone?',
    function_name: 'removeStones',
    params: [{ name: 'stones', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Remove 5', inputDisplay: '6 stones', args: [[[0, 0], [0, 1], [1, 0], [1, 2], [2, 1], [2, 2]]], expected: 5 },
    ],
  },
  {
    problem_id: 'dsa-w10-16',
    week_number: 10,
    title: 'Path with Maximum Probability',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Modified Max-Heap Dijkstra',
    pattern_trigger: 'Maximize product of edge weights in [0, 1] -> Run Dijkstra with max-heap multiplying probabilities.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Because multiplying probabilities in [0, 1] never increases path value, greedy max-heap expansion remains optimal just like positive-weight Dijkstra.',
    description: 'Given an undirected weighted graph of n nodes (edges[i] = [u, v] with traversal probability succProb[i]), return the maximum probability of reaching end from start, or 0.0 if unreachable.',
    constraints: ['2 <= n <= 10^4', '0 <= succProb[i] <= 1'],
    examples: [
      { input: 'n = 3, edges = [[0,1],[1,2],[0,2]], succProb = [0.5,0.5,0.2], start = 0, end = 2', output: '0.25' },
      { input: 'n = 3, edges = [[0,1],[1,2],[0,2]], succProb = [0.5,0.5,0.3], start = 0, end = 2', output: '0.3' },
    ],
    hints: [
      'Probability along a path is the product of edge probabilities.',
      'Push (-prob, node) into a Python min-heap to pop the highest current probability first.',
      'Once target node end is popped, immediately return its probability.',
    ],
    approaches: {
      brute: { time: 'O(N * E)', space: 'O(N)', summary: 'Bellman-Ford relaxing probability product V-1 times.' },
      better: { time: 'O(N * E) avg', space: 'O(N + E)', summary: 'SPFA queue relaxing neighbors when prob improves.' },
      optimal: {
        time: 'O((V + E) log V)',
        space: 'O(V + E)',
        summary: 'Max-heap Dijkstra relaxing prob[v] = max(prob[v], prob[u] * w).',
        python: `import heapq

def maxProbability(n, edges, succProb, start, end):
    adj = [[] for _ in range(n)]
    for (u, v), p in zip(edges, succProb):
        adj[u].append((v, p))
        adj[v].append((u, p))
    best = [0.0] * n
    best[start] = 1.0
    pq = [(-1.0, start)]
    while pq:
        neg_p, u = heapq.heappop(pq)
        p = -neg_p
        if u == end:
            return p
        if p < best[u]:
            continue
        for v, w in adj[u]:
            np = p * w
            if np > best[v]:
                best[v] = np
                heapq.heappush(pq, (-np, v))
    return 0.0`,
      },
    },
    company_tags: ['Google', 'Amazon', 'Bloomberg'],
    interview_followup: 'How could log-transforming -log(p) turn this into standard minimum-distance Dijkstra?',
    function_name: 'maxProbability',
    params: [
      { name: 'n', cppType: 'int', javaType: 'int' },
      { name: 'edges', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
      { name: 'succProb', cppType: 'vector<double>&', javaType: 'double[]' },
      { name: 'start', cppType: 'int', javaType: 'int' },
      { name: 'end', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'double', java: 'double' },
    comparator_mode: 'float_tolerance',
    test_cases: [
      { id: 't1', label: 'Two-hop wins', inputDisplay: 'n=3, [0.5,0.5,0.2]', args: [3, [[0, 1], [1, 2], [0, 2]], [0.5, 0.5, 0.2], 0, 2], expected: 0.25 },
      { id: 't2', label: 'Direct wins', inputDisplay: 'n=3, [0.5,0.5,0.3]', args: [3, [[0, 1], [1, 2], [0, 2]], [0.5, 0.5, 0.3], 0, 2], expected: 0.3, isHidden: true },
      { id: 't3', label: 'Disconnected', inputDisplay: 'n=3, [[0,1]], 0->2', args: [3, [[0, 1]], [0.5], 0, 2], expected: 0.0, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w10-17',
    week_number: 10,
    title: 'Evaluate Division',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Weighted Directed Graph / Weighted DSU',
    pattern_trigger: 'Query chain ratios A / B from known ratios -> Build bidirectional graph u -> (v, w) and v -> (u, 1/w), traverse per query.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Ratio queries A / C reduce to multiplying edge weights along any path from node A to node C.',
    description: 'Given equations[i] = [Ai, Bi] and real values[i] representing Ai / Bi = values[i], answer queries[j] = [Cj, Dj] with Cj / Dj, returning -1.0 if impossible.',
    constraints: ['1 <= equations.length <= 20', 'values[i] > 0.0'],
    examples: [
      {
        input: 'equations = [["a","b"],["b","c"]], values = [2.0,3.0], queries = [["a","c"],["b","a"],["a","e"],["a","a"],["x","x"]]',
        output: '[6.0,0.5,-1.0,1.0,-1.0]',
      },
    ],
    hints: [
      'Even if src == dst, return -1.0 when that variable never appeared in equations.',
      'For A / B = v, add edges A -> (B, v) and B -> (A, 1/v).',
      'BFS/DFS from C multiplying edge factors finds C / D cleanly.',
    ],
    approaches: {
      brute: { time: 'O(Q * (V + E))', space: 'O(V + E)', summary: 'BFS/DFS per query across weighted ratio graph.' },
      better: { time: 'O(V^3 + Q)', space: 'O(V^2)', summary: 'Floyd-Warshall transitive ratio closure.' },
      optimal: {
        time: 'O((N + Q) * alpha(V)) / BFS per query',
        space: 'O(V + E)',
        summary: 'Bidirectional weighted graph traversal answering chain product queries.',
        python: `from collections import defaultdict, deque

def calcEquation(equations, values, queries):
    adj = defaultdict(list)
    for (u, v), val in zip(equations, values):
        adj[u].append((v, val))
        adj[v].append((u, 1.0 / val))

    def bfs(src, dst):
        if src not in adj or dst not in adj:
            return -1.0
        if src == dst:
            return 1.0
        q = deque([(src, 1.0)])
        seen = {src}
        while q:
            u, prod = q.popleft()
            if u == dst:
                return prod
            for v, w in adj[u]:
                if v not in seen:
                    seen.add(v)
                    q.append((v, prod * w))
        return -1.0

    return [bfs(c, d) for c, d in queries]`,
      },
    },
    company_tags: ['Google', 'Amazon', 'Uber', 'Meta'],
    interview_followup: 'How can Union-Find with relative weights answer each query in near O(1) time?',
    function_name: 'calcEquation',
    params: [
      { name: 'equations', cppType: 'vector<vector<string>>&', javaType: 'String[][]' },
      { name: 'values', cppType: 'vector<double>&', javaType: 'double[]' },
      { name: 'queries', cppType: 'vector<vector<string>>&', javaType: 'String[][]' },
    ],
    returnType: { cpp: 'vector<double>', java: 'double[]' },
    comparator_mode: 'float_tolerance',
    test_cases: [
      {
        id: 't1',
        label: 'Mixed queries',
        inputDisplay: 'a/b=2, b/c=3',
        args: [[['a', 'b'], ['b', 'c']], [2.0, 3.0], [['a', 'c'], ['b', 'a'], ['a', 'e'], ['a', 'a'], ['x', 'x']]],
        expected: [6.0, 0.5, -1.0, 1.0, -1.0],
      },
      {
        id: 't2',
        label: 'Disconnected',
        inputDisplay: 'a/b, b/c, bc/cd',
        args: [[['a', 'b'], ['b', 'c'], ['bc', 'cd']], [1.5, 2.5, 5.0], [['a', 'c'], ['c', 'b'], ['bc', 'cd'], ['cd', 'bc']]],
        expected: [3.75, 0.4, 5.0, 0.2],
        isHidden: true,
      },
    ],
  },
  {
    problem_id: 'dsa-w10-18',
    week_number: 10,
    title: 'Number of Connected Components in an Undirected Graph',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Disjoint Set Union (Union-Find)',
    pattern_trigger: 'Count components from edge list -> Start with count = n; decrement count on each merge of distinct roots.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Union by size with path compression tracks dynamic component merges in near-O(1) amortized time per edge.',
    description: 'Given n nodes labeled 0 to n - 1 and an undirected edge list edges, return the number of connected components in the graph.',
    constraints: ['1 <= n <= 2000', '0 <= edges.length <= 5000'],
    examples: [
      { input: 'n = 5, edges = [[0,1],[1,2],[3,4]]', output: '2' },
      { input: 'n = 5, edges = [[0,1],[1,2],[2,3],[3,4]]', output: '1' },
    ],
    hints: [
      'Initialize parent = [0..n-1], size = [1]*n, and components = n.',
      'For each [u, v], find(u) and find(v).',
      'Only merge and decrement components when rootU != rootV.',
    ],
    approaches: {
      brute: { time: 'O(V * E)', space: 'O(V)', summary: 'Naive find without path compression or union by rank.' },
      better: { time: 'O(V + E)', space: 'O(V + E)', summary: 'Build adjacency list and run DFS/BFS per unvisited node.' },
      optimal: {
        time: 'O(V + E * alpha(V))',
        space: 'O(V)',
        summary: 'Disjoint Set Union with path halving and union by size.',
        python: `def countComponents(n, edges):
    parent = list(range(n))
    size = [1] * n
    comp = n

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for u, v in edges:
        ru, rv = find(u), find(v)
        if ru != rv:
            if size[ru] < size[rv]:
                ru, rv = rv, ru
            parent[rv] = ru
            size[ru] += size[rv]
            comp -= 1
    return comp`,
      },
    },
    company_tags: ['Amazon', 'Meta', 'LinkedIn', 'Google'],
    interview_followup: 'Why is DSU strictly better than adjacency-list BFS when edges arrive as a stream?',
    function_name: 'countComponents',
    params: [
      { name: 'n', cppType: 'int', javaType: 'int' },
      { name: 'edges', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Two components', inputDisplay: '5, [[0,1],[1,2],[3,4]]', args: [5, [[0, 1], [1, 2], [3, 4]]], expected: 2 },
      { id: 't2', label: 'Single tree', inputDisplay: '5, [[0,1],[1,2],[2,3],[3,4]]', args: [5, [[0, 1], [1, 2], [2, 3], [3, 4]]], expected: 1, isHidden: true },
      { id: 't3', label: 'Isolated nodes', inputDisplay: '4, []', args: [4, []], expected: 4, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w10-19',
    week_number: 10,
    title: 'Smallest String With Swaps',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'DSU Connected Component Sorting',
    pattern_trigger: 'Arbitrary repeated swaps between pairs -> Swaps induce equivalence classes; sort characters inside each DSU component.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Transitive reachability means indices in the same connected component can realize any permutation independently.',
    description: 'You are given a string s and an array pairs of index pairs. You may swap characters at any pair arbitrarily many times. Return the lexicographically smallest string obtainable.',
    constraints: ['1 <= s.length <= 10^5', '0 <= pairs.length <= 10^5'],
    examples: [
      { input: 's = "dcab", pairs = [[0,3],[1,2]]', output: '"bacd"' },
      { input: 's = "dcab", pairs = [[0,3],[1,2],[0,2]]', output: '"abcd"' },
    ],
    hints: [
      'Swapping along pairs builds undirected connected components of indices.',
      'Group indices by DSU root (indices collected in increasing order 0..n-1).',
      'Sort the characters in each group and place them back at that group’s sorted indices.',
    ],
    approaches: {
      brute: { time: 'O((V + E) + N log N)', space: 'O(V + E)', summary: 'Adjacency list BFS per component + sort component chars.' },
      better: { time: 'O((N + E) log N)', space: 'O(N)', summary: 'DSU grouping with sorted characters and indices.' },
      optimal: {
        time: 'O(N log N + E * alpha(N))',
        space: 'O(N)',
        summary: 'DSU groups indices; sort characters per component in-order back into result.',
        python: `from collections import defaultdict

def smallestStringWithSwaps(s, pairs):
    n = len(s)
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for u, v in pairs:
        ru, rv = find(u), find(v)
        if ru != rv:
            parent[rv] = ru

    groups = defaultdict(list)
    for i in range(n):
        groups[find(i)].append(i)

    res = [''] * n
    for idxs in groups.values():
        chars = sorted(s[i] for i in idxs)
        for idx, ch in zip(idxs, chars):
            res[idx] = ch
    return ''.join(res)`,
      },
    },
    company_tags: ['Google', 'Amazon', 'Meta'],
    interview_followup: 'Can counting sort make component character sorting O(N) instead of O(N log N)?',
    function_name: 'smallestStringWithSwaps',
    params: [
      { name: 's', cppType: 'string', javaType: 'String' },
      { name: 'pairs', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
    ],
    returnType: { cpp: 'string', java: 'String' },
    test_cases: [
      { id: 't1', label: 'Two swaps', inputDisplay: '"dcab", [[0,3],[1,2]]', args: ['dcab', [[0, 3], [1, 2]]], expected: 'bacd' },
      { id: 't2', label: 'Single component', inputDisplay: '"dcab", [[0,3],[1,2],[0,2]]', args: ['dcab', [[0, 3], [1, 2], [0, 2]]], expected: 'abcd', isHidden: true },
      { id: 't3', label: 'Chain swap', inputDisplay: '"cba", [[0,1],[1,2]]', args: ['cba', [[0, 1], [1, 2]]], expected: 'abc', isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w10-20',
    week_number: 10,
    title: 'Course Schedule IV',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Topological Sort + Ancestor Bitmask / Transitive Closure',
    pattern_trigger: 'Answer Q reachability queries on a DAG -> Propagate ancestor sets (or bitmasks) along topological order.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Merging anc[u] | (1 << u) into anc[v] during Kahn’s topological sort precomputes all prerequisite relationships for O(1) queries.',
    description: 'Given numCourses, direct prerequisite pairs [a, b] (a must precede b), and queries[i] = [u, v], return a boolean array indicating whether u is a direct or indirect prerequisite of v.',
    constraints: ['2 <= numCourses <= 100', 'No cycles in prerequisites', '1 <= queries.length <= 10^4'],
    examples: [
      { input: 'numCourses = 2, prerequisites = [[1,0]], queries = [[0,1],[1,0]]', output: '[false,true]' },
      { input: 'numCourses = 3, prerequisites = [[1,2],[1,0],[2,0]], queries = [[1,0],[1,2]]', output: '[true,true]' },
    ],
    hints: [
      'A direct prerequisite a -> b makes a and all ancestors of a ancestors of b.',
      'Track ancestors[node] using a bitmask (or boolean matrix / set) during Kahn’s BFS.',
      'Answer each query [u, v] in O(1) via (ancestors[v] >> u) & 1.',
    ],
    approaches: {
      brute: { time: 'O(Q * (V + E))', space: 'O(V + E)', summary: 'Run fresh DFS/BFS per query.' },
      better: { time: 'O(V^3 + Q)', space: 'O(V^2)', summary: 'Floyd-Warshall boolean transitive closure.' },
      optimal: {
        time: 'O(V * (V + E) / W + Q)',
        space: 'O(V^2)',
        summary: 'Kahn’s topological sort propagating prerequisite ancestor bitmasks.',
        python: `from collections import deque

def checkIfPrerequisite(numCourses, prerequisites, queries):
    adj = [[] for _ in range(numCourses)]
    indeg = [0] * numCourses
    anc = [0] * numCourses
    for u, v in prerequisites:
        adj[u].append(v)
        indeg[v] += 1
        anc[v] |= (1 << u)

    q = deque(i for i in range(numCourses) if indeg[i] == 0)
    while q:
        u = q.popleft()
        for v in adj[u]:
            anc[v] |= anc[u]
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)

    return [bool((anc[v] >> u) & 1) for u, v in queries]`,
      },
    },
    company_tags: ['Google', 'Amazon', 'Uber'],
    interview_followup: 'How do C++ bitset<100> and Floyd-Warshall compare here?',
    function_name: 'checkIfPrerequisite',
    params: [
      { name: 'numCourses', cppType: 'int', javaType: 'int' },
      { name: 'prerequisites', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
      { name: 'queries', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
    ],
    returnType: { cpp: 'vector<bool>', java: 'boolean[]' },
    test_cases: [
      { id: 't1', label: 'Simple edge', inputDisplay: '2, [[1,0]], [[0,1],[1,0]]', args: [2, [[1, 0]], [[0, 1], [1, 0]]], expected: [false, true] },
      { id: 't2', label: 'No edges', inputDisplay: '2, [], [[1,0],[0,1]]', args: [2, [], [[1, 0], [0, 1]]], expected: [false, false], isHidden: true },
      { id: 't3', label: 'Indirect chain', inputDisplay: '3, [[1,2],[1,0],[2,0]], [[1,0],[1,2]]', args: [3, [[1, 2], [1, 0], [2, 0]], [[1, 0], [1, 2]]], expected: [true, true], isHidden: true },
    ],
  },

  // =========================================================================
  // WEEK 11: Dynamic Programming (1D & 2D) (10 Core + 10 Stretch = 20)
  // =========================================================================
  {
    problem_id: 'dsa-w11-01',
    week_number: 11,
    title: 'Climbing Stairs',
    difficulty: 'Easy',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: '1D DP (Fibonacci Recurrence)',
    pattern_trigger: 'Count ways with 1 or 2 steps -> dp[i] = dp[i-1] + dp[i-2].',
    visualizer_type: 'dp_table',
    concept_summary: 'Every 1D DP problem begins with defining dp[i], base cases, and transition before space-optimizing.',
    description: 'You are climbing a staircase taking n steps. Each time you can climb 1 or 2 steps. In how many distinct ways can you climb to the top?',
    constraints: ['1 <= n <= 45'],
    examples: [{ input: 'n = 3', output: '3' }],
    hints: ['1D DP', 'Base cases: dp[1] = 1, dp[2] = 2.', 'Roll two variables a, b = b, a + b.'],
    approaches: {
      brute: { time: 'O(2^N)', space: 'O(N)', summary: 'Plain recursion.' },
      better: { time: 'O(N)', space: 'O(N)', summary: '1D DP table.' },
      optimal: { time: 'O(N)', space: 'O(1)', summary: 'Space-optimized rolling two-state DP.' },
    },
    company_tags: ['Amazon', 'TCS', 'Infosys', 'Adobe'],
    interview_followup: 'What if you can climb 1, 2, ..., k steps at a time?',
    function_name: 'climbStairs',
    params: [{ name: 'n', cppType: 'int', javaType: 'int' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'n=3', inputDisplay: '3', args: [3], expected: 3 },
      { id: 't2', label: 'n=5', inputDisplay: '5', args: [5], expected: 8, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w11-02',
    week_number: 11,
    title: 'House Robber',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: '1D DP (Pick / Skip Non-Adjacent)',
    pattern_trigger: 'Max sum without adjacent elements -> dp[i] = max(dp[i-1], nums[i] + dp[i-2]).',
    visualizer_type: 'dp_table',
    concept_summary: 'Pick nums[i] + best up to i-2, or skip nums[i] and keep best up to i-1.',
    description: 'Given an integer array nums representing money in each house, return the maximum amount you can rob without robbing two adjacent houses.',
    constraints: ['1 <= nums.length <= 100'],
    examples: [{ input: 'nums = [2,7,9,3,1]', output: '12' }],
    hints: ['1D Pick/Skip DP', 'Track prev2 = 0, prev1 = 0.', 'For x in nums: cur = max(prev1, x + prev2); prev2 = prev1; prev1 = cur.'],
    approaches: {
      brute: { time: 'O(2^N)', space: 'O(N)', summary: 'Recursive pick/skip.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Memoized recursion / 1D table.' },
      optimal: {
        time: 'O(N)',
        space: 'O(1)',
        summary: 'Space-optimized two-variable DP.',
        python: `def rob(nums):\n    prev2 = prev1 = 0\n    for x in nums:\n        prev2, prev1 = prev1, max(prev1, prev2 + x)\n    return prev1`,
      },
    },
    company_tags: ['Amazon', 'Google', 'Microsoft', 'Flipkart', 'Paytm'],
    interview_followup: 'How do you solve House Robber II when houses are arranged in a circle?',
    function_name: 'rob',
    params: [{ name: 'nums', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '12', inputDisplay: '[2,7,9,3,1]', args: [[2, 7, 9, 3, 1]], expected: 12 },
    ],
  },
  {
    problem_id: 'dsa-w11-03',
    week_number: 11,
    title: 'Coin Change (Minimum Coins)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Unbounded Knapsack DP',
    pattern_trigger: 'Min coins to make amount with unlimited coins -> dp[a] = min(dp[a], 1 + dp[a - coin]).',
    visualizer_type: 'dp_table',
    concept_summary: 'Initialize dp[0] = 0 and dp[1..amount] = amount + 1 (infinity sentinel).',
    description: 'Given coins and target amount, return the fewest number of coins needed to make up that amount, or -1 if impossible.',
    constraints: ['1 <= coins.length <= 12', '0 <= amount <= 10^4'],
    examples: [{ input: 'coins = [1,2,5], amount = 11', output: '3' }],
    hints: ['1D Bottom-Up DP', 'dp = [inf] * (amount + 1); dp[0] = 0.', 'For a from 1 to amount: for c in coins: if a >= c: dp[a] = min(dp[a], 1 + dp[a - c]).'],
    approaches: {
      brute: { time: 'O(S^N)', space: 'O(S)', summary: 'Exponential recursion.' },
      better: { time: 'O(N * S)', space: 'O(S)', summary: 'Top-down memoization.' },
      optimal: {
        time: 'O(N * amount)',
        space: 'O(amount)',
        summary: '1D bottom-up unbounded knapsack tabulation.',
        python: `def coinChange(coins, amount):\n    INF = amount + 1\n    dp = [INF] * (amount + 1)\n    dp[0] = 0\n    for a in range(1, amount + 1):\n        for c in coins:\n            if a >= c:\n                dp[a] = min(dp[a], 1 + dp[a - c])\n    return -1 if dp[amount] == INF else dp[amount]`,
      },
    },
    company_tags: ['Amazon', 'Google', 'Microsoft', 'Flipkart', 'Goldman Sachs'],
    interview_followup: 'Why does greedy largest-coin-first fail on coins = [1, 3, 4], amount = 6?',
    function_name: 'coinChange',
    params: [
      { name: 'coins', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 'amount', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '11 -> 3', inputDisplay: '[1,2,5], 11', args: [[1, 2, 5], 11], expected: 3 },
      { id: 't2', label: 'Impossible', inputDisplay: '[2], 3', args: [[2], 3], expected: -1, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w11-04',
    week_number: 11,
    title: 'Partition Equal Subset Sum (0/1 Knapsack)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: '0/1 Knapsack Subset Sum',
    pattern_trigger: 'Split array into two equal sums -> Target = totalSum // 2; iterate sum backwards so each item is used at most once.',
    visualizer_type: 'dp_table',
    concept_summary: 'Iterating s from target DOWN to x prevents reusing the same element multiple times in 1D DP.',
    description: 'Given an integer array nums, return true if you can partition the array into two subsets such that the sum of elements in both subsets is equal.',
    constraints: ['1 <= nums.length <= 200'],
    examples: [{ input: 'nums = [1,5,11,5]', output: 'true' }],
    hints: ['1D 0/1 Knapsack Boolean DP', 'If sum(nums) is odd return false.', 'For x in nums: for s in range(target, x-1, -1): dp[s] |= dp[s - x].'],
    approaches: {
      brute: { time: 'O(2^N)', space: 'O(N)', summary: 'Subset recursion.' },
      better: { time: 'O(N * target)', space: 'O(N * target)', summary: '2D DP table.' },
      optimal: { time: 'O(N * target)', space: 'O(target)', summary: '1D backward-loop 0/1 knapsack DP.' },
    },
    company_tags: ['Amazon', 'Facebook', 'Microsoft', 'Adobe'],
    interview_followup: 'Why MUST the inner loop run backward from target down to x?',
    function_name: 'canPartition',
    params: [{ name: 'nums', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'True', inputDisplay: '[1,5,11,5]', args: [[1, 5, 11, 5]], expected: true },
      { id: 't2', label: 'False', inputDisplay: '[1,2,3,5]', args: [[1, 2, 3, 5]], expected: false, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w11-05',
    week_number: 11,
    title: '0/1 Knapsack (Classic Value Maximization)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: '0/1 Knapsack DP',
    pattern_trigger: 'Max value within weight capacity W (each item used <= 1 time) -> Backward 1D DP dp[w] = max(dp[w], val[i] + dp[w - wt[i]]).',
    visualizer_type: 'dp_table',
    concept_summary: 'The canonical DP benchmark for Indian placement interviews.',
    description: 'Given weights wt, values val, and capacity W, return the maximum total value achievable.',
    constraints: ['1 <= N <= 1000', '1 <= W <= 1000'],
    examples: [{ input: 'W = 4, wt = [4,5,1], val = [1,2,3]', output: '3' }],
    hints: ['1D Backward 0/1 Knapsack', 'dp = [0] * (W + 1).', 'For i in 0..N-1: for w in range(W, wt[i]-1, -1): dp[w] = max(dp[w], val[i] + dp[w - wt[i]]).'],
    approaches: {
      brute: { time: 'O(2^N)', space: 'O(N)', summary: 'Pick/skip recursion.' },
      better: { time: 'O(N * W)', space: 'O(N * W)', summary: '2D tabulation.' },
      optimal: { time: 'O(N * W)', space: 'O(W)', summary: '1D space-compressed backward tabulation.' },
    },
    company_tags: ['Amazon', 'Flipkart', 'Microsoft', 'TCS Digital', 'Paytm'],
    interview_followup: 'What changes for Unbounded Knapsack (infinite supply of each item)?',
    function_name: 'knapsack01',
    params: [
      { name: 'W', cppType: 'int', javaType: 'int' },
      { name: 'wt', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 'val', cppType: 'vector<int>&', javaType: 'int[]' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'W=4 -> 3', inputDisplay: '4, [4,5,1], [1,2,3]', args: [4, [4, 5, 1], [1, 2, 3]], expected: 3 },
      { id: 't2', label: 'W=50 -> 220', inputDisplay: '50, [10,20,30], [60,100,120]', args: [50, [10, 20, 30], [60, 100, 120]], expected: 220, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w11-06',
    week_number: 11,
    title: 'Longest Increasing Subsequence (LIS)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: '1D DP / Patience Sorting Binary Search',
    pattern_trigger: 'Strictly increasing subsequence -> O(N^2) dp[i] or O(N log N) tails[] + lower_bound replacement.',
    visualizer_type: 'dp_table',
    concept_summary: 'tails[k] stores the smallest possible ending element of an increasing subsequence of length k+1.',
    description: 'Given an integer array nums, return the length of the longest strictly increasing subsequence.',
    constraints: ['1 <= nums.length <= 2500'],
    examples: [{ input: 'nums = [10,9,2,5,3,7,101,18]', output: '4' }],
    hints: ['Patience Sorting + Binary Search', 'Maintain array tails = [].', 'For each x, binary search first index >= x in tails and replace it (or append).'],
    approaches: {
      brute: { time: 'O(2^N)', space: 'O(N)', summary: 'Check all subsequences.' },
      better: { time: 'O(N^2)', space: 'O(N)', summary: 'dp[i] = 1 + max(dp[j] for j < i with nums[j] < nums[i]).' },
      optimal: { time: 'O(N log N)', space: 'O(N)', summary: 'Binary search lower_bound over tails[].' },
    },
    company_tags: ['Amazon', 'Google', 'Microsoft', 'Flipkart', 'Adobe'],
    interview_followup: 'Does tails[] always hold a valid LIS at the end, or only the right length?',
    function_name: 'lengthOfLIS',
    params: [{ name: 'nums', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'LIS 4', inputDisplay: '[10,9,2,5,3,7,101,18]', args: [[10, 9, 2, 5, 3, 7, 101, 18]], expected: 4 },
    ],
  },
  {
    problem_id: 'dsa-w11-07',
    week_number: 11,
    title: 'Longest Common Subsequence (LCS)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: '2D String Alignment DP',
    pattern_trigger: 'Compare two strings -> Match: 1 + dp[i-1][j-1]; Mismatch: max(dp[i-1][j], dp[i][j-1]).',
    visualizer_type: 'dp_table',
    concept_summary: 'Foundation for Edit Distance, Shortest Common Supersequence, and Longest Palindromic Subsequence.',
    description: 'Given two strings text1 and text2, return the length of their longest common subsequence.',
    constraints: ['1 <= text1.length, text2.length <= 1000'],
    examples: [{ input: 'text1 = "abcde", text2 = "ace"', output: '3' }],
    hints: ['2D DP Table', 'Pad row 0 and col 0 with 0s.', 'If t1[i-1] == t2[j-1]: 1 + dp[i-1][j-1]; else max(dp[i-1][j], dp[i][j-1]).'],
    approaches: {
      brute: { time: 'O(2^(M+N))', space: 'O(M+N)', summary: 'Recursive branching.' },
      better: { time: 'O(M * N)', space: 'O(M * N)', summary: '2D DP table.' },
      optimal: { time: 'O(M * N)', space: 'O(min(M, N))', summary: 'Space-compressed 1D DP row.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Adobe', 'Paytm', 'TCS Digital'],
    interview_followup: 'How do you reconstruct the actual LCS string from the DP table?',
    function_name: 'longestCommonSubsequence',
    params: [
      { name: 'text1', cppType: 'string', javaType: 'String' },
      { name: 'text2', cppType: 'string', javaType: 'String' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'ace -> 3', inputDisplay: '"abcde", "ace"', args: ['abcde', 'ace'], expected: 3 },
    ],
  },
  {
    problem_id: 'dsa-w11-08',
    week_number: 11,
    title: 'Unique Paths (Grid DP)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: '2D Grid DP',
    pattern_trigger: 'Move only right/down in m x n grid -> dp[c] += dp[c - 1].',
    visualizer_type: 'dp_table',
    concept_summary: 'Row-by-row 1D compression computes ways[r][c] in O(N) space.',
    description: 'Given m x n grid starting at top-left (0,0) moving only down or right, return total unique paths to bottom-right.',
    constraints: ['1 <= m, n <= 100'],
    examples: [{ input: 'm = 3, n = 7', output: '28' }],
    hints: ['Grid DP / Combinatorics', 'Initialize dp = [1] * n.', 'Repeat m - 1 times: for c in 1..n-1: dp[c] += dp[c-1].'],
    approaches: {
      brute: { time: 'O(2^(M+N))', space: 'O(M+N)', summary: 'DFS down/right.' },
      better: { time: 'O(M * N)', space: 'O(N)', summary: '1D rolling DP.' },
      optimal: { time: 'O(min(M, N))', space: 'O(1)', summary: 'Combinatorics C(M + N - 2, M - 1).' },
    },
    company_tags: ['Google', 'Amazon', 'Microsoft'],
    interview_followup: 'What changes when obstacles are placed in the grid (Unique Paths II)?',
    function_name: 'uniquePaths',
    params: [
      { name: 'm', cppType: 'int', javaType: 'int' },
      { name: 'n', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '3x7 -> 28', inputDisplay: '3, 7', args: [3, 7], expected: 28 },
    ],
  },
  {
    problem_id: 'dsa-w11-09',
    week_number: 11,
    title: 'Minimum Path Sum (Weighted Grid DP)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: '2D Grid DP',
    pattern_trigger: 'Min cost path right/down -> dp[r][c] = grid[r][c] + min(dp[r-1][c], dp[r][c-1]).',
    visualizer_type: 'dp_table',
    concept_summary: 'Base cases are row 0 (cumulative left-to-right) and col 0 (cumulative top-to-bottom).',
    description: 'Given an m x n grid filled with non-negative numbers, find a path from top-left to bottom-right minimizing the sum of all numbers along its path.',
    constraints: ['1 <= m, n <= 200'],
    examples: [{ input: 'grid = [[1,3,1],[1,5,1],[4,2,1]]', output: '7' }],
    hints: ['Grid DP', 'Handle first row and first col separately.', 'Inner cells take grid[r][c] + min(top, left).'],
    approaches: {
      brute: { time: 'O(2^(M+N))', space: 'O(M+N)', summary: 'DFS recursion.' },
      better: { time: 'O(M * N)', space: 'O(N)', summary: '1D rolling DP.' },
      optimal: { time: 'O(M * N)', space: 'O(N)', summary: '1D row DP.' },
    },
    company_tags: ['Amazon', 'Goldman Sachs', 'Microsoft'],
    interview_followup: 'If negative weights and 4-directional movement were allowed, why would DP fail?',
    function_name: 'minPathSum',
    params: [{ name: 'grid', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Sum 7', inputDisplay: '[[1,3,1],[1,5,1],[4,2,1]]', args: [[[1, 3, 1], [1, 5, 1], [4, 2, 1]]], expected: 7 },
    ],
  },
  {
    problem_id: 'dsa-w11-10',
    week_number: 11,
    title: 'Word Break (Prefix DP)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: '1D Prefix Segmentation DP',
    pattern_trigger: 'Can s be segmented into dictionary words? -> dp[i] = true if exists j < i with dp[j] && s[j:i] in wordSet.',
    visualizer_type: 'dp_table',
    concept_summary: 'Bounding j >= i - maxWordLen keeps substring slicing fast.',
    description: 'Given string s and dictionary wordDict, return true if s can be segmented into a space-separated sequence of one or more dictionary words.',
    constraints: ['1 <= s.length <= 300'],
    examples: [{ input: 's = "leetcode", wordDict = ["leet","code"]', output: 'true' }],
    hints: ['Prefix DP', 'dp[0] = True.', 'For i in 1..n: check j from max(0, i-maxLen) to i-1 where dp[j] and s[j:i] in wordSet.'],
    approaches: {
      brute: { time: 'O(2^N)', space: 'O(N)', summary: 'Unmemoized backtracking.' },
      better: { time: 'O(N^2 * L)', space: 'O(N)', summary: 'Memoized / bottom-up DP.' },
      optimal: { time: 'O(N * maxLen^2)', space: 'O(N + D)', summary: 'DP checking dictionary words / Trie.' },
    },
    company_tags: ['Amazon', 'Google', 'Facebook', 'Flipkart'],
    interview_followup: 'How do you return ALL valid sentences (Word Break II)?',
    function_name: 'wordBreak',
    params: [
      { name: 's', cppType: 'string', javaType: 'String' },
      { name: 'wordDict', cppType: 'vector<string>&', javaType: 'List<String>' },
    ],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'leetcode', inputDisplay: '"leetcode", ["leet","code"]', args: ['leetcode', ['leet', 'code']], expected: true },
      { id: 't2', label: 'False', inputDisplay: '"catsandog", 5 words', args: ['catsandog', ['cats', 'dog', 'sand', 'and', 'cat']], expected: false, isHidden: true },
    ],
  },
  // Week 11 Stretch (5)
  {
    problem_id: 'dsa-w11-11',
    week_number: 11,
    title: 'Edit Distance (Levenshtein)',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: true,
    pattern_tag: '2D String Transformation DP',
    pattern_trigger: 'Min insert/delete/replace to turn s1 into s2 -> If equal dp[i-1][j-1], else 1 + min(insert, delete, replace).',
    visualizer_type: 'dp_table',
    concept_summary: 'The three transitions dp[i][j-1], dp[i-1][j], dp[i-1][j-1] cleanly represent insert, delete, replace.',
    description: 'Given two strings word1 and word2, return the minimum number of operations (insert, delete, replace) required to convert word1 to word2.',
    constraints: ['0 <= len <= 500'],
    examples: [{ input: 'word1 = "horse", word2 = "ros"', output: '3' }],
    hints: ['2D Edit Distance DP', 'Base cases: dp[i][0] = i, dp[0][j] = j.', 'Mismatch: 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]).'],
    approaches: {
      brute: { time: 'O(3^(M+N))', space: 'O(M+N)', summary: 'Plain recursion.' },
      better: { time: 'O(M * N)', space: 'O(M * N)', summary: '2D DP table.' },
      optimal: { time: 'O(M * N)', space: 'O(min(M, N))', summary: '1D DP row storing prevDiag.' },
    },
    company_tags: ['Google', 'Amazon', 'Microsoft', 'Goldman Sachs'],
    interview_followup: 'How do you track prevDiag in the 1D space-optimized implementation?',
    function_name: 'minDistance',
    params: [
      { name: 'word1', cppType: 'string', javaType: 'String' },
      { name: 'word2', cppType: 'string', javaType: 'String' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'horse -> ros', inputDisplay: '"horse", "ros"', args: ['horse', 'ros'], expected: 3 },
    ],
  },
  {
    problem_id: 'dsa-w11-12',
    week_number: 11,
    title: 'Coin Change II (Number of Combinations)',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Unbounded Knapsack Combinations',
    pattern_trigger: 'Count combinations (order does NOT matter) -> Loop COINS on the outside, AMOUNT on the inside.',
    visualizer_type: 'dp_table',
    concept_summary: 'Looping coins outside fixes coin order so [1,2] and [2,1] are counted once instead of twice.',
    description: 'Given coins and amount, return the number of combinations that make up that amount.',
    constraints: ['1 <= coins.length <= 300', '0 <= amount <= 5000'],
    examples: [{ input: 'amount = 5, coins = [1,2,5]', output: '4' }],
    hints: ['Coins Outer Loop, Amount Inner Loop', 'dp[0] = 1.', 'For c in coins: for a in range(c, amount+1): dp[a] += dp[a - c].'],
    approaches: {
      brute: { time: 'O(2^amount)', space: 'O(amount)', summary: 'Combination recursion.' },
      better: { time: 'O(N * amount)', space: 'O(N * amount)', summary: '2D DP (idx, amount).' },
      optimal: { time: 'O(N * amount)', space: 'O(amount)', summary: '1D DP with coins as outer loop.' },
    },
    company_tags: ['Amazon', 'Google', 'Flipkart'],
    interview_followup: 'What happens if you swap the loops (amount outer, coins inner)?',
    function_name: 'changeCombinations',
    params: [
      { name: 'amount', cppType: 'int', javaType: 'int' },
      { name: 'coins', cppType: 'vector<int>&', javaType: 'int[]' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '5 -> 4', inputDisplay: '5, [1,2,5]', args: [5, [1, 2, 5]], expected: 4 },
    ],
  },
  {
    problem_id: 'dsa-w11-13',
    week_number: 11,
    title: 'Longest Palindromic Subsequence',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'LCS(s, reverse(s)) / Interval DP',
    pattern_trigger: 'Longest palindromic subsequence -> Compute LCS(s, reverse(s)) or interval dp[l][r].',
    visualizer_type: 'dp_table',
    concept_summary: 'A palindrome reads identically forward and backward, so it is a common subsequence of s and reverse(s).',
    description: 'Given a string s, find the longest palindromic subsequence length in s.',
    constraints: ['1 <= s.length <= 1000'],
    examples: [{ input: 's = "bbbab"', output: '4' }],
    hints: ['LCS Reduction', 'Let r = s[::-1].', 'Return LCS(s, r).'],
    approaches: {
      brute: { time: 'O(2^N)', space: 'O(N)', summary: 'Subsequence recursion.' },
      better: { time: 'O(N^2)', space: 'O(N^2)', summary: 'LCS(s, reverse(s)).' },
      optimal: { time: 'O(N^2)', space: 'O(N)', summary: 'Space-optimized 1D interval DP.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Uber'],
    interview_followup: 'How do Minimum Insertions to Make Palindrome relate to LPS?',
    function_name: 'longestPalindromeSubseq',
    params: [{ name: 's', cppType: 'string', javaType: 'String' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'bbbab -> 4', inputDisplay: '"bbbab"', args: ['bbbab'], expected: 4 },
    ],
  },
  {
    problem_id: 'dsa-w11-14',
    week_number: 11,
    title: 'Decode Ways',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: '1D Digit-Pair DP',
    pattern_trigger: 'Map 1..26 -> Count 1-digit valid (s[i] != "0") plus 2-digit valid ("10" <= s[i-1..i] <= "26").',
    visualizer_type: 'dp_table',
    concept_summary: 'Leading "0" or unpairable "0" yields 0 ways; handle zeros cleanly.',
    description: 'Given string s containing digits, return the number of ways to decode it (A=1..Z=26).',
    constraints: ['1 <= s.length <= 100'],
    examples: [{ input: 's = "226"', output: '3' }, { input: 's = "06"', output: '0' }],
    hints: ['1D Step DP', 'If s[0] == "0" return 0.', 'Add dp[i-1] if s[i] != "0", and add dp[i-2] if 10 <= int(s[i-1:i+1]) <= 26.'],
    approaches: {
      brute: { time: 'O(2^N)', space: 'O(N)', summary: 'Recursion over 1- and 2-digit splits.' },
      better: { time: 'O(N)', space: 'O(N)', summary: '1D DP array.' },
      optimal: { time: 'O(N)', space: 'O(1)', summary: 'Rolling two-variable DP.' },
    },
    company_tags: ['Facebook', 'Google', 'Amazon', 'Uber'],
    interview_followup: 'What if "*" can represent any digit 1..9 (Decode Ways II)?',
    function_name: 'numDecodings',
    params: [{ name: 's', cppType: 'string', javaType: 'String' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '226 -> 3', inputDisplay: '"226"', args: ['226'], expected: 3 },
      { id: 't2', label: '06 -> 0', inputDisplay: '"06"', args: ['06'], expected: 0, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w11-15',
    week_number: 11,
    title: 'Burst Balloons (Interval / Matrix Chain DP)',
    difficulty: 'Hard',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Interval DP (Think Last Burst)',
    pattern_trigger: 'Adjacent elements change after deletion -> Think of which balloon k is burst LAST in range (l, r) so neighbors are fixed at nums[l] and nums[r].',
    visualizer_type: 'dp_table',
    concept_summary: 'Reversing perspective to "which element leaves LAST" decouples left and right subintervals cleanly.',
    description: 'Given nums balloons padded with 1 on both ends, bursting i earns nums[left]*nums[i]*nums[right] coins. Return maximum coins.',
    constraints: ['1 <= n <= 300'],
    examples: [{ input: 'nums = [3,1,5,8]', output: '167' }],
    hints: ['Interval DP on Last Balloon', 'Pad nums = [1] + nums + [1].', 'dp[l][r] = max over k in (l, r) of nums[l]*nums[k]*nums[r] + dp[l][k] + dp[k][r].'],
    approaches: {
      brute: { time: 'O(N!)', space: 'O(N)', summary: 'Try all burst orders.' },
      better: { time: 'O(N^3)', space: 'O(N^2)', summary: 'Memoized interval DP.' },
      optimal: { time: 'O(N^3)', space: 'O(N^2)', summary: 'Bottom-up length-increasing interval DP.' },
    },
    company_tags: ['Google', 'Amazon', 'Microsoft'],
    interview_followup: 'Why does picking the FIRST balloon fail to split into independent subproblems?',
    function_name: 'maxCoins',
    params: [{ name: 'nums', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '167', inputDisplay: '[3,1,5,8]', args: [[3, 1, 5, 8]], expected: 167 },
    ],
  },
  {
    problem_id: 'dsa-w11-16',
    week_number: 11,
    title: 'House Robber II',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Circular Array -> Two Linear DP Passes',
    pattern_trigger: 'First and last elements cannot both be picked -> Take max(solve(nums[:-1]), solve(nums[1:])).',
    visualizer_type: 'dp_table',
    concept_summary: 'Any valid circular selection excludes at least one of index 0 or index n - 1, decomposing cleanly into two linear House Robber subproblems.',
    description: 'Houses are arranged in a circle so house 0 and house n - 1 are adjacent. Adjacent houses trigger an alarm. Return the maximum amount of money you can rob tonight without alerting the police.',
    constraints: ['1 <= nums.length <= 100', '0 <= nums[i] <= 1000'],
    examples: [
      { input: 'nums = [2,3,2]', output: '3' },
      { input: 'nums = [1,2,3,1]', output: '4' },
    ],
    hints: [
      'Handle len(nums) == 1 as an explicit base case returning nums[0].',
      'Since house 0 and house n-1 cannot both be robbed, exclude one at a time.',
      'Run O(1)-space House Robber helper on nums[0..n-2] and nums[1..n-1] and return the maximum.',
    ],
    approaches: {
      brute: { time: 'O(2^N)', space: 'O(N)', summary: 'Recursive pick/skip tracking whether index 0 was robbed.' },
      better: { time: 'O(N)', space: 'O(N)', summary: 'Two 1D DP arrays over [0..n-2] and [1..n-1].' },
      optimal: {
        time: 'O(N)',
        space: 'O(1)',
        summary: 'Max of two O(1)-space linear House Robber passes on nums[:-1] and nums[1:].',
        python: `def robCircular(nums):
    if len(nums) == 1:
        return nums[0]

    def rob_line(arr):
        prev2 = prev1 = 0
        for x in arr:
            prev2, prev1 = prev1, max(prev1, prev2 + x)
        return prev1

    return max(rob_line(nums[:-1]), rob_line(nums[1:]))`,
      },
    },
    company_tags: ['Google', 'Amazon', 'Microsoft', 'ByteDance'],
    interview_followup: 'How do circular constraints generalize when you need at most k non-adjacent picks?',
    function_name: 'robCircular',
    params: [{ name: 'nums', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Cycle conflicts ends', inputDisplay: '[2,3,2]', args: [[2, 3, 2]], expected: 3 },
      { id: 't2', label: 'Four houses', inputDisplay: '[1,2,3,1]', args: [[1, 2, 3, 1]], expected: 4, isHidden: true },
      { id: 't3', label: 'Single house', inputDisplay: '[1]', args: [[1]], expected: 1, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w11-17',
    week_number: 11,
    title: 'Min Cost Climbing Stairs',
    difficulty: 'Easy',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: '1D Fibonacci-Style Cost DP',
    pattern_trigger: 'Reach index N by taking 1 or 2 steps paying cost[i] -> dp[i] = min(dp[i-1] + cost[i-1], dp[i-2] + cost[i-2]).',
    visualizer_type: 'dp_table',
    concept_summary: 'Starting for free at step 0 or step 1 sets both dp[0] = 0 and dp[1] = 0.',
    description: 'You are given cost[i], the cost of step i on a staircase. Paying cost[i] lets you climb 1 or 2 steps. You may start from step 0 or step 1. Return the minimum cost to reach the top (past index cost.length - 1).',
    constraints: ['2 <= cost.length <= 1000', '0 <= cost[i] <= 999'],
    examples: [
      { input: 'cost = [10,15,20]', output: '15' },
      { input: 'cost = [1,100,1,1,1,100,1,1,100,1]', output: '6' },
    ],
    hints: [
      'Define dp[i] as minimum cost to stand ON step i (before paying to jump) or to REACH past i.',
      'Start with prev2 = 0 (reach step 0) and prev1 = 0 (reach step 1).',
      'For i from 2 to n: cur = min(prev1 + cost[i-1], prev2 + cost[i-2]).',
    ],
    approaches: {
      brute: { time: 'O(2^N)', space: 'O(N)', summary: 'Recursive min(dfs(i+1), dfs(i+2)) + cost[i].' },
      better: { time: 'O(N)', space: 'O(N)', summary: '1D DP array up to cost.length.' },
      optimal: {
        time: 'O(N)',
        space: 'O(1)',
        summary: 'Rolling two-variable 1D DP computing min cost to step past N-1.',
        python: `def minCostClimbingStairs(cost):
    prev2 = prev1 = 0
    for i in range(2, len(cost) + 1):
        prev2, prev1 = prev1, min(prev1 + cost[i - 1], prev2 + cost[i - 2])
    return prev1`,
      },
    },
    company_tags: ['Amazon', 'Microsoft', 'Adobe'],
    interview_followup: 'How do you extend this if each jump length can be up to k steps?',
    function_name: 'minCostClimbingStairs',
    params: [{ name: 'cost', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Start step 1', inputDisplay: '[10,15,20]', args: [[10, 15, 20]], expected: 15 },
      { id: 't2', label: 'Avoid 100s', inputDisplay: '[1,100,1,1,1,100,1,1,100,1]', args: [[1, 100, 1, 1, 1, 100, 1, 1, 100, 1]], expected: 6, isHidden: true },
      { id: 't3', label: 'Zero path', inputDisplay: '[0,0,0,1]', args: [[0, 0, 0, 1]], expected: 0, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w11-18',
    week_number: 11,
    title: 'Unique Paths II',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Grid Path-Counting DP with Obstacles',
    pattern_trigger: 'Count paths top-left to bottom-right avoiding cells == 1 -> Set dp[c] = 0 on obstacle cells, else dp[c] += dp[c-1].',
    visualizer_type: 'dp_table',
    concept_summary: 'Space-compressed 1D row DP resets dp[c] to 0 whenever an obstacle blocks cell (r, c), naturally cutting off paths from above.',
    description: 'Given an m x n integer array obstacleGrid where 1 marks an obstacle and 0 marks open space, return the number of unique paths from top-left to bottom-right moving only right or down.',
    constraints: ['1 <= m, n <= 100', 'obstacleGrid[i][j] is 0 or 1'],
    examples: [
      { input: 'obstacleGrid = [[0,0,0],[0,1,0],[0,0,0]]', output: '2' },
      { input: 'obstacleGrid = [[0,1],[0,0]]', output: '1' },
    ],
    hints: [
      'If start cell (0,0) or end cell (m-1,n-1) is 1, answer is 0.',
      'In 1D DP, dp[c] holds ways from top while dp[c - 1] holds updated ways from left.',
      'Wait: whenever grid[r][c] == 1, MUST zero out dp[c] = 0 so future rows cannot inherit stale paths.',
    ],
    approaches: {
      brute: { time: 'O(2^(M+N))', space: 'O(M + N)', summary: 'Recursive right/down path counting.' },
      better: { time: 'O(M * N)', space: 'O(M * N)', summary: '2D DP table with 0 at obstacle cells.' },
      optimal: {
        time: 'O(M * N)',
        space: 'O(N)',
        summary: '1D rolling-row DP zeroing blocked columns.',
        python: `def uniquePathsWithObstacles(obstacleGrid):
    m, n = len(obstacleGrid), len(obstacleGrid[0])
    dp = [0] * n
    dp[0] = 1 if obstacleGrid[0][0] == 0 else 0
    for r in range(m):
        for c in range(n):
            if obstacleGrid[r][c] == 1:
                dp[c] = 0
            elif c > 0:
                dp[c] += dp[c - 1]
    return dp[-1]`,
      },
    },
    company_tags: ['Amazon', 'Google', 'Meta', 'Goldman Sachs'],
    interview_followup: 'How do you track whether a grid obstacle disconnects ALL paths without counting large integers?',
    function_name: 'uniquePathsWithObstacles',
    params: [{ name: 'obstacleGrid', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Center block', inputDisplay: '[[0,0,0],[0,1,0],[0,0,0]]', args: [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]], expected: 2 },
      { id: 't2', label: 'Top-right block', inputDisplay: '[[0,1],[0,0]]', args: [[[0, 1], [0, 0]]], expected: 1, isHidden: true },
      { id: 't3', label: 'Blocked start', inputDisplay: '[[1,0]]', args: [[[1, 0]]], expected: 0, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w11-19',
    week_number: 11,
    title: 'Minimum Falling Path Sum',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Row-by-Row Transition DP',
    pattern_trigger: 'Move downward from (r, c) to (r+1, c-1..c+1) -> Update each row from previous row min of up to 3 upper neighbors.',
    visualizer_type: 'dp_table',
    concept_summary: 'Each row only depends on the immediately preceding row, compressing space to O(N) without mutating input.',
    description: 'Given an n x n matrix of integers, return the minimum sum of any falling path starting at any element in row 0 and moving to (row + 1, col - 1), (row + 1, col), or (row + 1, col + 1).',
    constraints: ['1 <= n <= 100', '-100 <= matrix[i][j] <= 100'],
    examples: [
      { input: 'matrix = [[2,1,3],[6,5,4],[7,8,9]]', output: '13' },
      { input: 'matrix = [[-19,57],[-40,-5]]', output: '-59' },
    ],
    hints: [
      'Initialize dp = matrix[0][:] for the top row.',
      'For each subsequent row r, compute nxt[c] = matrix[r][c] + min(dp[max(0, c-1) : min(n, c+2)]).',
      'Return min(dp) after processing all rows.',
    ],
    approaches: {
      brute: { time: 'O(N * 3^N)', space: 'O(N)', summary: 'Explore all 3 downward branches per cell recursively.' },
      better: { time: 'O(N^2)', space: 'O(N^2)', summary: '2D memoized recursion or full DP table.' },
      optimal: {
        time: 'O(N^2)',
        space: 'O(N)',
        summary: 'Rolling 1D row DP taking minimum of adjacent previous-row entries.',
        python: `def minFallingPathSum(matrix):
    n = len(matrix)
    dp = matrix[0][:]
    for r in range(1, n):
        nxt = [0] * n
        for c in range(n):
            best = dp[c]
            if c > 0 and dp[c - 1] < best:
                best = dp[c - 1]
            if c + 1 < n and dp[c + 1] < best:
                best = dp[c + 1]
            nxt[c] = matrix[r][c] + best
        dp = nxt
    return min(dp)`,
      },
    },
    company_tags: ['Google', 'Amazon', 'Apple'],
    interview_followup: 'How does Minimum Falling Path Sum II (any column except exact same column) optimize from O(N^3) to O(N^2)?',
    function_name: 'minFallingPathSum',
    params: [{ name: 'matrix', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '3x3 min path', inputDisplay: '[[2,1,3],[6,5,4],[7,8,9]]', args: [[[2, 1, 3], [6, 5, 4], [7, 8, 9]]], expected: 13 },
      { id: 't2', label: 'Negatives', inputDisplay: '[[-19,57],[-40,-5]]', args: [[[-19, 57], [-40, -5]]], expected: -59, isHidden: true },
      { id: 't3', label: '1x1', inputDisplay: '[[-48]]', args: [[[-48]]], expected: -48, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w11-20',
    week_number: 11,
    title: 'Distinct Subsequences',
    difficulty: 'Hard',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: '2D String Matching DP (Reverse 1D)',
    pattern_trigger: 'Count ways s[..i] forms subsequence t[..j] -> Add dp[i-1][j-1] when s[i-1] == t[j-1], always plus skip dp[i-1][j].',
    visualizer_type: 'dp_table',
    concept_summary: 'Iterating target index j backward lets a single 1D array accumulate dp[j] += dp[j-1] cleanly without overwriting dependencies.',
    description: 'Given strings s and t, return the number of distinct subsequences of s that equal t.',
    constraints: ['1 <= s.length, t.length <= 1000', 'Answer fits in 32-bit signed integer'],
    examples: [
      { input: 's = "rabbbit", t = "rabbit"', output: '3' },
      { input: 's = "babgbag", t = "bag"', output: '5' },
    ],
    hints: [
      'If s.length < t.length, no subsequence can match; return 0.',
      'dp[j] = number of subsequences matching t[:j] using processed prefix of s.',
      'Walk j from len(t) down to 1 so dp[j - 1] is still the previous outer-loop value.',
    ],
    approaches: {
      brute: { time: 'O(2^N)', space: 'O(N)', summary: 'Recursion branching pick/skip on matching characters.' },
      better: { time: 'O(N * M)', space: 'O(N * M)', summary: '2D DP table indexed by prefixes of s and t.' },
      optimal: {
        time: 'O(N * M)',
        space: 'O(M)',
        summary: '1D backward-scan DP counting matched t prefixes.',
        python: `def numDistinct(s, t):
    m = len(t)
    if len(s) < m:
        return 0
    dp = [0] * (m + 1)
    dp[0] = 1
    for ch in s:
        for j in range(m, 0, -1):
            if ch == t[j - 1]:
                dp[j] += dp[j - 1]
    return dp[m]`,
      },
    },
    company_tags: ['Google', 'Amazon', 'Meta', 'Goldman Sachs'],
    interview_followup: 'Why must inner loop j run in descending order from len(t) down to 1?',
    function_name: 'numDistinct',
    params: [
      { name: 's', cppType: 'string', javaType: 'String' },
      { name: 't', cppType: 'string', javaType: 'String' },
    ],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'rabbbit -> rabbit', inputDisplay: '"rabbbit", "rabbit"', args: ['rabbbit', 'rabbit'], expected: 3 },
      { id: 't2', label: 'babgbag -> bag', inputDisplay: '"babgbag", "bag"', args: ['babgbag', 'bag'], expected: 5, isHidden: true },
      { id: 't3', label: 'Shorter source', inputDisplay: '"abc", "abcd"', args: ['abc', 'abcd'], expected: 0, isHidden: true },
    ],
  },

  // =========================================================================
  // WEEK 12: Tries, Intervals & Mixed Revision (10 Core + 10 Stretch = 20)
  // =========================================================================
  {
    problem_id: 'dsa-w12-01',
    week_number: 12,
    title: 'Implement Trie (Prefix Tree)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Trie (26-Way Prefix Tree)',
    pattern_trigger: 'O(L) prefix & whole-word lookup -> Node with children[26] (or dict) + isEnd boolean.',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Shares common prefixes across words so search and startsWith both run in O(word.length).',
    description: 'Simulate Trie operations [["insert",w], ["search",w], ["startsWith",p], ...] and return list of boolean results for search and startsWith.',
    constraints: ['1 <= ops <= 3 * 10^4'],
    examples: [{ input: '[["insert","apple"],["search","apple"],["search","app"],["startsWith","app"]]', output: '[true,false,true]' }],
    hints: ['Trie Node Design', 'Each node stores children map and isEnd flag.', 'search requires isEnd == true; startsWith only needs path existence.'],
    approaches: {
      brute: { time: 'O(N * L)', space: 'O(N * L)', summary: 'Scan word list for prefix matches.' },
      better: { time: 'O(L)', space: 'O(N * L)', summary: 'HashMap-child Trie.' },
      optimal: { time: 'O(L)', space: 'O(N * L)', summary: '26-slot array Trie.' },
    },
    company_tags: ['Google', 'Amazon', 'Microsoft', 'Flipkart', 'Adobe'],
    interview_followup: 'How do you support "." wildcard searches (Design Add and Search Words)?',
    function_name: 'runTrie',
    params: [{ name: 'ops', cppType: 'vector<vector<string>>&', javaType: 'String[][]' }],
    returnType: { cpp: 'vector<bool>', java: 'boolean[]' },
    test_cases: [
      {
        id: 't1',
        label: 'Sample',
        inputDisplay: 'insert apple; search apple, app; startsWith app',
        args: [[['insert', 'apple'], ['search', 'apple'], ['search', 'app'], ['startsWith', 'app']]],
        expected: [true, false, true],
      },
    ],
  },
  {
    problem_id: 'dsa-w12-02',
    week_number: 12,
    title: 'Insert Interval',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: '3-Phase Sorted Interval Merge',
    pattern_trigger: 'Insert interval into sorted non-overlapping list -> 1) Emit intervals ending before new; 2) Merge overlapping into new; 3) Emit remaining.',
    visualizer_type: 'heap_priority_queue',
    concept_summary: 'Already sorted input lets us insert and merge in O(N) without re-sorting.',
    description: 'Given sorted non-overlapping intervals and newInterval, insert and merge if necessary, returning sorted non-overlapping intervals.',
    constraints: ['0 <= intervals.length <= 10^4'],
    examples: [{ input: 'intervals = [[1,3],[6,9]], newInterval = [2,5]', output: '[[1,5],[6,9]]' }],
    hints: ['3-Phase Linear Scan', 'Phase 1: cur[1] < new[0].', 'Phase 2: cur[0] <= new[1] -> expand new[0]=min, new[1]=max.'],
    approaches: {
      brute: { time: 'O(N log N)', space: 'O(N)', summary: 'Append and run Merge Intervals.' },
      better: { time: 'O(N)', space: 'O(N)', summary: '3-phase linear scan.' },
      optimal: { time: 'O(N)', space: 'O(N)', summary: 'Single-pass 3-phase merge.' },
    },
    company_tags: ['Google', 'Amazon', 'Facebook', 'LinkedIn'],
    interview_followup: 'How can you find the overlap range in O(log N) using binary search?',
    function_name: 'insertInterval',
    params: [
      { name: 'intervals', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
      { name: 'newInterval', cppType: 'vector<int>&', javaType: 'int[]' },
    ],
    returnType: { cpp: 'vector<vector<int>>', java: 'int[][]' },
    test_cases: [
      { id: 't1', label: 'Merge', inputDisplay: '[[1,3],[6,9]], [2,5]', args: [[[1, 3], [6, 9]], [2, 5]], expected: [[1, 5], [6, 9]] },
    ],
  },
  {
    problem_id: 'dsa-w12-03',
    week_number: 12,
    title: 'Design Add and Search Words (Trie + Wildcard DFS)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Trie + Wildcard Branching DFS',
    pattern_trigger: 'Match "." against any child -> Branch DFS across all existing children when ch == ".". ',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Normal characters step directly; "." branches over at most 26 children.',
    description: 'Simulate [["addWord",w], ["search",pattern], ...] where pattern may contain "." matching any single letter, and return search booleans.',
    constraints: ['1 <= ops <= 10^4'],
    examples: [{ input: '[["addWord","bad"],["addWord","dad"],["search",".ad"],["search","b.."]]', output: '[true,true]' }],
    hints: ['Trie + DFS', 'Use helper dfs(idx, node).', 'If pattern[idx] == ".", return any(dfs(idx+1, child) for child in node.children).'],
    approaches: {
      brute: { time: 'O(N * L)', space: 'O(N * L)', summary: 'Regex/linear scan over word list.' },
      better: { time: 'O(L * 26^dots)', space: 'O(N * L)', summary: 'Trie + wildcard DFS.' },
      optimal: { time: 'O(L * 26^dots)', space: 'O(N * L)', summary: 'Trie + DFS with length pruning.' },
    },
    company_tags: ['Facebook', 'Amazon', 'Google'],
    interview_followup: 'How do you optimize if there are many words of different lengths?',
    function_name: 'runWordDict',
    params: [{ name: 'ops', cppType: 'vector<vector<string>>&', javaType: 'String[][]' }],
    returnType: { cpp: 'vector<bool>', java: 'boolean[]' },
    test_cases: [
      { id: 't1', label: 'Wildcards', inputDisplay: 'add bad,dad; search .ad, b..', args: [[['addWord', 'bad'], ['addWord', 'dad'], ['search', '.ad'], ['search', 'b..']]], expected: [true, true] },
    ],
  },
  {
    problem_id: 'dsa-w12-04',
    week_number: 12,
    title: 'Maximum XOR of Two Numbers in an Array (Bitwise Trie)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Binary Bitwise Trie (MSB to LSB)',
    pattern_trigger: 'Max pairwise XOR in O(32 * N) -> Insert 31-bit binary representations in Trie; query opposite bit (1 - bit) greedily from MSB.',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Maximizing XOR from the highest bit downward is always greedy-optimal because 2^k > sum(2^0..2^(k-1)).',
    description: 'Given an integer array nums, return the maximum result of nums[i] XOR nums[j].',
    constraints: ['1 <= nums.length <= 2 * 10^5'],
    examples: [{ input: 'nums = [3,10,5,25,2,8]', output: '28' }],
    hints: ['32-Bit Binary Trie', 'Build binary trie bit 30 down to 0.', 'For each x, walk bit 30..0 taking (1 - bit) whenever child exists.'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(1)', summary: 'Test all pairs.' },
      better: { time: 'O(32 * N)', space: 'O(N)', summary: 'Prefix HashSet guessing bits MSB to LSB.' },
      optimal: { time: 'O(32 * N)', space: 'O(32 * N)', summary: 'Bitwise Trie greedy opposite-bit walk.' },
    },
    company_tags: ['Google', 'Amazon', 'DE Shaw'],
    interview_followup: 'How do you answer offline queries max XOR with element <= m (Maximum XOR With an Element From Array)?',
    function_name: 'findMaximumXOR',
    params: [{ name: 'nums', cppType: 'vector<int>&', javaType: 'int[]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '28', inputDisplay: '[3,10,5,25,2,8]', args: [[3, 10, 5, 25, 2, 8]], expected: 28 },
    ],
  },
  {
    problem_id: 'dsa-w12-05',
    week_number: 12,
    title: 'Spiral Matrix (Cross-Topic Simulation)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: '4-Boundary Matrix Walk',
    pattern_trigger: 'Clockwise spiral traversal -> Maintain top, bottom, left, right boundaries; check top <= bottom and left <= right before reverse walks.',
    visualizer_type: 'two_pointers_array',
    concept_summary: 'Boundary guards before bottom and left passes prevent duplicate elements on 1-row or 1-column matrices.',
    description: 'Given an m x n matrix, return all elements of the matrix in spiral order.',
    constraints: ['1 <= m, n <= 10'],
    examples: [{ input: 'matrix = [[1,2,3],[4,5,6],[7,8,9]]', output: '[1,2,3,6,9,8,7,4,5]' }],
    hints: ['4-Boundary Contraction', 'Loop while top <= bottom and left <= right.', 'Guard if top <= bottom for right->left; guard if left <= right for bottom->top.'],
    approaches: {
      brute: { time: 'O(M*N)', space: 'O(M*N)', summary: 'Direction-turn simulation with visited grid.' },
      better: { time: 'O(M*N)', space: 'O(1) aux', summary: '4-boundary layer peeling.' },
      optimal: { time: 'O(M*N)', space: 'O(1) aux', summary: '4-boundary spiral traversal.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Paytm', 'Adobe'],
    interview_followup: 'How do you generate an N x N Spiral Matrix II?',
    function_name: 'spiralOrder',
    params: [{ name: 'matrix', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'vector<int>', java: 'List<Integer>' },
    test_cases: [
      { id: 't1', label: '3x3', inputDisplay: '3x3 matrix', args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], expected: [1, 2, 3, 6, 9, 8, 7, 4, 5] },
    ],
  },
  {
    problem_id: 'dsa-w12-06',
    week_number: 12,
    title: 'Rotate Image (90° Clockwise In-Place)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Transpose + Reverse Rows',
    pattern_trigger: 'Rotate NxN matrix 90° clockwise in-place -> Transpose across main diagonal, then reverse every row.',
    visualizer_type: 'two_pointers_array',
    concept_summary: 'Linear algebra decomposition avoids tricky 4-way corner index arithmetic.',
    description: 'Rotate an n x n 2D matrix by 90 degrees clockwise in-place and return it.',
    constraints: ['1 <= n <= 20'],
    examples: [{ input: 'matrix = [[1,2,3],[4,5,6],[7,8,9]]', output: '[[7,4,1],[8,5,2],[9,6,3]]' }],
    hints: ['Transpose + Reverse', 'Swap matrix[i][j] with matrix[j][i] for j > i.', 'Reverse each row in place.'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(N^2)', summary: 'Copy to rotated[c][n-1-r].' },
      better: { time: 'O(N^2)', space: 'O(1)', summary: '4-cell cycle rotation.' },
      optimal: { time: 'O(N^2)', space: 'O(1)', summary: 'Transpose + row reverse.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Adobe', 'TCS Digital'],
    interview_followup: 'How do you rotate 90° COUNTER-clockwise?',
    function_name: 'rotateMatrix',
    params: [{ name: 'matrix', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'vector<vector<int>>', java: 'int[][]' },
    test_cases: [
      { id: 't1', label: '3x3', inputDisplay: '3x3 matrix', args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], expected: [[7, 4, 1], [8, 5, 2], [9, 6, 3]] },
    ],
  },
  {
    problem_id: 'dsa-w12-07',
    week_number: 12,
    title: 'Set Matrix Zeroes (O(1) Space Markers)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'In-Place Row/Col Header Flags',
    pattern_trigger: 'Zero entire row/col in O(1) space -> Use row 0 and col 0 as marker arrays plus one col0 boolean.',
    visualizer_type: 'two_pointers_array',
    concept_summary: 'Updating inner cells bottom-up prevents overwriting the header markers prematurely.',
    description: 'Given an m x n integer matrix, if an element is 0, set its entire row and column to 0s in-place and return the matrix.',
    constraints: ['1 <= m, n <= 200'],
    examples: [{ input: 'matrix = [[1,1,1],[1,0,1],[1,1,1]]', output: '[[1,0,1],[0,0,0],[1,0,1]]' }],
    hints: ['First-Row / First-Col Flags', 'Track col0 = false separately because matrix[0][0] overlaps row 0 and col 0.', 'Fill bottom-up from row m-1 down to 0, col n-1 down to 1, then apply col0.'],
    approaches: {
      brute: { time: 'O(M*N*(M+N))', space: 'O(M*N)', summary: 'Copy matrix and zero rows/cols.' },
      better: { time: 'O(M*N)', space: 'O(M + N)', summary: 'Two boolean arrays rowZero[m], colZero[n].' },
      optimal: { time: 'O(M*N)', space: 'O(1)', summary: 'Row 0 + Col 0 in-place header flags.' },
    },
    company_tags: ['Amazon', 'Microsoft', 'Flipkart', 'Adobe'],
    interview_followup: 'Why do we iterate backward when zeroing using row 0 and col 0?',
    function_name: 'setZeroes',
    params: [{ name: 'matrix', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'vector<vector<int>>', java: 'int[][]' },
    test_cases: [
      { id: 't1', label: '3x3', inputDisplay: '[[1,1,1],[1,0,1],[1,1,1]]', args: [[[1, 1, 1], [1, 0, 1], [1, 1, 1]]], expected: [[1, 0, 1], [0, 0, 0], [1, 0, 1]] },
    ],
  },
  {
    problem_id: 'dsa-w12-08',
    week_number: 12,
    title: 'Meeting Rooms II (Min Conference Rooms)',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: true,
    pattern_tag: 'Min-Heap End Times / Sweep Line',
    pattern_trigger: 'Minimum rooms for all meetings -> Sort by start; push end times into Min-Heap, pop if earliest end <= cur.start.',
    visualizer_type: 'heap_priority_queue',
    concept_summary: 'Heap size at the end (or max active count in sweep line) equals minimum rooms required.',
    description: 'Given an array of meeting time intervals [start, end], return the minimum number of conference rooms required.',
    constraints: ['1 <= intervals.length <= 10^4'],
    examples: [{ input: 'intervals = [[0,30],[5,10],[15,20]]', output: '2' }],
    hints: ['Sort by Start + Min-Heap of End Times', 'Sort intervals by start.', 'If heap non-empty and heap[0] <= start, pop; push end.'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(1)', summary: 'Check overlaps per meeting.' },
      better: { time: 'O(N log N)', space: 'O(N)', summary: 'Min-heap of active end times.' },
      optimal: { time: 'O(N log N)', space: 'O(N)', summary: 'Sorted start/end two-pointer sweep.' },
    },
    company_tags: ['Google', 'Amazon', 'Facebook', 'Uber', 'Flipkart'],
    interview_followup: 'How do you track WHICH specific room each meeting gets assigned to?',
    function_name: 'minMeetingRooms',
    params: [{ name: 'intervals', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '2 rooms', inputDisplay: '[[0,30],[5,10],[15,20]]', args: [[[0, 30], [5, 10], [15, 20]]], expected: 2 },
    ],
  },
  {
    problem_id: 'dsa-w12-09',
    week_number: 12,
    title: 'Minimum Number of Arrows to Burst Balloons',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Greedy Interval Piercing (Sort by End)',
    pattern_trigger: 'Minimum points hitting every interval -> Sort by END; shoot arrow at current end, skip all intervals with start <= arrow.',
    visualizer_type: 'heap_priority_queue',
    concept_summary: 'Identical greedy end-sorting principle as Activity Selection.',
    description: 'Given horizontal balloon spans [x_start, x_end], return the minimum number of vertical arrows required to burst all balloons.',
    constraints: ['1 <= points.length <= 10^5'],
    examples: [{ input: 'points = [[10,16],[2,8],[1,6],[7,12]]', output: '2' }],
    hints: ['Sort by End Coordinate', 'Shoot first arrow at points[0][1].', 'Whenever next[0] > arrow, increment arrows and move arrow = next[1].'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(N)', summary: 'Greedy overlap set.' },
      better: { time: 'O(N log N)', space: 'O(1)', summary: 'Sort by end and pierce greedily.' },
      optimal: { time: 'O(N log N)', space: 'O(1)', summary: 'Sort by end coordinate.' },
    },
    company_tags: ['Amazon', 'Goldman Sachs', 'Paytm'],
    interview_followup: 'Watch out for integer subtraction comparator overflow in C++/Java: why use Integer.compare instead of a - b?',
    function_name: 'findMinArrowShots',
    params: [{ name: 'points', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '2 arrows', inputDisplay: '[[10,16],[2,8],[1,6],[7,12]]', args: [[[10, 16], [2, 8], [1, 6], [7, 12]]], expected: 2 },
    ],
  },
  {
    problem_id: 'dsa-w12-10',
    week_number: 12,
    title: 'Interval List Intersections',
    difficulty: 'Medium',
    is_must_do: true,
    is_last_minute_100: false,
    pattern_tag: 'Two-Pointer Interval Intersection',
    pattern_trigger: 'Intersect two sorted interval lists -> Overlap = [max(s1, s2), min(e1, e2)] if lo <= hi; advance whichever ends first.',
    visualizer_type: 'two_pointers_array',
    concept_summary: 'The interval with the smaller end time cannot overlap any later interval in the other list.',
    description: 'Given two lists of closed disjoint sorted intervals firstList and secondList, return the intersection of these two interval lists.',
    constraints: ['0 <= len <= 1000'],
    examples: [{ input: 'A = [[0,2],[5,10],[13,23],[24,25]], B = [[1,5],[8,12],[15,24],[25,26]]', output: '[[1,2],[5,5],[8,10],[15,23],[24,24],[25,25]]' }],
    hints: ['Two Pointers on Sorted Intervals', 'lo = max(A[i][0], B[j][0]), hi = min(A[i][1], B[j][1]).', 'If lo <= hi append [lo, hi]; advance i if A[i][1] < B[j][1] else j.'],
    approaches: {
      brute: { time: 'O(M * N)', space: 'O(1)', summary: 'Intersect all pairs.' },
      better: { time: 'O(M + N)', space: 'O(1)', summary: 'Two pointers advancing earliest-ending interval.' },
      optimal: { time: 'O(M + N)', space: 'O(1) aux', summary: 'Linear two-pointer intersection.' },
    },
    company_tags: ['Facebook', 'Uber', 'Google', 'Amazon'],
    interview_followup: 'How do you find the UNION of two sorted interval lists instead?',
    function_name: 'intervalIntersection',
    params: [
      { name: 'firstList', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
      { name: 'secondList', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
    ],
    returnType: { cpp: 'vector<vector<int>>', java: 'int[][]' },
    test_cases: [
      {
        id: 't1',
        label: 'Sample',
        inputDisplay: 'A & B intervals',
        args: [[[0, 2], [5, 10], [13, 23], [24, 25]], [[1, 5], [8, 12], [15, 24], [25, 26]]],
        expected: [[1, 2], [5, 5], [8, 10], [15, 23], [24, 24], [25, 25]],
      },
    ],
  },
  // Week 12 Stretch (5)
  {
    problem_id: 'dsa-w12-11',
    week_number: 12,
    title: 'Word Search II (Trie + Grid Backtracking)',
    difficulty: 'Hard',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Trie-Pruned Grid DFS',
    pattern_trigger: 'Search 10^4 dictionary words on one board -> Build Trie of words and walk board once, pruning matched leaves.',
    visualizer_type: 'graph_bfs_dfs',
    concept_summary: 'Pruning dead Trie leaf nodes as words are found eliminates redundant revisits on big boards.',
    description: 'Given an m x n board of characters and list of words, return all sorted words on the board.',
    constraints: ['1 <= m, n <= 12'],
    examples: [{ input: 'board = [["o","a","a","n"],["e","t","a","e"],["i","h","k","r"],["i","f","l","v"]], words = ["oath","pea","eat","rain"]', output: '["eat","oath"]' }],
    hints: ['Trie + In-Place Grid DFS', 'Insert all words into Trie storing node.word at end.', 'Walk grid following Trie edges; clear node.word once collected to deduplicate.'],
    approaches: {
      brute: { time: 'O(W * M*N * 3^L)', space: 'O(L)', summary: 'Run Word Search I per word.' },
      better: { time: 'O(M*N * 3^L)', space: 'O(W * L)', summary: 'Single Trie + DFS pass.' },
      optimal: { time: 'O(M*N * 3^L)', space: 'O(W * L)', summary: 'Trie + DFS + leaf pruning.' },
    },
    company_tags: ['Amazon', 'Google', 'Microsoft', 'Airbnb'],
    interview_followup: 'Why does pruning empty Trie leaf nodes drastically speed up overlapping-prefix inputs?',
    function_name: 'findWords',
    params: [
      { name: 'board', cppType: 'vector<vector<string>>&', javaType: 'String[][]' },
      { name: 'words', cppType: 'vector<string>&', javaType: 'String[]' },
    ],
    returnType: { cpp: 'vector<string>', java: 'List<String>' },
    test_cases: [
      {
        id: 't1',
        label: 'eat, oath',
        inputDisplay: '4x4 board, 4 words',
        args: [[['o', 'a', 'a', 'n'], ['e', 't', 'a', 'e'], ['i', 'h', 'k', 'r'], ['i', 'f', 'l', 'v']], ['oath', 'pea', 'eat', 'rain']],
        expected: ['eat', 'oath'],
      },
    ],
  },
  {
    problem_id: 'dsa-w12-12',
    week_number: 12,
    title: 'LFU Cache (Frequency Buckets + DLL)',
    difficulty: 'Hard',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'KeyMap + FreqMap of Doubly Linked Lists',
    pattern_trigger: 'O(1) get/put evicting least frequently used (tie-break LRU) -> Maintain minFreq + dict[freq] -> Doubly Linked List.',
    visualizer_type: 'linked_list_stack',
    concept_summary: 'Incrementing a key frequency moves its node from freqList[f] to freqList[f+1] in O(1), updating minFreq if freqList[minFreq] empties.',
    description: 'Execute LFU Cache ops given capacity and ops ([["put",k,v], ["get",k], ...]) and return all get outputs.',
    constraints: ['0 <= capacity <= 10^4'],
    examples: [{ input: 'cap=2, put(1,1), put(2,2), get(1), put(3,3), get(2), get(3)', output: '[1,-1,3]' }],
    hints: ['Two HashMaps + DLL per Frequency', 'keyToNode[key], freqToDLL[freq], minFreq.', 'On capacity overflow, pop tail of freqToDLL[minFreq]; on new insert set minFreq = 1.'],
    approaches: {
      brute: { time: 'O(N) per op', space: 'O(C)', summary: 'Linear scan for min freq.' },
      better: { time: 'O(log C)', space: 'O(C)', summary: 'Balanced BST / TreeSet.' },
      optimal: { time: 'O(1)', space: 'O(C)', summary: 'keyMap + freqMap<DLL> + minFreq tracker.' },
    },
    company_tags: ['Google', 'Amazon', 'Microsoft', 'DE Shaw'],
    interview_followup: 'When does minFreq ever decrease vs increase by 1?',
    function_name: 'runLFUCache',
    params: [
      { name: 'capacity', cppType: 'int', javaType: 'int' },
      { name: 'ops', cppType: 'vector<vector<string>>&', javaType: 'String[][]' },
    ],
    returnType: { cpp: 'vector<int>', java: 'int[]' },
    test_cases: [
      {
        id: 't1',
        label: 'Evict 2',
        inputDisplay: 'cap=2, put(1,1), put(2,2), get(1), put(3,3), get(2), get(3)',
        args: [2, [['put', 1, 1], ['put', 2, 2], ['get', 1], ['put', 3, 3], ['get', 2], ['get', 3]]],
        expected: [1, -1, 3],
      },
    ],
  },
  {
    problem_id: 'dsa-w12-13',
    week_number: 12,
    title: 'Longest Increasing Path in a Matrix (DAG + Memo)',
    difficulty: 'Hard',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Grid DFS + Memoization',
    pattern_trigger: 'Strictly increasing neighbors guarantee NO cycles -> Memoize dfs(r, c) without needing visited flags.',
    visualizer_type: 'dp_table',
    concept_summary: 'Strict inequality turns any matrix into a DAG, so memoized DFS visits each cell once in O(M*N).',
    description: 'Given an m x n integers matrix, return the length of the longest strictly increasing path in matrix.',
    constraints: ['1 <= m, n <= 200'],
    examples: [{ input: 'matrix = [[9,9,4],[6,6,8],[2,1,1]]', output: '4' }],
    hints: ['DAG Memoized DFS', 'Because next > curr, cycles are impossible.', 'memo[r][c] = 1 + max(dfs(nr, nc) for valid strictly larger neighbors).'],
    approaches: {
      brute: { time: 'O(4^(M*N))', space: 'O(M*N)', summary: 'Unmemoized DFS.' },
      better: { time: 'O(M*N)', space: 'O(M*N)', summary: 'Topological sort peeling outdegree 0.' },
      optimal: { time: 'O(M*N)', space: 'O(M*N)', summary: 'DFS + memoization.' },
    },
    company_tags: ['Google', 'Amazon', 'Uber'],
    interview_followup: 'How do you solve this using Kahn topological sort without recursion?',
    function_name: 'longestIncreasingPath',
    params: [{ name: 'matrix', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: 'Length 4', inputDisplay: '[[9,9,4],[6,6,8],[2,1,1]]', args: [[[9, 9, 4], [6, 6, 8], [2, 1, 1]]], expected: 4 },
    ],
  },
  {
    problem_id: 'dsa-w12-14',
    week_number: 12,
    title: 'Design Search Autocomplete / Top Suggestions',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Trie + Top-3 Frequency Cache',
    pattern_trigger: 'Autocomplete prefix suggestions -> Trie node caches or collects matching sentences sorted by (-freq, lex).',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Storing top-k sentences at each Trie node makes prefix queries O(1) after prefix walk.',
    description: 'Given sentences, frequencies, and a prefix string, return the top 3 hot sentences starting with prefix sorted by frequency desc then ASCII asc.',
    constraints: ['1 <= sentences.length <= 200'],
    examples: [{ input: 'sentences=["i love you","island","ironman","i love leetcode"], times=[5,3,2,2], prefix="i "', output: '["i love you","i love leetcode"]' }],
    hints: ['Trie + Custom Comparator', 'Sort by (-freq, sentence).', 'Filter matching prefix (or traverse Trie subtree).'],
    approaches: {
      brute: { time: 'O(N log N)', space: 'O(N)', summary: 'Filter and sort.' },
      better: { time: 'O(P + K log K)', space: 'O(N * L)', summary: 'Trie subtree collection.' },
      optimal: { time: 'O(P)', space: 'O(N * L)', summary: 'Trie caching top-3 hot list at each node.' },
    },
    company_tags: ['Google', 'Amazon', 'Microsoft', 'Flipkart'],
    interview_followup: 'How does storing top-3 at every Trie node affect memory vs query latency?',
    function_name: 'autocompleteTop3',
    params: [
      { name: 'sentences', cppType: 'vector<string>&', javaType: 'String[]' },
      { name: 'times', cppType: 'vector<int>&', javaType: 'int[]' },
      { name: 'prefix', cppType: 'string', javaType: 'String' },
    ],
    returnType: { cpp: 'vector<string>', java: 'List<String>' },
    test_cases: [
      {
        id: 't1',
        label: 'Prefix "i "',
        inputDisplay: '4 sentences, prefix "i "',
        args: [['i love you', 'island', 'ironman', 'i love leetcode'], [5, 3, 2, 2], 'i '],
        expected: ['i love you', 'i love leetcode'],
      },
    ],
  },
  {
    problem_id: 'dsa-w12-15',
    week_number: 12,
    title: 'My Calendar I (Interval Overlap Check)',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Interval Overlap / Balanced BST',
    pattern_trigger: 'Two half-open events [s1, e1) and [s2, e2) overlap iff s1 < e2 && s2 < e1 -> Binary search / TreeMap floor & ceiling check.',
    visualizer_type: 'heap_priority_queue',
    concept_summary: 'The canonical 1-line interval overlap predicate s1 < e2 && s2 < e1 works for all half-open intervals.',
    description: 'Given a sequence of booking requests [start, end), return a boolean array indicating whether each event can be booked without double booking.',
    constraints: ['1 <= bookings <= 1000'],
    examples: [{ input: 'bookings = [[10,20],[15,25],[20,30]]', output: '[true,false,true]' }],
    hints: ['Overlap Predicate s1 < e2 && s2 < e1', 'Check neighbors in sorted booked list or TreeMap.', 'Insert if no neighbor overlaps.'],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(N)', summary: 'Check all prior booked events.' },
      better: { time: 'O(N log N)', space: 'O(N)', summary: 'Binary search / TreeMap predecessor & successor.' },
      optimal: { time: 'O(N log N)', space: 'O(N)', summary: 'Balanced BST (TreeMap / bisect) neighbor check.' },
    },
    company_tags: ['Google', 'Amazon', 'Uber', 'Razorpay'],
    interview_followup: 'How do you generalize to My Calendar II (allow double booking, reject triple booking)?',
    function_name: 'bookEvents',
    params: [{ name: 'bookings', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'vector<bool>', java: 'boolean[]' },
    test_cases: [
      { id: 't1', label: 'Bookings', inputDisplay: '[[10,20],[15,25],[20,30]]', args: [[[10, 20], [15, 25], [20, 30]]], expected: [true, false, true] },
    ],
  },
  {
    problem_id: 'dsa-w12-16',
    week_number: 12,
    title: 'Replace Words',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Trie Shortest Prefix Match',
    pattern_trigger: 'Replace sentence words with shortest root prefix -> Insert roots into a Trie and stop at the FIRST terminal node.',
    visualizer_type: 'tree_traversal',
    concept_summary: 'Halting the Trie walk at the first terminal flag guarantees shortest-prefix replacement in O(word_length) time per token.',
    description: 'Given a dictionary of root words and a space-separated sentence, replace every word in sentence that starts with one or more roots by the shortest matching root.',
    constraints: ['1 <= dictionary.length <= 1000', '1 <= sentence.length <= 10^6'],
    examples: [
      { input: 'dictionary = ["cat","bat","rat"], sentence = "the cattle was rattled by the battery"', output: '"the cat was rat by the bat"' },
      { input: 'dictionary = ["a","b","c"], sentence = "aadsfasf absbs bbab cadsfafs"', output: '"a a b c"' },
    ],
    hints: [
      'Build a Trie storing all words in dictionary with an end marker on leaf/terminal nodes.',
      'For each word in sentence.split(" "), traverse characters from Trie root.',
      'Stop immediately when hitting a terminal marker (shortest prefix) or missing child (keep original word).',
    ],
    approaches: {
      brute: { time: 'O(W * D * L)', space: 'O(D * L)', summary: 'Sort roots by length and test startswith for every root on each word.' },
      better: { time: 'O(D * L + N * L^2)', space: 'O(D * L)', summary: 'HashSet prefix check testing prefixes of length 1..len(word).' },
      optimal: {
        time: 'O(D * L + S)',
        space: 'O(D * L)',
        summary: 'Trie insertion plus single character-by-character walk returning earliest terminal prefix.',
        python: `def replaceWords(dictionary, sentence):
    trie = {}
    for root in dictionary:
        node = trie
        for ch in root:
            node = node.setdefault(ch, {})
        node['#'] = True

    def shortest_root(word):
        node = trie
        for i, ch in enumerate(word):
            if '#' in node:
                return word[:i]
            if ch not in node:
                return word
            node = node[ch]
        return word

    return ' '.join(shortest_root(w) for w in sentence.split(' '))`,
      },
    },
    company_tags: ['Uber', 'Amazon', 'Google'],
    interview_followup: 'How would you optimize memory if roots can share long non-branching chains (Radix Tree)?',
    function_name: 'replaceWords',
    params: [
      { name: 'dictionary', cppType: 'vector<string>&', javaType: 'String[]' },
      { name: 'sentence', cppType: 'string', javaType: 'String' },
    ],
    returnType: { cpp: 'string', java: 'String' },
    test_cases: [
      { id: 't1', label: 'Standard sentence', inputDisplay: '["cat","bat","rat"], sentence', args: [['cat', 'bat', 'rat'], 'the cattle was rattled by the battery'], expected: 'the cat was rat by the bat' },
      { id: 't2', label: 'Single chars', inputDisplay: '["a","b","c"], sentence', args: [['a', 'b', 'c'], 'aadsfasf absbs bbab cadsfafs'], expected: 'a a b c', isHidden: true },
      { id: 't3', label: 'Nested roots', inputDisplay: '["a","aa","aaa","aaaa"], sentence', args: [['a', 'aa', 'aaa', 'aaaa'], 'a aa a aaaa aaa aaa aaa aaaaaa bbb baba ababa'], expected: 'a a a a a a a a bbb baba a', isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w12-17',
    week_number: 12,
    title: 'Meeting Rooms',
    difficulty: 'Easy',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Interval Sort & Adjacent Overlap Check',
    pattern_trigger: 'Check if any pair of intervals overlaps -> Sort by start time and verify intervals[i][0] >= intervals[i-1][1].',
    visualizer_type: 'heap_priority_queue',
    concept_summary: 'After sorting by start time, only adjacent intervals can create the earliest conflict.',
    description: 'Given an array of meeting time intervals intervals[i] = [start_i, end_i], return true if a person can attend all meetings without any overlap.',
    constraints: ['0 <= intervals.length <= 10^4', '0 <= start_i < end_i <= 10^6'],
    examples: [
      { input: 'intervals = [[0,30],[5,10],[15,20]]', output: 'false' },
      { input: 'intervals = [[7,10],[2,4]]', output: 'true' },
    ],
    hints: [
      'Sort intervals by start time ascending.',
      'Compare each interval start with the previous interval end.',
      'Boundary equality prevEnd == nextStart is allowed (non-overlapping).',
    ],
    approaches: {
      brute: { time: 'O(N^2)', space: 'O(1)', summary: 'Check overlap between all pairs (i, j).' },
      better: { time: 'O(N log N)', space: 'O(N)', summary: 'Sort copy of intervals and verify non-decreasing boundary order.' },
      optimal: {
        time: 'O(N log N)',
        space: 'O(1) extra / O(N) copy',
        summary: 'Sort by start time and ensure next.start >= prev.end for all adjacent pairs.',
        python: `def canAttendMeetings(intervals):
    ordered = sorted(intervals, key=lambda x: x[0])
    for i in range(1, len(ordered)):
        if ordered[i][0] < ordered[i - 1][1]:
            return False
    return True`,
      },
    },
    company_tags: ['Meta', 'Amazon', 'Google', 'Microsoft'],
    interview_followup: 'How does Meeting Rooms II extend this from conflict detection to counting peak overlap?',
    function_name: 'canAttendMeetings',
    params: [{ name: 'intervals', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'Overlap', inputDisplay: '[[0,30],[5,10],[15,20]]', args: [[[0, 30], [5, 10], [15, 20]]], expected: false },
      { id: 't2', label: 'Disjoint unsorted', inputDisplay: '[[7,10],[2,4]]', args: [[[7, 10], [2, 4]]], expected: true, isHidden: true },
      { id: 't3', label: 'Touching endpoint', inputDisplay: '[[1,5],[5,8]]', args: [[[1, 5], [5, 8]]], expected: true, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w12-18',
    week_number: 12,
    title: 'Car Pooling',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Sweep-Line / Difference Array',
    pattern_trigger: 'Range passenger deltas [p, from, to] vs capacity -> Add +p at from, -p at to, sweep stops checking running load <= capacity.',
    visualizer_type: 'heap_priority_queue',
    concept_summary: 'Prefix summing a difference array converts arbitrary pickup/dropoff segments into a single linear capacity check.',
    description: 'Given trips[i] = [numPassengers, from, to] along a one-way highway and vehicle capacity, return true if you can pick up and drop off all passengers without ever exceeding capacity.',
    constraints: ['1 <= trips.length <= 1000', '0 <= from < to <= 1000'],
    examples: [
      { input: 'trips = [[2,1,5],[3,3,7]], capacity = 4', output: 'false' },
      { input: 'trips = [[2,1,5],[3,3,7]], capacity = 5', output: 'true' },
    ],
    hints: [
      'A trip ending at stop X drops off passengers before any new pickup at stop X.',
      'Accumulate net change events[from] += p and events[to] -= p (either fixed 1001 array or sorted event points).',
      'Sweep stops ascending checking cur_passengers <= capacity at every step.',
    ],
    approaches: {
      brute: { time: 'O(N * Range)', space: 'O(Range)', summary: 'Increment seat usage at every integer mile between from and to-1.' },
      better: { time: 'O(N log N)', space: 'O(N)', summary: 'Sort pickup/dropoff event pairs processing -p before +p at ties.' },
      optimal: {
        time: 'O(N log N) or O(N + maxStop)',
        space: 'O(N)',
        summary: 'Sorted event map summing net load changes and testing load <= capacity.',
        python: `from collections import defaultdict

def carPooling(trips, capacity):
    events = defaultdict(int)
    for p, f, t in trips:
        events[f] += p
        events[t] -= p
    cur = 0
    for stop in sorted(events):
        cur += events[stop]
        if cur > capacity:
            return False
    return True`,
      },
    },
    company_tags: ['Google', 'Amazon', 'Lyft', 'Uber'],
    interview_followup: 'Why does combining events[f] += p and events[t] -= p at the same stop automatically prioritize drop-offs?',
    function_name: 'carPooling',
    params: [
      { name: 'trips', cppType: 'vector<vector<int>>&', javaType: 'int[][]' },
      { name: 'capacity', cppType: 'int', javaType: 'int' },
    ],
    returnType: { cpp: 'bool', java: 'boolean' },
    test_cases: [
      { id: 't1', label: 'Exceeds at 3', inputDisplay: '[[2,1,5],[3,3,7]], 4', args: [[[2, 1, 5], [3, 3, 7]], 4], expected: false },
      { id: 't2', label: 'Exact capacity 5', inputDisplay: '[[2,1,5],[3,3,7]], 5', args: [[[2, 1, 5], [3, 3, 7]], 5], expected: true, isHidden: true },
      { id: 't3', label: 'Swap at stop 5', inputDisplay: '[[2,1,5],[3,5,7]], 3', args: [[[2, 1, 5], [3, 5, 7]], 3], expected: true, isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w12-19',
    week_number: 12,
    title: 'Game of Life',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: 'Bit-Packed Simultaneous Matrix State',
    pattern_trigger: 'Simultaneous cellular automaton update -> Store (nextState << 1) | curState so neighbor reads always see (cell & 1).',
    visualizer_type: 'dp_table',
    concept_summary: 'Bit-0 preserves original state while bit-1 records next generation, updating arbitrary grids simultaneously in O(1) extra space.',
    description: 'Given an m x n Conway’s Game of Life binary grid (1 = live, 0 = dead), compute the next state simultaneously using standard 8-neighbor rules and return the resulting matrix.',
    constraints: ['1 <= m, n <= 25'],
    examples: [
      { input: 'board = [[0,1,0],[0,0,1],[1,1,1],[0,0,0]]', output: '[[0,0,0],[1,0,1],[0,1,1],[0,1,0]]' },
      { input: 'board = [[1,1],[1,0]]', output: '[[1,1],[1,1]]' },
    ],
    hints: [
      'A live cell survives with 2 or 3 live neighbors; a dead cell reproduces with exactly 3 live neighbors.',
      'To avoid reading already-mutated cells, mask neighbors with (grid[nr][nc] & 1).',
      'Write next bit into bit 1 (`grid[r][c] |= 2`) and shift right (`>>= 1`) in a final pass.',
    ],
    approaches: {
      brute: { time: 'O(M * N)', space: 'O(M * N)', summary: 'Read from original copy while writing next state into a new matrix.' },
      better: { time: 'O(M * N)', space: 'O(1)', summary: 'Encode 4 transition states (e.g., 2, 3) in-place, then normalize.' },
      optimal: {
        time: 'O(M * N)',
        space: 'O(1) working bits',
        summary: '2-bit state packing (bit 0 = old, bit 1 = new) followed by single right-shift pass.',
        python: `def gameOfLife(board):
    m, n = len(board), len(board[0])
    g = [row[:] for row in board]
    for r in range(m):
        for c in range(n):
            live = 0
            for dr in (-1, 0, 1):
                for dc in (-1, 0, 1):
                    if dr == 0 and dc == 0:
                        continue
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < m and 0 <= nc < n:
                        live += g[nr][nc] & 1
            if g[r][c] & 1:
                if live == 2 or live == 3:
                    g[r][c] |= 2
            elif live == 3:
                g[r][c] |= 2
    for r in range(m):
        for c in range(n):
            g[r][c] >>= 1
    return g`,
      },
    },
    company_tags: ['Dropbox', 'Google', 'Amazon', 'Bloomberg'],
    interview_followup: 'How do you handle an infinite board where only active coordinates are stored in a sparse set?',
    function_name: 'gameOfLife',
    params: [{ name: 'board', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'vector<vector<int>>', java: 'int[][]' },
    test_cases: [
      {
        id: 't1',
        label: '4x3 step',
        inputDisplay: '[[0,1,0],[0,0,1],[1,1,1],[0,0,0]]',
        args: [[[0, 1, 0], [0, 0, 1], [1, 1, 1], [0, 0, 0]]],
        expected: [[0, 0, 0], [1, 0, 1], [0, 1, 1], [0, 1, 0]],
      },
      { id: 't2', label: '2x2 block', inputDisplay: '[[1,1],[1,0]]', args: [[[1, 1], [1, 0]]], expected: [[1, 1], [1, 1]], isHidden: true },
    ],
  },
  {
    problem_id: 'dsa-w12-20',
    week_number: 12,
    title: 'Count Square Submatrices with All Ones',
    difficulty: 'Medium',
    is_must_do: false,
    is_last_minute_100: false,
    pattern_tag: '2D Maximal Square Sum DP',
    pattern_trigger: 'Count all 1s squares ending at (r, c) -> Largest square side dp[r][c] = 1 + min(up, left, diag) equals square count ending at (r, c).',
    visualizer_type: 'dp_table',
    concept_summary: 'Every cell (r, c) with maximal square size k contributes exact 1x1, 2x2, ..., kxk squares anchored at bottom-right (r, c).',
    description: 'Given an m x n matrix of ones and zeros, return the total number of square submatrices that contain all ones.',
    constraints: ['1 <= m, n <= 300', 'matrix[i][j] is 0 or 1'],
    examples: [
      { input: 'matrix = [[0,1,1,1],[1,1,1,1],[0,1,1,1]]', output: '15' },
      { input: 'matrix = [[1,0,1],[1,1,0],[1,1,0]]', output: '7' },
    ],
    hints: [
      'A k x k square ending at bottom-right (r, c) exists iff 1x1..kxk all exist.',
      'So dp[r][c] (max side ending at (r, c)) equals the exact number of squares ending there.',
      'Accumulate sum(dp[r][c]) over all cells using 1 + min(dp[c], dp[c-1], prevDiag).',
    ],
    approaches: {
      brute: { time: 'O(M * N * min(M, N)^2)', space: 'O(1)', summary: 'Expand square size k at every starting cell and verify.' },
      better: { time: 'O(M * N)', space: 'O(M * N)', summary: '2D DP summing largest-square side values.' },
      optimal: {
        time: 'O(M * N)',
        space: 'O(N)',
        summary: '1D rolling DP accumulating max-square side sizes ending at each cell.',
        python: `def countSquares(matrix):
    m, n = len(matrix), len(matrix[0])
    dp = [0] * (n + 1)
    total = 0
    for r in range(m):
        prev_diag = 0
        for c in range(1, n + 1):
            temp = dp[c]
            if matrix[r][c - 1] == 1:
                dp[c] = 1 + min(dp[c], dp[c - 1], prev_diag)
                total += dp[c]
            else:
                dp[c] = 0
            prev_diag = temp
    return total`,
      },
    },
    company_tags: ['Google', 'Amazon', 'Microsoft'],
    interview_followup: 'How do you adapt this exact recurrence to Count Submatrices With All Ones (rectangles)?',
    function_name: 'countSquares',
    params: [{ name: 'matrix', cppType: 'vector<vector<int>>&', javaType: 'int[][]' }],
    returnType: { cpp: 'int', java: 'int' },
    test_cases: [
      { id: 't1', label: '15 squares', inputDisplay: '[[0,1,1,1],[1,1,1,1],[0,1,1,1]]', args: [[[0, 1, 1, 1], [1, 1, 1, 1], [0, 1, 1, 1]]], expected: 15 },
      { id: 't2', label: '7 squares', inputDisplay: '[[1,0,1],[1,1,0],[1,1,0]]', args: [[[1, 0, 1], [1, 1, 0], [1, 1, 0]]], expected: 7, isHidden: true },
      { id: 't3', label: 'All zeros', inputDisplay: '[[0,0],[0,0]]', args: [[[0, 0], [0, 0]]], expected: 0, isHidden: true },
    ],
  },
];

export const PROBLEMS_W9_W12: ProblemRecord[] = RAW_W9_W12.map(makeProblem);

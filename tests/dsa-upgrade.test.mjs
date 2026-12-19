import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SIDEBAR_PHASES,
  estimateProblemMinutes,
  filterDsaProblems,
  getCheatSheetIdForTopic,
  getDraftStorageKey,
  getLessonStorageKey,
  groupTopicProblemsIntoStages,
  hasActiveGlobalFilter,
  isProblemDueForRevision,
} from '../dist-server/src/lib/dsa/catalog-utils.js';
import { buildVisualizerFrames } from '../dist-server/src/lib/dsa/visualizer-frames.js';
import { DSA_EDITORIALS } from '../dist-server/src/modules/dsa/data/editorials.js';
import { OPTIMAL_SOLUTIONS_BY_ID } from '../dist-server/src/modules/dsa/data/optimal-solutions.js';
import {
  PATTERN_EVOLUTION_CHAINS,
  getEvolutionChainForProblem,
} from '../dist-server/src/modules/dsa/data/evolution-chains.js';
import { getLessonsForTopic } from '../dist-server/src/modules/dsa/data/lessons.js';
import {
  ALL_PROBLEMS,
  PROBLEM_MAP,
  getProblemById,
} from '../dist-server/src/modules/dsa/data/problems.js';
import { CURRICULUM_WEEKS } from '../dist-server/src/modules/dsa/data/curriculum.js';
import { executeProblemCode } from '../dist-server/src/modules/dsa/judge0Runner.js';

test('catalog integrity: zero synthetic stub approach snippets remain in ALL_PROBLEMS', () => {
  assert.equal(ALL_PROBLEMS.length, 240);

  for (const p of ALL_PROBLEMS) {
    for (const tier of ['brute', 'better', 'optimal']) {
      const code = p.approaches[tier].code;
      for (const snippet of Object.values(code)) {
        if (!snippet) continue;
        assert.doesNotMatch(snippet, /Core brute force implementation|Core better implementation|Core optimal implementation/);
        assert.notEqual(snippet.trim(), 'pass');
      }
    }
  }
});

test('visualizer-frames: generates problem-example-driven dry runs for Hashing, XOR, and Intervals', () => {
  const twoSum = PROBLEM_MAP.get('dsa-fnd-01');
  assert.ok(twoSum);
  assert.equal(twoSum.visualizer_type, 'hashing_map');
  const hashRes = buildVisualizerFrames(twoSum.visualizer_type, twoSum.title, twoSum.examples);
  assert.equal(hashRes.sourceMode, 'example');
  assert.match(hashRes.inputSummary, /2, 7, 11, 15/);
  assert.ok(hashRes.frames.some((f) => f.auxTitle?.includes('HashMap') && f.description.includes('FOUND')));

  const singleNum = PROBLEM_MAP.get('dsa-fnd-02');
  assert.ok(singleNum);
  assert.equal(singleNum.visualizer_type, 'bit_xor');
  const xorRes = buildVisualizerFrames(singleNum.visualizer_type, singleNum.title, singleNum.examples);
  assert.equal(xorRes.sourceMode, 'example');
  assert.ok(xorRes.frames.some((f) => f.auxTitle?.includes('Bit Register')));

  const mergeIntervals = PROBLEM_MAP.get('dsa-heap-03');
  assert.ok(mergeIntervals);
  assert.equal(mergeIntervals.visualizer_type, 'intervals_sweep');
  const ivRes = buildVisualizerFrames(mergeIntervals.visualizer_type, mergeIntervals.title, mergeIntervals.examples);
  assert.equal(ivRes.sourceMode, 'example');
  assert.ok(ivRes.frames.every((f) => (f.intervals?.length ?? 0) > 0));

  // Visualizer v2 dynamic Tree / Grid / Recursion / DP input parsers
  const treeRes = buildVisualizerFrames('tree_traversal', 'Level Order', [
    { input: 'root = [3,9,20,null,null,15,7]', output: '[[3],[9,20],[15,7]]' },
  ]);
  assert.equal(treeRes.sourceMode, 'example');
  assert.ok(treeRes.frames[0].nodes?.some((n) => n.label === '20'));

  const gridRes = buildVisualizerFrames('graph_bfs_dfs', 'Number of Islands', [
    { input: 'grid = [["1","1","0"],["0","1","0"]]', output: '1' },
  ]);
  assert.equal(gridRes.sourceMode, 'example');
  assert.ok((gridRes.frames[0].gridCells?.length ?? 0) >= 2);

  const recRes = buildVisualizerFrames('recursion_tree', 'Subsets', [
    { input: 'nums = [5,8,9]', output: '[[],[5]]' },
  ]);
  assert.equal(recRes.sourceMode, 'example');
  assert.match(recRes.inputSummary, /5, 8, 9/);

  const dpArrRes = buildVisualizerFrames('dp_table', 'House Robber', [
    { input: 'nums = [2,7,9,3,1]', output: '12' },
  ]);
  assert.equal(dpArrRes.sourceMode, 'example');
  assert.ok(dpArrRes.frames.some((f) => f.actionLabel?.includes('dp[')));

  const dnfRes = buildVisualizerFrames('two_pointers_array', 'Sort Colors (Dutch National Flag)', [
    { input: 'nums = [2,0,2,1,1,0]', output: '[0,0,1,1,2,2]' },
  ]);
  assert.equal(dnfRes.sourceMode, 'example');
  assert.ok(dnfRes.frames.some((f) => f.actionLabel?.includes('nums[mid]=') && f.pointers?.some((p) => p.label === 'mid')));
  assert.ok(dnfRes.frames.some((f) => f.comparisonArc?.kind === 'swap'));

  const tpArcRes = buildVisualizerFrames('two_pointers_array', 'Two Sum II', [
    { input: 'numbers = [2,7,11,15], target = 9', output: '[1,2]' },
  ]);
  assert.ok(tpArcRes.frames.some((f) => f.comparisonArc?.kind === 'compare'));

  const selSortRes = buildVisualizerFrames('two_pointers_array', 'Selection Sort', [
    { input: 'arr = [29, 10, 14, 37, 13]', output: '[10, 13, 14, 29, 37]' },
  ]);
  assert.ok(selSortRes.frames.some((f) => f.actionLabel?.includes('Pass 1') && f.comparisonArc?.kind === 'swap'));

  const insSortRes = buildVisualizerFrames('two_pointers_array', 'Insertion Sort', [
    { input: 'arr = [12, 11, 13, 5, 6]', output: '[5, 6, 11, 12, 13]' },
  ]);
  assert.ok(insSortRes.frames.some((f) => f.actionLabel?.includes('Insert key=')));

  const mergeSortRes = buildVisualizerFrames('two_pointers_array', 'Merge Sort', [
    { input: 'arr = [38, 27, 43, 3, 9, 82]', output: '[3, 9, 27, 38, 43, 82]' },
  ]);
  assert.ok(mergeSortRes.frames.some((f) => f.actionLabel?.includes('Merge [')));

  const quickSortRes = buildVisualizerFrames('two_pointers_array', 'Quick Sort', [
    { input: 'arr = [10, 7, 8, 9, 1, 5]', output: '[1, 5, 7, 8, 9, 10]' },
  ]);
  assert.ok(quickSortRes.frames.some((f) => f.actionLabel?.includes('Pivot') && f.pointers?.some((p) => p.label === 'pivot')));

  const stockRes = buildVisualizerFrames('two_pointers_array', 'Best Time to Buy and Sell Stock', [
    { input: 'prices = [7,1,5,3,6,4]', output: '5' },
  ]);
  assert.equal(stockRes.sourceMode, 'example');
  assert.ok(stockRes.frames.some((f) => f.actionLabel?.includes('best=5') && f.variables?.bestProfit === 5));

  const kadaneRes = buildVisualizerFrames('two_pointers_array', "Maximum Subarray (Kadane's Algorithm)", [
    { input: 'nums = [-2,1,-3,4,-1,2,1]', output: '6' },
  ]);
  assert.equal(kadaneRes.sourceMode, 'example');
  assert.ok(kadaneRes.frames.some((f) => f.actionLabel?.includes('best = 6') && f.variables?.best === 6));
});

test('catalog-utils: global filters support unsolvedOnly, dueRevisionOnly, and company_tags search', () => {
  const topicThemeMap = new Map(CURRICULUM_WEEKS.map((w) => [w.week_number, w.theme]));
  const progress = {
    'dsa-fnd-01': {
      user_id: 'u1',
      problem_id: 'dsa-fnd-01',
      status: 'solved_independently',
      hints_used: 0,
      time_taken_sec: 120,
      language: 'python',
      last_attempted_at: '2026-12-10T00:00:00Z',
      next_revision_due: null,
      revision_stage: 0,
      flagged_for_mentor: false,
    },
    'dsa-heap-03': {
      user_id: 'u1',
      problem_id: 'dsa-heap-03',
      status: 'solved_with_hint',
      hints_used: 2,
      time_taken_sec: 300,
      language: 'python',
      last_attempted_at: '2026-12-10T00:00:00Z',
      next_revision_due: '2026-12-13T00:00:00Z',
      revision_stage: 1,
      flagged_for_mentor: false,
    },
  };

  assert.equal(
    hasActiveGlobalFilter({
      selectedTopic: 1,
      top100Only: false,
      unsolvedOnly: true,
      dueRevisionOnly: false,
      quotaFilter: null,
      difficultyFilter: null,
      searchQuery: '',
    }),
    true
  );

  // Unsolved filter excludes solved_independently dsa-fnd-01 and searches globally across topics
  const unsolved = filterDsaProblems({
    problems: ALL_PROBLEMS,
    progress,
    topicThemeMap,
    criteria: {
      selectedTopic: 1,
      top100Only: false,
      unsolvedOnly: true,
      dueRevisionOnly: false,
      quotaFilter: null,
      difficultyFilter: null,
      searchQuery: '',
    },
  });
  assert.ok(!unsolved.some((p) => p.problem_id === 'dsa-fnd-01'));
  assert.ok(unsolved.some((p) => p.week_number === 8));

  // Due revision filter picks up solved_with_hint with past due date
  assert.equal(isProblemDueForRevision(progress['dsa-heap-03'], new Date('2026-12-19T00:00:00Z')), true);
  assert.equal(isProblemDueForRevision(progress['dsa-heap-03'], new Date('2026-12-11T00:00:00Z')), false);

  const dueOnly = filterDsaProblems({
    problems: ALL_PROBLEMS,
    progress,
    topicThemeMap,
    criteria: {
      selectedTopic: 1,
      top100Only: false,
      unsolvedOnly: false,
      dueRevisionOnly: true,
      quotaFilter: null,
      difficultyFilter: null,
      searchQuery: '',
    },
    now: new Date('2026-12-19T00:00:00Z'),
  });
  assert.deepEqual(
    dueOnly.map((p) => p.problem_id),
    ['dsa-heap-03']
  );

  // Company tag search works globally
  const amazonMatches = filterDsaProblems({
    problems: ALL_PROBLEMS,
    progress,
    topicThemeMap,
    criteria: {
      selectedTopic: 1,
      top100Only: false,
      unsolvedOnly: false,
      dueRevisionOnly: false,
      quotaFilter: null,
      difficultyFilter: null,
      searchQuery: 'Flipkart',
    },
  });
  assert.ok(amazonMatches.some((p) => p.company_tags.includes('Flipkart')));

  // Scoped storage keys & cheat-sheet helper + zero week-based problem IDs
  assert.notEqual(getLessonStorageKey('user-a'), getLessonStorageKey('user-b'));
  assert.notEqual(getDraftStorageKey('user-a', 'dsa-fnd-01', 'python'), getDraftStorageKey('user-b', 'dsa-fnd-01', 'python'));
  assert.equal(getCheatSheetIdForTopic(1), 'foundations');
  assert.equal(getCheatSheetIdForTopic(6), 'core-patterns');
  assert.equal(getCheatSheetIdForTopic(12), 'advanced-dp-graphs');

  for (const p of ALL_PROBLEMS) {
    assert.doesNotMatch(p.problem_id, /^dsa-(?:w\d+|sw)-/);
  }
  // Legacy aliases still resolve cleanly for backward compatibility
  assert.equal(getProblemById('dsa-w1-01')?.problem_id, 'dsa-fnd-01');
  assert.equal(getProblemById('dsa-sw-01')?.problem_id, 'dsa-str-01');

  // Stage grouping, duration estimation, and phase sidebar groupings
  assert.deepEqual(
    SIDEBAR_PHASES.flatMap((p) => p.topicNumbers),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
  );
  const topic1Stages = groupTopicProblemsIntoStages(
    ALL_PROBLEMS.filter((p) => p.week_number === 1)
  );
  assert.equal(topic1Stages.length, 2);
  assert.equal(topic1Stages[0].id, 'core');
  assert.equal(topic1Stages[0].problems.length, 10);
  assert.equal(topic1Stages[1].id, 'stretch');
  assert.equal(topic1Stages[1].problems.length, 10);
  assert.equal(estimateProblemMinutes('Easy'), 10);
  assert.equal(estimateProblemMinutes('Medium'), 15);
  assert.equal(estimateProblemMinutes('Hard'), 25);
});

test('evolution-chains: every step resolves to a real problem and links families cleanly', () => {
  assert.ok(PATTERN_EVOLUTION_CHAINS.length >= 10);
  for (const chain of PATTERN_EVOLUTION_CHAINS) {
    assert.ok(chain.steps.length >= 3);
    for (const step of chain.steps) {
      assert.ok(PROBLEM_MAP.has(step.problemId), `Unknown evolution problemId: ${step.problemId}`);
    }
  }
  const twoSumChain = getEvolutionChainForProblem('dsa-fnd-01');
  assert.ok(twoSumChain);
  assert.equal(twoSumChain.steps[0].problemId, 'dsa-fnd-01');
});

test('8-section editorials: rich approachProse, algorithmSteps, complexity reasons, and FAQs resolve cleanly', () => {
  const ids = Object.keys(DSA_EDITORIALS);
  assert.ok(ids.length >= 10);
  for (const id of ids) {
    const prob = PROBLEM_MAP.get(id);
    assert.ok(prob, `Editorial references unknown problem ${id}`);
    assert.ok((prob.approaches.optimal.algorithmSteps?.length ?? 0) >= 3, `${id} missing optimal algorithmSteps`);
    assert.ok(Boolean(prob.approaches.optimal.timeReason), `${id} missing optimal timeReason`);
    assert.ok(Boolean(prob.approaches.optimal.spaceReason), `${id} missing optimal spaceReason`);
    assert.ok((prob.faqs?.length ?? 0) >= 1, `${id} missing FAQs`);
  }
});

test('authored Top 100 optimal Python solutions pass all sample and hidden tests', async () => {
  const prevNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'test';
  const ids = [
    'dsa-fnd-12',
    'dsa-fnd-13',
    'dsa-arr-11',
    'dsa-arr-12',
    'dsa-arr-13',
    'dsa-arr-15',
    'dsa-str-03',
    'dsa-str-04',
    'dsa-str-05',
    'dsa-str-07',
    'dsa-str-08',
    'dsa-str-11',
  ];

  try {
    for (const id of ids) {
      const prob = PROBLEM_MAP.get(id);
      assert.ok(prob, `Missing ${id}`);
      const py = prob.approaches.optimal.code.python;
      assert.ok(py && py.trim().length > 0, `Missing optimal Python for ${id}`);
      const res = await executeProblemCode({
        problem: prob,
        language: 'python',
        code: py,
        includeHidden: true,
      });
      assert.equal(res.status, 'Accepted', `${id} failed: ${JSON.stringify(res.results)}`);
      assert.equal(res.passed_count, res.total_count);
    }

    for (const id of Object.keys(OPTIMAL_SOLUTIONS_BY_ID)) {
      const prob = PROBLEM_MAP.get(id);
      assert.ok(prob, `Unknown problem in OPTIMAL_SOLUTIONS_BY_ID: ${id}`);
      const code = prob.approaches.optimal.code;
      assert.ok(code.python && code.javascript && code.cpp && code.java, `${id} should include Python, JS, C++, and Java optimal solutions`);

      for (const lang of ['python', 'javascript']) {
        const res = await executeProblemCode({
          problem: prob,
          language: lang,
          code: code[lang],
          includeHidden: true,
        });
        assert.equal(res.status, 'Accepted', `${id} (${lang}) failed: ${JSON.stringify(res.results)}`);
        assert.equal(res.passed_count, res.total_count);
      }
    }
  } finally {
    process.env.NODE_ENV = prevNodeEnv;
  }
});

test('lessons catalog: all 12 topics include curated primers, invariants, traps, and valid bridge problems', () => {
  for (let topic = 1; topic <= 12; topic++) {
    const lessons = getLessonsForTopic(topic);
    assert.ok(lessons.length >= 2, `Topic ${topic} should have >= 2 curated lessons`);
    for (const lesson of lessons) {
      assert.ok(lesson.invariants.length >= 1, `${lesson.id} missing invariants`);
      assert.ok(lesson.edgeCaseTraps.length >= 1, `${lesson.id} missing edgeCaseTraps`);
      for (const pid of lesson.bridgeProblemIds) {
        assert.ok(PROBLEM_MAP.has(pid), `${lesson.id} references unknown problem ${pid}`);
      }
    }
  }
});

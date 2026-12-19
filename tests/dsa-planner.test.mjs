import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { CHEAT_SHEETS } from '../dist-server/src/modules/dsa/data/cheatsheets.js';
import { CURRICULUM_WEEKS } from '../dist-server/src/modules/dsa/data/curriculum.js';
import { ALL_PROBLEMS, PROBLEM_MAP } from '../dist-server/src/modules/dsa/data/problems.js';
import { executeProblemCode } from '../dist-server/src/modules/dsa/judge0Runner.js';
import {
  getSpacedRepetitionQueue,
  patchProblemDraftLocal,
  upsertProgress,
} from '../dist-server/src/modules/dsa/store.js';

const DB_PATH = path.resolve(process.cwd(), 'data', 'db.json');
let prevDbBackup = null;
if (fs.existsSync(DB_PATH)) {
  prevDbBackup = fs.readFileSync(DB_PATH, 'utf8');
}

test.after(() => {
  if (prevDbBackup !== null) {
    fs.writeFileSync(DB_PATH, prevDbBackup, 'utf8');
  } else if (fs.existsSync(DB_PATH)) {
    fs.unlinkSync(DB_PATH);
  }
});

test('Curriculum integrity: 12 weeks, 240 problems (10 Core + 10 Stretch/week)', () => {
  assert.equal(CURRICULUM_WEEKS.length, 12);
  assert.equal(ALL_PROBLEMS.length, 240);

  for (let w = 1; w <= 12; w++) {
    const weekProbs = ALL_PROBLEMS.filter((p) => p.week_number === w);
    assert.equal(weekProbs.length, 20, `Week ${w} must have 20 problems`);
    assert.equal(
      weekProbs.filter((p) => p.is_must_do).length,
      10,
      `Week ${w} must have 10 Must-Do Core problems`
    );
    assert.equal(
      weekProbs.filter((p) => !p.is_must_do).length,
      10,
      `Week ${w} must have 10 Stretch problems`
    );
  }

  const lm100 = ALL_PROBLEMS.filter((p) => p.is_last_minute_100).length;
  assert.equal(lm100, 100, `Expected exactly 100 Last Minute 100 problems, got ${lm100}`);

  for (const p of ALL_PROBLEMS) {
    assert.equal(p.hints.length, 3, `${p.problem_id} must have 3 hints`);
    assert.ok(p.test_cases.length >= 1, `${p.problem_id} must have at least 1 test case`);
    assert.ok(
      p.starter_code.python &&
        p.starter_code.javascript &&
        p.starter_code.cpp &&
        p.starter_code.java
    );
  }
});

test('Curriculum cheat sheets cover foundations, core-patterns, and advanced-dp-graphs references', () => {
  for (const id of ['foundations', 'core-patterns', 'advanced-dp-graphs']) {
    const sheet = CHEAT_SHEETS[id];
    assert.ok(sheet, `Missing cheat sheet ${id}`);
    assert.equal(sheet.id, id);
    assert.ok(sheet.sections.length >= 2);
  }
});

test('Local sandbox execution runs real Python and JavaScript solutions against sample + hidden tests', async () => {
  const prevNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'test';

  try {
    const swProblem = PROBLEM_MAP.get('dsa-str-01');
    assert.ok(swProblem, 'Expected dsa-str-01 in PROBLEM_MAP');

    const pyCode = `
def lengthOfLongestSubstring(s):
    last = {}
    left = best = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best
`;
    const pyRes = await executeProblemCode({
      problem: swProblem,
      language: 'python',
      code: pyCode,
      includeHidden: true,
    });

    assert.equal(pyRes.status, 'Accepted');
    assert.equal(pyRes.passed_count, pyRes.total_count);
    assert.ok(pyRes.total_count >= 5);

    const twoSumProblem = PROBLEM_MAP.get('dsa-fnd-01');
    assert.ok(twoSumProblem, 'Expected dsa-fnd-01 in PROBLEM_MAP');

    const jsCode = `
function twoSum(nums, target) {
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (map.has(need)) return [map.get(need), i];
    map.set(nums[i], i);
  }
  return [];
}
`;
    const jsRes = await executeProblemCode({
      problem: twoSumProblem,
      language: 'javascript',
      code: jsCode,
      includeHidden: true,
    });

    assert.equal(jsRes.status, 'Accepted');
    assert.equal(jsRes.passed_count, jsRes.total_count);
  } finally {
    process.env.NODE_ENV = prevNodeEnv;
  }
});

test('Local store: 4-state progress, spaced repetition stage guard, and draft notes persistence', () => {
  const upd = upsertProgress({
    problem_id: 'dsa-str-03',
    status: 'solved_with_hint',
    hints_used: 2,
    language: 'python',
  });

  assert.equal(upd.status, 'solved_with_hint');
  assert.equal(upd.revision_stage, 1);
  assert.ok(upd.next_revision_due, 'Expected spaced repetition due date');
  assert.ok(getSpacedRepetitionQueue().some((item) => item.problem_id === 'dsa-str-03'));

  // Re-submitting before next_revision_due must NOT skip straight to stage 2
  const updSameDay = upsertProgress({
    problem_id: 'dsa-str-03',
    status: 'solved_with_hint',
    hints_used: 2,
    language: 'python',
  });
  assert.equal(updSameDay.revision_stage, 1);

  // Patching draft preserves status while persisting code & notes safely
  const drafted = patchProblemDraftLocal({
    problem_id: 'dsa-str-03',
    language: 'python',
    code: 'def characterReplacement(s, k): return len(s)',
    personal_notes: 'Check sliding window shrinkage invariant.',
    last_error_tag: 'Edge Case',
  });
  assert.equal(drafted.personal_notes, 'Check sliding window shrinkage invariant.');
  assert.equal(drafted.last_error_tag, 'Edge Case');
  assert.equal(drafted.saved_code?.python, 'def characterReplacement(s, k): return len(s)');
});

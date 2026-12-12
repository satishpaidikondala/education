import assert from 'node:assert/strict';
import test from 'node:test';
import { evaluateCoreCsProgress } from '../dist-server/src/lib/core-cs/progress-evaluator.js';
import {
  cloneGitState,
  evaluateGitDagGoal,
  executeGitCommand,
} from '../dist-server/src/lib/core-cs/git-dag-engine.js';
import {
  executeSqlAgainstDataset,
  verifySqlSubmission,
} from '../dist-server/src/lib/core-cs/sql-engine.js';
import { CORE_CS_LMN_SHEETS } from '../dist-server/src/modules/core-cs/data/lmnSheets.js';
import { CORE_CS_PROBLEM_MAP, CORE_CS_PROBLEMS } from '../dist-server/src/modules/core-cs/data/problems.js';
import { CORE_CS_SCHEMA_MAP, CORE_CS_SQL_SCHEMAS } from '../dist-server/src/modules/core-cs/data/schemas.js';
import { CORE_CS_WEEKS } from '../dist-server/src/modules/core-cs/data/weeks.js';

test('core-cs evaluator: mastered graduates cleanly and hint/fail cycles 3d -> 7d -> 14d', () => {
  const anchor = new Date('2026-12-12T00:00:00.000Z');

  const mastered = evaluateCoreCsProgress({ passed: true, hintsUsed: 0, now: anchor });
  assert.equal(mastered.status, 'mastered');
  assert.equal(mastered.revisionStage, 0);
  assert.equal(mastered.nextRevisionDue, null);

  const hint1 = evaluateCoreCsProgress({ passed: true, hintsUsed: 1, prevStage: 0, now: anchor });
  assert.equal(hint1.status, 'passed_with_hint');
  assert.equal(hint1.revisionStage, 1);
  assert.equal(hint1.nextRevisionDue, '2026-12-15T00:00:00.000Z');

  const fail2 = evaluateCoreCsProgress({ passed: false, hintsUsed: 0, prevStage: 1, now: anchor });
  assert.equal(fail2.status, 'needs_revision');
  assert.equal(fail2.revisionStage, 2);
  assert.equal(fail2.nextRevisionDue, '2026-12-19T00:00:00.000Z');

  const stayMastered = evaluateCoreCsProgress({
    passed: true,
    hintsUsed: 2,
    prevStatus: 'mastered',
    now: anchor,
  });
  assert.equal(stayMastered.status, 'mastered');
});

test('sql engine: verifies all seeded SQL problems against sample + edge-case datasets and CTE ties', () => {
  const sqlProblems = CORE_CS_PROBLEMS.filter((p) => p.sandbox_type === 'multi_engine_sql');
  assert.ok(sqlProblems.length >= 5);

  for (const p of sqlProblems) {
    const schema = CORE_CS_SCHEMA_MAP.get(p.schema_seed_id);
    assert.ok(schema, `Missing schema for ${p.problem_id}`);
    const res = verifySqlSubmission({
      studentSql: p.validation_payload.referenceSql,
      referenceSql: p.validation_payload.referenceSql,
      sampleDataset: schema.sample_dataset,
      edgeCaseDataset: schema.edge_case_dataset,
      dialect: 'postgresql',
    });
    assert.equal(res.passedSample, true, `Sample failed for ${p.problem_id}: ${res.studentSample.error}`);
    assert.equal(res.passedEdgeCases, true, `Edge failed for ${p.problem_id}`);
  }

  // Verify DENSE_RANK keeps salary ties (Joe & Randy both at 85000 in Engineering)
  const hrSchema = CORE_CS_SCHEMA_MAP.get('schema_hr_payroll_v1');
  const p4 = CORE_CS_PROBLEM_MAP.get('core-w4-sql-04');
  const hrOut = executeSqlAgainstDataset(p4.validation_payload.referenceSql, hrSchema.sample_dataset);
  const engNames = hrOut.rows.filter((r) => r.dept_name === 'Engineering').map((r) => r.emp_name);
  assert.deepEqual(engNames, ['Max', 'Joe', 'Randy']);

  // Verify SELECT * warning triggers
  const starWarn = executeSqlAgainstDataset('SELECT * FROM employees', hrSchema.sample_dataset);
  assert.ok(starWarn.scanWarnings.some((w) => w.includes('SELECT *')));
});

test('git dag engine: executes local linear rebase and rejected-push pull+push sync cleanly', () => {
  const g1 = CORE_CS_PROBLEM_MAP.get('core-w6-git-01');
  let st1 = cloneGitState(g1.starter_payload.gitInitial);
  for (const cmd of [
    'git checkout feature',
    'git rebase main',
    'git checkout main',
    'git merge feature',
  ]) {
    const step = executeGitCommand(st1, cmd);
    assert.equal(step.ok, true, `Command failed: ${cmd} -> ${step.output}`);
    st1 = step.state;
  }
  const eval1 = evaluateGitDagGoal(st1, g1.validation_payload.gitTarget);
  assert.equal(eval1.passed, true, eval1.feedback.join('; '));
  assert.equal(eval1.withinPar, true);

  const g2 = CORE_CS_PROBLEM_MAP.get('core-w6-git-02');
  let st2 = cloneGitState(g2.starter_payload.gitInitial);
  const badPush = executeGitCommand(st2, 'git push');
  assert.equal(badPush.ok, false);

  st2 = executeGitCommand(st2, 'git pull').state;
  const goodPush = executeGitCommand(st2, 'git push');
  assert.equal(goodPush.ok, true, goodPush.output);
  st2 = goodPush.state;
  const eval2 = evaluateGitDagGoal(st2, g2.validation_payload.gitTarget);
  assert.equal(eval2.passed, true, eval2.feedback.join('; '));
});

test('track 04 catalog integrity: 4 SQL schemas, 4 LMNs, 6 weeks, and all 6 domains covered', () => {
  assert.equal(CORE_CS_WEEKS.length, 6);
  assert.equal(CORE_CS_SQL_SCHEMAS.length, 4);
  assert.equal(CORE_CS_LMN_SHEETS.length, 4);

  const domains = new Set(CORE_CS_PROBLEMS.map((p) => p.domain));
  for (const dom of ['OOPs', 'DBMS', 'SQL', 'OS', 'CN', 'Git']) {
    assert.equal(domains.has(dom), true, `Missing domain ${dom}`);
  }
});

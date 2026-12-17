import assert from 'node:assert/strict';
import test from 'node:test';
import {
  cloneGitState,
  evaluateGitDagGoal,
  executeGitCommand,
} from '../dist-server/src/lib/core-cs/git-dag-engine.js';
import { evaluateCoreCsProgress } from '../dist-server/src/lib/core-cs/progress-evaluator.js';
import { computeCoreCsRadarAndSummary } from '../dist-server/src/lib/core-cs/radar.js';
import {
  executeSqlAgainstDataset,
  verifySqlSubmission,
} from '../dist-server/src/lib/core-cs/sql-engine.js';
import { CORE_CS_LMN_SHEETS } from '../dist-server/src/modules/core-cs/data/lmnSheets.js';
import {
  CORE_CS_DOMAINS,
  CORE_CS_PILLARS,
  CORE_CS_PROGRESSION_LEVELS,
} from '../dist-server/src/modules/core-cs/data/pillars.js';
import {
  CORE_CS_PROBLEM_MAP,
  CORE_CS_PROBLEMS,
} from '../dist-server/src/modules/core-cs/data/problems.js';
import {
  CORE_CS_SCHEMA_MAP,
  CORE_CS_SQL_SCHEMAS,
} from '../dist-server/src/modules/core-cs/data/schemas.js';
import { CORE_CS_WEEKS } from '../dist-server/src/modules/core-cs/data/weeks.js';

test('core-cs evaluator: mastered graduates cleanly and hint/fail cycles 3d -> 7d -> 14d', () => {
  const anchor = new Date('2026-12-12T00:00:00.000Z');

  const mastered = evaluateCoreCsProgress({
    passed: true,
    hintsUsed: 0,
    now: anchor,
  });
  assert.equal(mastered.status, 'mastered');
  assert.equal(mastered.revisionStage, 0);
  assert.equal(mastered.nextRevisionDue, null);

  const hint1 = evaluateCoreCsProgress({
    passed: true,
    hintsUsed: 1,
    prevStage: 0,
    now: anchor,
  });
  assert.equal(hint1.status, 'passed_with_hint');
  assert.equal(hint1.revisionStage, 1);
  assert.equal(hint1.nextRevisionDue, '2026-12-15T00:00:00.000Z');

  const fail2 = evaluateCoreCsProgress({
    passed: false,
    hintsUsed: 0,
    prevStage: 1,
    now: anchor,
  });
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
  const sqlProblems = CORE_CS_PROBLEMS.filter(
    (p) => p.sandbox_type === 'multi_engine_sql'
  );
  assert.ok(sqlProblems.length >= 6);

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
    assert.equal(
      res.passedSample,
      true,
      `Sample failed for ${p.problem_id}: ${res.studentSample.error}`
    );
    assert.equal(
      res.passedEdgeCases,
      true,
      `Edge failed for ${p.problem_id}: ${res.edgeCaseDiffSummary}`
    );
  }

  // Verify DENSE_RANK keeps salary ties (Joe & Randy both at 85000 in Engineering)
  const hrSchema = CORE_CS_SCHEMA_MAP.get('schema_hr_payroll_v1');
  const p4 = CORE_CS_PROBLEM_MAP.get('core-w4-sql-04');
  const hrOut = executeSqlAgainstDataset(
    p4.validation_payload.referenceSql,
    hrSchema.sample_dataset
  );
  const engNames = hrOut.rows
    .filter((r) => r.dept_name === 'Engineering')
    .map((r) => r.emp_name);
  assert.deepEqual(engNames, ['Max', 'Joe', 'Randy']);

  // Verify SELECT * warning triggers & SQL comments strip cleanly
  const starWarn = executeSqlAgainstDataset(
    '-- Header comment\nSELECT * FROM employees /* trailing comment */',
    hrSchema.sample_dataset
  );
  assert.equal(starWarn.error, undefined);
  assert.ok(starWarn.rows.length > 0);
  assert.ok(starWarn.scanWarnings.some((w) => w.includes('SELECT *')));
});

test('git dag engine: executes foundation, cherry-pick, linear rebase, and remote push sync cleanly', () => {
  // 1. Foundation branching & fast-forward merge
  const gFnd = CORE_CS_PROBLEM_MAP.get('core-git-fnd-02');
  let stFnd = cloneGitState(gFnd.starter_payload.gitInitial);
  for (const cmd of [
    'git checkout -b feature',
    'git commit -m "feat"',
    'git checkout main',
    'git merge feature',
  ]) {
    const step = executeGitCommand(stFnd, cmd);
    assert.equal(step.ok, true, `Command failed: ${cmd} -> ${step.output}`);
    stFnd = step.state;
  }
  const evalFnd = evaluateGitDagGoal(stFnd, gFnd.validation_payload.gitTarget);
  assert.equal(evalFnd.passed, true, evalFnd.feedback.join('; '));
  assert.equal(evalFnd.withinPar, true);

  // 2. Core surgical cherry-pick
  const gPick = CORE_CS_PROBLEM_MAP.get('core-git-core-02');
  let stPick = cloneGitState(gPick.starter_payload.gitInitial);
  const pickStep = executeGitCommand(stPick, 'git cherry-pick c3');
  assert.equal(pickStep.ok, true, pickStep.output);
  stPick = pickStep.state;
  const evalPick = evaluateGitDagGoal(stPick, gPick.validation_payload.gitTarget);
  assert.equal(evalPick.passed, true, evalPick.feedback.join('; '));
  assert.equal(evalPick.withinPar, true);

  // 3. Linear rebase onto main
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

  // 4. Rejected push + pull + push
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

  // 5. 3-way merge + safe revert + read-only status/log commands do not consume par
  const gRev = CORE_CS_PROBLEM_MAP.get('core-git-core-04');
  let stRev = cloneGitState(gRev.starter_payload.gitInitial);
  const statusStep = executeGitCommand(stRev, 'git status');
  assert.equal(statusStep.ok, true);
  assert.equal(statusStep.state.commandCount, 0);
  const logStep = executeGitCommand(statusStep.state, 'git log');
  assert.equal(logStep.ok, true);
  assert.equal(logStep.state.commandCount, 0);
  stRev = logStep.state;
  for (const cmd of ['git merge hotfix', 'git revert c2']) {
    const step = executeGitCommand(stRev, cmd);
    assert.equal(step.ok, true, `Command failed: ${cmd} -> ${step.output}`);
    stRev = step.state;
  }
  const evalRev = evaluateGitDagGoal(stRev, gRev.validation_payload.gitTarget);
  assert.equal(evalRev.passed, true, evalRev.feedback.join('; '));
  assert.equal(evalRev.withinPar, true);
});

test('track 04 6-pillar catalog integrity: 6 pillars, progression tiers, rich concepts, and radar normalization', () => {
  assert.equal(CORE_CS_PILLARS.length, 6);
  assert.equal(CORE_CS_WEEKS.length, 6);
  assert.equal(CORE_CS_SQL_SCHEMAS.length, 4);
  assert.equal(CORE_CS_LMN_SHEETS.length, 6);

  const ids = new Set();
  for (const p of CORE_CS_PROBLEMS) {
    assert.equal(
      ids.has(p.problem_id),
      false,
      `Duplicate problem_id ${p.problem_id}`
    );
    ids.add(p.problem_id);
    assert.ok(
      p.concept_explanation_md && p.concept_explanation_md.trim().length > 20,
      `Missing concept_explanation_md on ${p.problem_id}`
    );
    assert.ok(
      p.worked_example_md && p.worked_example_md.trim().length > 15,
      `Missing worked_example_md on ${p.problem_id}`
    );
    assert.ok(
      p.real_world_analogy && p.real_world_analogy.trim().length > 15,
      `Missing real_world_analogy on ${p.problem_id}`
    );
    assert.ok(
      p.concept_diagram && p.concept_diagram.trim().length > 10,
      `Missing concept_diagram on ${p.problem_id}`
    );
    assert.ok(
      Array.isArray(p.key_terms) && p.key_terms.length >= 1,
      `Missing key_terms on ${p.problem_id}`
    );

    if (p.sandbox_type === 'scenario_drill') {
      assert.ok(
        Array.isArray(p.starter_payload.options) &&
          p.starter_payload.options.length >= 4,
        `Missing scenario options on ${p.problem_id}`
      );
      assert.ok(
        typeof p.validation_payload.scenarioCorrectIndex === 'number' &&
          p.validation_payload.scenarioCorrectIndex >= 0 &&
          p.validation_payload.scenarioCorrectIndex < p.starter_payload.options.length,
        `Invalid scenarioCorrectIndex on ${p.problem_id}`
      );
      assert.equal(
        p.validation_payload.scenarioExplanations?.length,
        p.starter_payload.options.length,
        `Mismatched scenarioExplanations on ${p.problem_id}`
      );
    }

    if (p.sandbox_type === 'judge0_oops') {
      for (const lang of ['python', 'java', 'cpp']) {
        assert.ok(
          p.starter_payload.code?.[lang]?.trim().length > 20,
          `Missing ${lang} starter code on ${p.problem_id}`
        );
        assert.ok(
          p.validation_payload.oopsLanguageHarness?.[lang]?.trim().length > 20,
          `Missing ${lang} test harness on ${p.problem_id}`
        );
      }
    }

    if (p.sandbox_type === 'git_dag_cli') {
      assert.ok(
        Array.isArray(p.starter_payload.gitQuickCommands) &&
          p.starter_payload.gitQuickCommands.length >= 3,
        `Missing gitQuickCommands on ${p.problem_id}`
      );
      for (const cmd of p.starter_payload.gitQuickCommands) {
        const res = executeGitCommand(cloneGitState(p.starter_payload.gitInitial), cmd);
        assert.equal(
          res.output.startsWith('Unsupported command'),
          false,
          `Unsupported quick command "${cmd}" on ${p.problem_id}`
        );
      }
    }
  }

  for (const domain of CORE_CS_DOMAINS) {
    const pillarProblems = CORE_CS_PROBLEMS.filter((p) => p.domain === domain);
    assert.ok(
      pillarProblems.length >= 8,
      `Expected >= 8 modules for pillar ${domain}, got ${pillarProblems.length}`
    );
    for (const level of CORE_CS_PROGRESSION_LEVELS) {
      assert.ok(
        pillarProblems.some((p) => p.progression_level === level),
        `Pillar ${domain} is missing progression level ${level}`
      );
    }
  }

  const { radar, summary } = computeCoreCsRadarAndSummary(CORE_CS_PROBLEMS, {
    'core-w3-sql-01': {
      problem_id: 'core-w3-sql-01',
      status: 'mastered',
      dialect_or_lang_used: 'postgresql',
      hints_used: 0,
      attempts_count: 1,
      revision_stage: 0,
      submitted_code_or_query: 'SELECT ...',
      last_execution_meta: {},
      passed_edge_cases: true,
      personal_notes: '',
      last_attempted_at: '2026-12-12T00:00:00.000Z',
      next_revision_due: null,
    },
    'stale-deleted-problem-id': {
      problem_id: 'stale-deleted-problem-id',
      status: 'mastered',
      dialect_or_lang_used: null,
      hints_used: 0,
      attempts_count: 1,
      revision_stage: 0,
      submitted_code_or_query: '',
      last_execution_meta: {},
      passed_edge_cases: true,
      personal_notes: '',
      last_attempted_at: '2026-12-12T00:00:00.000Z',
      next_revision_due: null,
    },
  });
  assert.equal(radar.length, 6);
  const dbmsPoint = radar.find((r) => r.domain === 'DBMS');
  assert.ok(dbmsPoint && dbmsPoint.mastered === 1);
  assert.equal(summary.masteredCount, 1);
});

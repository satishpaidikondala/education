import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeSpacedRepetitionTransition,
  sanitizeSubmitExecutionResult,
} from '../dist-server/src/lib/dsa/spaced-repetition.js';

test('spaced-repetition: 0 hints graduates immediately to solved_independently', () => {
  const res = computeSpacedRepetitionTransition({
    prevStatus: 'unsolved',
    prevStage: 0,
    hintsUsed: 0,
  });
  assert.equal(res.status, 'solved_independently');
  assert.equal(res.revisionStage, 0);
  assert.equal(res.nextRevisionDue, null);
});

test('spaced-repetition: hint-assisted passes schedule 3d -> 7d -> 21d intervals', () => {
  const anchor = new Date('2026-12-11T00:00:00.000Z');

  const s1 = computeSpacedRepetitionTransition({
    prevStatus: 'unsolved',
    prevStage: 0,
    hintsUsed: 1,
    now: anchor,
  });
  assert.equal(s1.status, 'solved_with_hint');
  assert.equal(s1.revisionStage, 1);
  assert.equal(s1.nextRevisionDue, '2026-12-14T00:00:00.000Z');

  const s2 = computeSpacedRepetitionTransition({
    prevStatus: 'solved_with_hint',
    prevStage: 1,
    hintsUsed: 2,
    now: anchor,
  });
  assert.equal(s2.revisionStage, 2);
  assert.equal(s2.nextRevisionDue, '2026-12-18T00:00:00.000Z');

  const s3 = computeSpacedRepetitionTransition({
    prevStatus: 'solved_with_hint',
    prevStage: 2,
    hintsUsed: 1,
    now: anchor,
  });
  assert.equal(s3.revisionStage, 3);
  assert.equal(s3.nextRevisionDue, '2027-01-01T00:00:00.000Z');
});

test('spaced-repetition: permanent solved_independently status never downgrades on re-practice', () => {
  const res = computeSpacedRepetitionTransition({
    prevStatus: 'solved_independently',
    prevStage: 0,
    hintsUsed: 2,
  });
  assert.equal(res.status, 'solved_independently');
  assert.equal(res.revisionStage, 0);
  assert.equal(res.nextRevisionDue, null);
});

test('submit sanitization: strips raw hidden test inputs and expected outputs', () => {
  const sanitized = sanitizeSubmitExecutionResult({
    engine: 'local-sandbox',
    status: 'Wrong Answer',
    passed_count: 1,
    total_count: 2,
    runtime_ms: 12,
    memory_kb: 14000,
    results: [
      {
        test_id: 't1',
        label: 'Sample 1',
        is_hidden: false,
        passed: true,
        input_display: '[2,7], 9',
        expected_display: '[0,1]',
        actual_display: '[0,1]',
        stdout: 'debug',
        runtime_ms: 5,
      },
      {
        test_id: 't2',
        label: 'Hidden Edge',
        is_hidden: true,
        passed: false,
        input_display: 'SECRET_INPUT',
        expected_display: 'SECRET_EXPECTED',
        actual_display: '[1,1]',
        stdout: 'secret log',
        runtime_ms: 7,
      },
    ],
  });

  assert.equal(sanitized.first_failed_case_index, 1);
  assert.equal(sanitized.results[0].input_display, '[2,7], 9');
  assert.equal(sanitized.results[1].input_display, 'Hidden Test Case');
  assert.equal(sanitized.results[1].expected_display, 'Hidden');
  assert.equal(sanitized.results[1].actual_display, 'Did not match hidden output');
  assert.equal(sanitized.results[1].stdout, undefined);
});

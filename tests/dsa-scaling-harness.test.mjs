import assert from 'node:assert/strict';
import test from 'node:test';
import {
  makeDeterministicIntArray,
  makeHiddenCase,
  makeSampleCase,
  summarizeTestSuiteCoverage,
} from '../dist-server/src/lib/dsa/test-case-generator.js';
import {
  compareExecutionOutputs,
  getJudge0Headers,
  wrapBatchHarness,
} from '../dist-server/src/lib/judge0/harness.js';
import { PROBLEM_MAP } from '../dist-server/src/modules/dsa/data/problems.js';

test('comparator: exact vs unordered_array output matching', () => {
  assert.equal(compareExecutionOutputs([0, 1], [0, 1], 'exact'), true);
  assert.equal(compareExecutionOutputs([1, 0], [0, 1], 'exact'), false);
  assert.equal(compareExecutionOutputs([1, 0], [0, 1], 'unordered_array'), true);

  assert.equal(
    compareExecutionOutputs(
      [['bat'], ['nat', 'tan'], ['ate', 'eat', 'tea']],
      [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']],
      'unordered_array'
    ),
    true
  );
  assert.equal(compareExecutionOutputs(2.500001, 2.5, 'float_tolerance'), true);
});

test('batch harness generator: emits runnable C++, Java, Python, and JS drivers', () => {
  const twoSum = PROBLEM_MAP.get('dsa-fnd-01');
  assert.ok(twoSum, 'dsa-fnd-01 should exist');
  assert.ok(twoSum.signature_meta && twoSum.signature_meta.params.length === 2);
  assert.ok((twoSum.sheet_sources ?? []).includes('striver-a2z'));
  assert.ok((twoSum.sheet_sources ?? []).includes('risingbrain-100'));

  const cppSource = wrapBatchHarness(
    twoSum,
    'cpp',
    twoSum.approaches.optimal.code.cpp,
    twoSum.test_cases
  );
  assert.match(cppSource, /int main\(\)/);
  assert.match(cppSource, /__DSA_OUT__/);
  assert.match(cppSource, /_sol\.twoSum\(/);

  const javaSource = wrapBatchHarness(
    twoSum,
    'java',
    `public ${twoSum.starter_code.java}`,
    twoSum.test_cases
  );
  assert.match(javaSource, /public class Main/);
  assert.doesNotMatch(javaSource, /public\s+class\s+Solution/);
  assert.match(javaSource, /__DSA_OUT__/);
  assert.match(javaSource, /_sol\.twoSum\(/);

  const pySource = wrapBatchHarness(
    twoSum,
    'python',
    twoSum.approaches.optimal.code.python,
    twoSum.test_cases
  );
  assert.match(pySource, /__DSA_OUT__/);
});

test('4-layer test case generator: deterministic stress arrays and sample/hidden split', () => {
  const arrA = makeDeterministicIntArray(200, -1000, 1000, 99);
  const arrB = makeDeterministicIntArray(200, -1000, 1000, 99);
  assert.equal(arrA.length, 200);
  assert.deepEqual(arrA, arrB);

  const suite = [
    makeSampleCase('s1', 'Sample 1', 'nums=[2,7]', [[2, 7], 9], [0, 1]),
    makeHiddenCase('h1', 'Stress', 'n=200', [arrA, 0], [0, 1]),
  ];
  const coverage = summarizeTestSuiteCoverage(suite);
  assert.equal(coverage.sampleCount, 1);
  assert.equal(coverage.hiddenCount, 1);
  assert.equal(coverage.isValidMinimum, true);
});

test('judge0 auth headers: supports self-hosted X-Auth-Token and RapidAPI key', () => {
  const selfHosted = getJudge0Headers({ JUDGE0_AUTH_TOKEN: 'vps-secret-123' });
  assert.equal(selfHosted['X-Auth-Token'], 'vps-secret-123');
  assert.equal(selfHosted['X-RapidAPI-Key'], undefined);

  const rapid = getJudge0Headers({ JUDGE0_API_KEY: 'rapid-key-abc' });
  assert.equal(rapid['X-RapidAPI-Key'], 'rapid-key-abc');
  assert.equal(rapid['X-Auth-Token'], undefined);
});

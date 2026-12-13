import type { TestCase } from '../../shared/types';

export function makeSampleCase(
  id: string,
  label: string,
  inputDisplay: string,
  args: unknown[],
  expected: unknown
): TestCase {
  return { id, label, inputDisplay, args, expected, isHidden: false };
}

export function makeHiddenCase(
  id: string,
  label: string,
  inputDisplay: string,
  args: unknown[],
  expected: unknown
): TestCase {
  return { id, label, inputDisplay, args, expected, isHidden: true };
}

/**
 * Generates deterministic integer arrays for large stress test cases
 * (catches O(N^2) brute-force solutions with TLE without bloating source files).
 */
export function makeDeterministicIntArray(
  length: number,
  minVal: number,
  maxVal: number,
  seed = 42
): number[] {
  const span = Math.max(1, maxVal - minVal + 1);
  let state = seed >>> 0;
  const out = new Array<number>(length);
  for (let i = 0; i < length; i++) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    out[i] = minVal + (state % span);
  }
  return out;
}

export function summarizeTestSuiteCoverage(testCases: TestCase[]): {
  sampleCount: number;
  hiddenCount: number;
  isValidMinimum: boolean;
} {
  const sampleCount = testCases.filter((tc) => !tc.isHidden).length;
  const hiddenCount = testCases.filter((tc) => Boolean(tc.isHidden)).length;
  return {
    sampleCount,
    hiddenCount,
    isValidMinimum: sampleCount >= 1 && hiddenCount >= 1,
  };
}

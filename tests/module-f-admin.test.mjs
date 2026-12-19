import assert from 'node:assert/strict';
import test from 'node:test';
import {
  assertAdminSelfMutationAllowed,
  dsaProblemBulkSchema,
} from '../dist-server/src/lib/validations/admin-cms.js';

test('admin self-guard: blocks self-suspension and self-demotion', () => {
  const selfSuspend = assertAdminSelfMutationAllowed({
    actorId: 'admin-1',
    targetUserId: 'admin-1',
    is_active: false,
  });
  assert.equal(selfSuspend.ok, false);

  const selfDemote = assertAdminSelfMutationAllowed({
    actorId: 'admin-1',
    targetUserId: 'admin-1',
    role: 'student',
  });
  assert.equal(selfDemote.ok, false);

  const otherUser = assertAdminSelfMutationAllowed({
    actorId: 'admin-1',
    targetUserId: 'student-42',
    is_active: false,
    role: 'admin',
  });
  assert.equal(otherUser.ok, true);
});

test('admin bulk CMS validation: enforces driver_harness and at least 1 sample test case', () => {
  const validPayload = {
    problems: [
      {
        id: 'dsa-fnd-99',
        week_number: 1,
        topic_title: 'Complexity & Foundations',
        title: 'Pair Sum Demo',
        difficulty: 'Easy',
        is_core_120: true,
        is_top_100: false,
        pattern_tag: 'Hashing',
        pattern_trigger: 'Find pair summing to K',
        statement_md: 'Given an array and target, return indices.',
        hints: ['Use a map', 'Store complement', 'Return pair'],
        starter_code: {
          cpp: 'class Solution {};',
          java: 'class Solution {}',
          python: 'def twoSum(): pass',
        },
        driver_harness: {
          cpp: 'twoSum',
          java: 'twoSum',
          python: 'twoSum',
        },
        test_cases: [
          {
            id: 't1',
            label: 'Sample 1',
            inputDisplay: '[2,7], 9',
            args: [[2, 7], 9],
            expected: [0, 1],
            isHidden: false,
          },
        ],
      },
    ],
  };

  assert.equal(dsaProblemBulkSchema.safeParse(validPayload).success, true);

  const hiddenOnlyPayload = {
    problems: [
      {
        ...validPayload.problems[0],
        test_cases: [{ ...validPayload.problems[0].test_cases[0], isHidden: true }],
      },
    ],
  };
  const hiddenCheck = dsaProblemBulkSchema.safeParse(hiddenOnlyPayload);
  assert.equal(hiddenCheck.success, false);
});

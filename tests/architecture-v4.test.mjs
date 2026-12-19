import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  buildCrossTrackDueQueue,
  buildMultiTrackCards,
} from '../dist-server/src/lib/queries/cross-track-summary.js';
import { APTITUDE_QUESTIONS } from '../dist-server/src/modules/aptitude/data/questions.js';
import { CORE_CS_PROBLEMS } from '../dist-server/src/modules/core-cs/data/problems.js';
import { ALL_PROBLEMS } from '../dist-server/src/modules/dsa/data/problems.js';

test('buildCrossTrackDueQueue aggregates and orders due revisions oldest-first across Tracks 01-04', () => {
  const nowMs = Date.parse('2026-12-18T12:00:00.000Z');
  const dsaProb = ALL_PROBLEMS[0];
  const aptQuestion = APTITUDE_QUESTIONS[0];
  const coreCsProb = CORE_CS_PROBLEMS[0];

  const queue = buildCrossTrackDueQueue({
    nowMs,
    dsaProblems: ALL_PROBLEMS,
    dsaProgress: {
      [dsaProb.problem_id]: {
        user_id: 'u1',
        problem_id: dsaProb.problem_id,
        status: 'solved_with_hint',
        hints_used: 1,
        time_taken_sec: 120,
        language: 'python',
        last_attempted_at: '2026-12-14T10:00:00.000Z',
        next_revision_due: '2026-12-17T10:00:00.000Z',
        revision_stage: 1,
        flagged_for_mentor: false,
      },
      'dsa-future': {
        user_id: 'u1',
        problem_id: ALL_PROBLEMS[1].problem_id,
        status: 'solved_with_hint',
        hints_used: 1,
        time_taken_sec: 120,
        language: 'python',
        last_attempted_at: '2026-12-18T10:00:00.000Z',
        next_revision_due: '2026-12-21T10:00:00.000Z',
        revision_stage: 1,
        flagged_for_mentor: false,
      },
    },
    aptitudeQuestions: APTITUDE_QUESTIONS,
    aptitudeProgress: {
      [aptQuestion.id]: {
        question_id: aptQuestion.id,
        attempts_count: 1,
        correct_count: 1,
        best_time_sec: 85,
        latest_quadrant: 'slow_accurate',
        marked_for_pass2: false,
        revision_stage: 1,
        next_revision_due: '2026-12-16T08:00:00.000Z',
      },
    },
    commSrQueue: {
      past_perfect_tense: {
        rule_tag: 'past_perfect_tense',
        consecutive_correct: 1,
        revision_stage: 1,
        next_revision_due: '2026-12-15T08:00:00.000Z',
        last_practiced_at: '2026-12-12T08:00:00.000Z',
      },
    },
    coreCsProblems: CORE_CS_PROBLEMS,
    coreCsProgress: {
      [coreCsProb.problem_id]: {
        problem_id: coreCsProb.problem_id,
        status: 'passed_with_hint',
        hints_used: 1,
        attempts_count: 1,
        revision_stage: 1,
        next_revision_due: '2026-12-18T08:00:00.000Z',
      },
    },
  });

  assert.equal(queue.length, 4);
  assert.deepEqual(
    queue.map((i) => i.track_id),
    ['03', '02', '01', '04']
  );
  assert.match(queue[2].href, /^\/tracks\/dsa\?problemId=/);
  assert.match(queue[1].href, /^\/tracks\/aptitude\?questionId=/);
  assert.equal(queue[0].href, '/tracks/communication');
  assert.match(queue[3].href, /^\/tracks\/core-cs\?problemId=/);
});

test('buildMultiTrackCards produces all 5 tracks cleanly with graceful fallbacks', () => {
  const cards = buildMultiTrackCards({
    dsa: {
      solvedIndependent: 60,
      totalProblems: 240,
      dueCount: 2,
      weakestPattern: 'Sliding Window',
    },
    aptitude: null,
    comm: null,
    coreCs: null,
    roleTrack: null,
  });

  assert.equal(cards.length, 5);
  assert.deepEqual(
    cards.map((c) => c.track_id),
    ['01', '02', '03', '04', '05']
  );
  assert.equal(cards[0].progress_pct, 25);
  assert.equal(cards[0].due_count, 2);
  assert.equal(cards[4].href, '/tracks/fullstack-ai');
});

test('repository structure adheres to PROJECT_RESTRUCTURE_PM_PLAN.md layout invariants', () => {
  const root = process.cwd();
  for (const legacyPath of [
    'db',
    'src/components/studio',
    'src/lib/hooks',
    'src/lib/validations/auth-onboarding.ts',
    'drizzle.config.ts',
    'docs/ARCHITECTURE_BLUEPRINT.md',
    'docs/PROJECT_AUDIT_AND_UPGRADE_ROADMAP.md',
    'data/db.json.tmp',
  ]) {
    assert.equal(
      fs.existsSync(path.join(root, legacyPath)),
      false,
      `Legacy path must remain removed: ${legacyPath}`
    );
  }

  for (const canonicalPath of [
    'src/hooks/useAudioRecorder.ts',
    'src/hooks/useStudioKeyboard.ts',
    'src/lib/validations/auth.ts',
    'src/components/shared/UnifiedStudioShell.tsx',
    'src/components/tracks/core-cs/CoreCsStudioModal.tsx',
    'src/components/tracks/core-cs/studio-tabs/Tab3SqlArena.tsx',
    'src/components/tracks/role-tracks/RoleStudioModal.tsx',
    'src/components/tracks/role-tracks/studio-tabs/Tab3MilestoneAndRepoAuditor.tsx',
  ]) {
    assert.equal(
      fs.existsSync(path.join(root, canonicalPath)),
      true,
      `Expected canonical path missing: ${canonicalPath}`
    );
  }
});

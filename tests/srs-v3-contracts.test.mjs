import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { writeJsonAtomicSync } from '../dist-server/src/lib/fs/atomic-json.js';
import {
  sanitizeAnalyticsPayload,
  trackSafeEvent,
} from '../dist-server/src/lib/analytics/events.js';
import {
  computeSpacedRepetitionTransition,
  sanitizeSubmitExecutionResult,
} from '../dist-server/src/lib/dsa/spaced-repetition.js';
import { ALL_PROBLEMS } from '../dist-server/src/modules/dsa/data/problems.js';
import { executeProblemCode } from '../dist-server/src/modules/dsa/judge0Runner.js';
import robotsExport from '../dist-server/src/app/robots.js';
import sitemapExport from '../dist-server/src/app/sitemap.js';

const robots = typeof robotsExport === 'function' ? robotsExport : robotsExport.default;
const sitemap = typeof sitemapExport === 'function' ? sitemapExport : sitemapExport.default;

test('writeJsonAtomicSync writes valid JSON cleanly without orphan temp files', () => {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'codeverse-atomic-'));
  const targetPath = path.join(tempRoot, 'nested', 'store.json');

  try {
    writeJsonAtomicSync(targetPath, { version: 1, items: ['a'] });
    writeJsonAtomicSync(targetPath, { version: 2, items: ['a', 'b'] });

    const parsed = JSON.parse(fs.readFileSync(targetPath, 'utf8'));
    assert.deepEqual(parsed, { version: 2, items: ['a', 'b'] });

    const files = fs.readdirSync(path.dirname(targetPath));
    assert.deepEqual(files, ['store.json']);
  } finally {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }
});

test('executeProblemCode refuses unisolated host execution in production without Judge0 URL', async () => {
  const prevNodeEnv = process.env.NODE_ENV;
  const prevJudge0 = process.env.JUDGE0_API_URL;

  try {
    process.env.NODE_ENV = 'production';
    delete process.env.JUDGE0_API_URL;

    const sampleProblem = ALL_PROBLEMS[0];
    const result = await executeProblemCode({
      problem: sampleProblem,
      language: 'python',
      code: sampleProblem.starter_code.python,
      includeHidden: false,
    });

    assert.equal(result.status, 'Compilation Error');
    assert.equal(result.passed_count, 0);
    assert.match(result.compile_output ?? '', /Judge0 CE sandbox/i);
  } finally {
    process.env.NODE_ENV = prevNodeEnv;
    if (prevJudge0 === undefined) {
      delete process.env.JUDGE0_API_URL;
    } else {
      process.env.JUDGE0_API_URL = prevJudge0;
    }
  }
});

test('sanitizeSubmitExecutionResult redacts hidden cases and records first_failed_case_index', () => {
  const sanitized = sanitizeSubmitExecutionResult({
    engine: 'local-sandbox',
    status: 'Wrong Answer',
    passed_count: 1,
    total_count: 2,
    runtime_ms: 12,
    memory_kb: 1024,
    results: [
      {
        test_id: 't1',
        label: 'Sample 1',
        is_hidden: false,
        passed: true,
        input_display: '[2,7,11,15], 9',
        expected_display: '[0,1]',
        actual_display: '[0,1]',
        runtime_ms: 5,
      },
      {
        test_id: 't2',
        label: 'Hidden 1',
        is_hidden: true,
        passed: false,
        input_display: 'secret-input',
        expected_display: 'secret-expected',
        actual_display: 'secret-actual',
        stdout: 'secret-stdout',
        runtime_ms: 7,
      },
    ],
  });

  assert.equal(sanitized.first_failed_case_index, 1);
  assert.equal(sanitized.results[1].input_display, 'Hidden Test Case');
  assert.equal(sanitized.results[1].expected_display, 'Hidden');
  assert.equal(sanitized.results[1].actual_display, 'Did not match hidden output');
  assert.equal(sanitized.results[1].stdout, undefined);
});

test('computeSpacedRepetitionTransition enforces 3d -> 7d -> 21d cadence for hint-assisted passes', () => {
  const now = new Date('2026-01-01T00:00:00.000Z');
  const stage1 = computeSpacedRepetitionTransition({ hintsUsed: 1, prevStage: 0, now });
  assert.equal(stage1.status, 'solved_with_hint');
  assert.equal(stage1.revisionStage, 1);
  assert.equal(stage1.nextRevisionDue, '2026-01-04T00:00:00.000Z');

  const stage2 = computeSpacedRepetitionTransition({ hintsUsed: 1, prevStage: 1, now });
  assert.equal(stage2.revisionStage, 2);
  assert.equal(stage2.nextRevisionDue, '2026-01-08T00:00:00.000Z');

  const solo = computeSpacedRepetitionTransition({ hintsUsed: 0, prevStage: 2, now });
  assert.equal(solo.status, 'solved_independently');
  assert.equal(solo.revisionStage, 0);
  assert.equal(solo.nextRevisionDue, null);
});

test('DSA catalog maintains 240 total problems (120 Core + 120 Stretch, 100 Top 100) across 12 weeks', () => {
  const coreCount = ALL_PROBLEMS.filter((p) => p.is_must_do).length;
  const stretchCount = ALL_PROBLEMS.filter((p) => !p.is_must_do).length;
  const top100Count = ALL_PROBLEMS.filter((p) => p.is_last_minute_100).length;
  const weeks = new Set(ALL_PROBLEMS.map((p) => p.week_number));

  assert.equal(ALL_PROBLEMS.length, 240);
  assert.equal(coreCount, 120);
  assert.equal(stretchCount, 120);
  assert.equal(top100Count, 100);
  assert.equal(weeks.size, 12);
});

test('SEO metadata routes allow public landing/auth routes and disallow private workspaces', () => {
  const robotsConfig = robots();
  const primaryRule = Array.isArray(robotsConfig.rules)
    ? robotsConfig.rules[0]
    : robotsConfig.rules;

  assert.deepEqual(primaryRule.allow, ['/', '/login', '/signup']);
  assert.ok(Array.isArray(primaryRule.disallow));
  for (const blocked of ['/admin/', '/api/', '/dashboard', '/tracks/', '/projects/', '/career/', '/profile', '/auth/']) {
    assert.ok(primaryRule.disallow.includes(blocked), `Missing disallow rule for ${blocked}`);
  }

  const urls = sitemap().map((entry) => new URL(entry.url).pathname);
  assert.deepEqual(urls, ['/', '/login', '/signup']);
});

test('privacy analytics strips PII, source code, SQL queries, and repo URLs (SEO-03 / ANA-01)', () => {
  const sanitized = sanitizeAnalyticsPayload('submission_evaluated', {
    track_id: '01',
    mode: 'submit',
    language_or_dialect: 'python',
    verdict: 'Accepted',
    hints_used: 0,
    email: 'student@example.com',
    full_name: 'Alice Student',
    code: 'def twoSum(): pass',
    sql: 'SELECT * FROM users;',
    github_url: 'https://github.com/user/repo',
    transcript: 'raw spoken answer',
  });

  assert.deepEqual(sanitized, {
    track_id: '01',
    mode: 'submit',
    language_or_dialect: 'python',
    verdict: 'Accepted',
    hints_used: 0,
  });

  const wrapped = trackSafeEvent('milestone_job_unlocked', {
    mastery_pct: 75,
    unlocked: true,
  });
  assert.equal(wrapped.event, 'milestone_job_unlocked');
  assert.equal(wrapped.properties.unlocked, true);
});

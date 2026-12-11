import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeSubmissionStatusAfterAudit,
  computeSubmissionStatusAfterChecklist,
  evaluateRepoTreeHygiene,
  isSafePublicUrl,
  parseGitHubUrl,
} from '../dist-server/src/lib/github/parser.js';

test('github parser: normalizes trailing slashes, .git suffixes, and /tree/main subpaths', () => {
  assert.deepEqual(parseGitHubUrl('https://github.com/rahul-dev/taskflow-api/'), {
    owner: 'rahul-dev',
    repo: 'taskflow-api',
    normalizedUrl: 'https://github.com/rahul-dev/taskflow-api',
  });
  assert.deepEqual(parseGitHubUrl('https://github.com/rahul-dev/taskflow-api.git'), {
    owner: 'rahul-dev',
    repo: 'taskflow-api',
    normalizedUrl: 'https://github.com/rahul-dev/taskflow-api',
  });
  assert.deepEqual(parseGitHubUrl('https://www.github.com/rahul-dev/taskflow-api/tree/main'), {
    owner: 'rahul-dev',
    repo: 'taskflow-api',
    normalizedUrl: 'https://github.com/rahul-dev/taskflow-api',
  });

  assert.equal(parseGitHubUrl('https://gitlab.com/rahul/repo'), null);
  assert.equal(parseGitHubUrl('http://github.com/rahul/repo'), null);
  assert.equal(parseGitHubUrl('https://github.com/only-owner'), null);
});

test('public URL validator: blocks localhost, loopback, and private CIDR hosts', () => {
  assert.equal(isSafePublicUrl('https://taskflow-api.onrender.com/docs'), true);
  assert.equal(isSafePublicUrl('http://localhost:3000'), false);
  assert.equal(isSafePublicUrl('http://127.0.0.1:8080'), false);
  assert.equal(isSafePublicUrl('http://192.168.1.5/app'), false);
  assert.equal(isSafePublicUrl('http://10.0.0.12'), false);
  assert.equal(isSafePublicUrl('http://172.16.5.4'), false);
});

test('repo hygiene: enforces .gitignore and rejects leaked .env while allowing .env.example', () => {
  const clean = evaluateRepoTreeHygiene(['.gitignore', '.env.example', 'README.md', 'src/index.ts']);
  assert.equal(clean.passed, true);

  const missingGitignore = evaluateRepoTreeHygiene(['.env.example', 'README.md']);
  assert.equal(missingGitignore.passed, false);
  assert.equal(missingGitignore.hasGitignore, false);

  const leakedEnv = evaluateRepoTreeHygiene(['.gitignore', '.env', '.env.production', 'src/app.ts']);
  assert.equal(leakedEnv.passed, false);
  assert.deepEqual(leakedEnv.leakedEnvFiles, ['.env', '.env.production']);
});

test('capstone state machine: transitions verified <-> audit_failed cleanly', () => {
  const req = ['chk-1', 'chk-2'];

  // Passed audit without all checklist items -> audit_passed
  assert.equal(
    computeSubmissionStatusAfterAudit({
      auditPassed: true,
      requiredChecklistIds: req,
      completedChecklistIds: ['chk-1'],
    }).status,
    'audit_passed'
  );

  // Ticking remaining checklist item transitions to verified
  assert.equal(
    computeSubmissionStatusAfterChecklist({
      auditPassed: true,
      requiredChecklistIds: req,
      completedChecklistIds: ['chk-1', 'chk-2'],
    }).status,
    'verified'
  );

  // Re-running audit with failing check regresses verified -> audit_failed
  assert.equal(
    computeSubmissionStatusAfterAudit({
      auditPassed: false,
      requiredChecklistIds: req,
      completedChecklistIds: ['chk-1', 'chk-2'],
    }).status,
    'audit_failed'
  );
});

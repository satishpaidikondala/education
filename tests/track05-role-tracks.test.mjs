import assert from 'node:assert/strict';
import test from 'node:test';
import {
  checkStackSpecificArtifacts,
  evaluateRoleRepoSnapshot,
} from '../dist-server/src/lib/role-tracks/repo-auditor.js';
import { ROLE_MILESTONES } from '../dist-server/src/modules/role-tracks/data/milestones.js';
import { ROLE_TRACKS } from '../dist-server/src/modules/role-tracks/data/tracks.js';

test('role repo auditor: passes clean 05A/05B/05C/05D/05E repositories and HTTP 200 demos', () => {
  const fullstackOk = evaluateRoleRepoSnapshot({
    roleSlug: 'fullstack-ai',
    repoPublic: true,
    isFork: false,
    commitCount: 14,
    readmeChars: 1200,
    treePaths: [
      '.gitignore',
      '.env.example',
      'README.md',
      'package.json',
      'Dockerfile',
      '.github/workflows/ci.yml',
    ],
    httpStatus: 200,
  });
  assert.equal(fullstackOk.passed, true);
  assert.equal(fullstackOk.report.readme_ok, true);
  assert.equal(fullstackOk.report.docker_ok, true);

  assert.equal(
    checkStackSpecificArtifacts('java-springboot', ['pom.xml', 'Dockerfile']).passed,
    true
  );
  assert.equal(
    checkStackSpecificArtifacts('python-genai', ['requirements.txt', '.github/workflows/ci.yml'])
      .passed,
    true
  );
  assert.equal(
    checkStackSpecificArtifacts('cloud-devops', [
      'Dockerfile',
      '.github/workflows/cd.yml',
      'infra/main.tf',
    ]).passed,
    true
  );
  assert.equal(
    checkStackSpecificArtifacts('data-analytics', ['sql/cohorts.sql', 'dashboard.pbix']).passed,
    true
  );
});

test('role repo auditor: blocks leaked .env secrets, <8 commits, short README, and non-200 URLs', () => {
  const failed = evaluateRoleRepoSnapshot({
    roleSlug: 'python-genai',
    repoPublic: true,
    isFork: false,
    commitCount: 3,
    readmeChars: 240,
    treePaths: ['.env', 'requirements.txt'],
    httpStatus: 503,
  });

  assert.equal(failed.passed, false);
  const byId = Object.fromEntries(failed.report.checks.map((c) => [c.id, c]));
  assert.equal(byId.commit_history.passed, false);
  assert.equal(byId.readme_and_secrets.passed, false);
  assert.equal(byId.stack_artifacts.passed, false);
  assert.equal(byId.live_url_health.passed, false);
});

test('track 05 catalog integrity: all 5 role tracks cover Weeks 1-8 (40 milestones total)', () => {
  assert.equal(ROLE_TRACKS.length, 5);
  assert.equal(ROLE_MILESTONES.length, 40);

  for (const track of ROLE_TRACKS) {
    assert.ok(track.capstone_briefs.length >= 1, `Missing capstone briefs on ${track.track_id}`);
    const weeks = new Set(
      ROLE_MILESTONES.filter((m) => m.track_id === track.track_id).map((m) => m.week_number)
    );
    for (let w = 1; w <= 8; w++) {
      assert.equal(weeks.has(w), true, `Missing Week ${w} on ${track.track_id}`);
    }
  }
});

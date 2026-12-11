import assert from 'node:assert/strict';
import test from 'node:test';
import {
  evaluateCareerEligibility,
  filterAndRedactJobs,
} from '../dist-server/src/lib/career/eligibility.js';

test('career eligibility: enforces exact 135/180 (75.0%) mastery boundary', () => {
  const locked = evaluateCareerEligibility({ solvedIndependent: 134, totalProblems: 180 });
  assert.equal(locked.unlocked, false);
  assert.equal(locked.current_completion_pct, 74.4);
  assert.equal(locked.problems_remaining, 1);

  const unlocked = evaluateCareerEligibility({ solvedIndependent: 135, totalProblems: 180 });
  assert.equal(unlocked.unlocked, true);
  assert.equal(unlocked.current_completion_pct, 75.0);
  assert.equal(unlocked.problems_remaining, 0);
});

test('career job gate: redacts apply_url + company_name below 75% and filters expired drives', () => {
  const jobs = [
    {
      id: 'job-active',
      company_name: 'Razorpay',
      role_title: 'SDE-1',
      required_stack: ['Java', 'SQL'],
      ctc_lpa_range: '18 – 24 LPA',
      location: 'Bengaluru',
      apply_url: 'https://razorpay.com/jobs/',
      min_completion_pct: 75,
      deadline: '2027-01-31',
    },
    {
      id: 'job-expired',
      company_name: 'Old Corp',
      role_title: 'SDE-1',
      required_stack: ['Python'],
      ctc_lpa_range: '10 LPA',
      location: 'Pune',
      apply_url: 'https://oldcorp.example.com/',
      min_completion_pct: 75,
      deadline: '2026-12-01',
    },
  ];

  const lockedEligibility = evaluateCareerEligibility({ solvedIndependent: 100, totalProblems: 180 });
  const lockedOut = filterAndRedactJobs({
    jobs,
    eligibility: lockedEligibility,
    todayIstDateKey: '2026-12-11',
  });

  assert.equal(lockedOut.length, 1);
  assert.equal(lockedOut[0].id, 'job-active');
  assert.equal(lockedOut[0].is_locked, true);
  assert.equal(lockedOut[0].company_name, 'Verified Hiring Partner');
  assert.equal(lockedOut[0].apply_url, null);

  const unlockedEligibility = evaluateCareerEligibility({ solvedIndependent: 135, totalProblems: 180 });
  const unlockedOut = filterAndRedactJobs({
    jobs,
    eligibility: unlockedEligibility,
    todayIstDateKey: '2026-12-11',
  });

  assert.equal(unlockedOut.length, 1);
  assert.equal(unlockedOut[0].is_locked, false);
  assert.equal(unlockedOut[0].company_name, 'Razorpay');
  assert.equal(unlockedOut[0].apply_url, 'https://razorpay.com/jobs/');
});

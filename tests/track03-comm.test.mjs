import assert from 'node:assert/strict';
import test from 'node:test';
import {
  evaluateSpeechAttempt,
  gseToCefr,
} from '../dist-server/src/lib/comm/speech-evaluator.js';
import { computeCommRuleSrTransition } from '../dist-server/src/lib/comm/spaced-repetition.js';
import { scoreVersantMock } from '../dist-server/src/lib/comm/versant-engine.js';
import { validateEfSetCertificateUrl } from '../dist-server/src/lib/comm/efset-validator.js';
import { COMM_DRILLS } from '../dist-server/src/modules/comm/data/drills.js';
import { COMM_PROMPTS } from '../dist-server/src/modules/comm/data/prompts.js';
import { VERSANT_MOCK_SETS } from '../dist-server/src/modules/comm/data/versantMocks.js';
import { COMM_WEEKS } from '../dist-server/src/modules/comm/data/weeks.js';

test('comm speech evaluator: detects Indian-English traps, fillers, WPM pace, and GSE/CEFR', () => {
  const res = evaluateSpeechAttempt({
    rawTranscript:
      'Uh myself Rohan, actually we didn\'t knew the schema so please revert back and discuss about the rollout.',
    durationSec: 12,
    silentPausesCount: 1,
  });

  assert.ok(res.wpmPace > 0);
  assert.ok(res.fillerWordsDetected.uh >= 1);
  assert.ok(res.fillerWordsDetected.actually >= 1);
  assert.ok(res.transcriptFixes.some((f) => f.ruleTag === 'redundancy_traps'));
  assert.ok(res.transcriptFixes.some((f) => f.ruleTag === 'preposition_redundancy'));
  assert.ok(res.transcriptFixes.some((f) => f.ruleTag === 'tense_auxiliary_consistency'));
  assert.ok(res.estimatedGse >= 10 && res.estimatedGse <= 90);
  assert.equal(gseToCefr(65), 'B2');
});

test('comm spaced repetition: requires 2 consecutive accurate passes to graduate (+3d -> +7d -> done)', () => {
  const anchor = new Date('2026-12-12T00:00:00.000Z');

  const missed = computeCommRuleSrTransition({
    isCorrect: false,
    prevConsecutive: 1,
    now: anchor,
  });
  assert.equal(missed.consecutiveCorrect, 0);
  assert.equal(missed.revisionStage, 1);
  assert.equal(missed.nextRevisionDue, '2026-12-15T00:00:00.000Z');
  assert.equal(missed.graduated, false);

  const firstPass = computeCommRuleSrTransition({
    isCorrect: true,
    prevConsecutive: 0,
    now: anchor,
  });
  assert.equal(firstPass.consecutiveCorrect, 1);
  assert.equal(firstPass.revisionStage, 2);
  assert.equal(firstPass.nextRevisionDue, '2026-12-19T00:00:00.000Z');
  assert.equal(firstPass.graduated, false);

  const secondPass = computeCommRuleSrTransition({
    isCorrect: true,
    prevConsecutive: 1,
    now: anchor,
  });
  assert.equal(secondPass.consecutiveCorrect, 2);
  assert.equal(secondPass.revisionStage, 0);
  assert.equal(secondPass.nextRevisionDue, null);
  assert.equal(secondPass.graduated, true);
});

test('versant engine & EF SET validator: scores A-F composite GSE and validates cert.efset.org URLs', () => {
  const report = scoreVersantMock([
    {
      partId: 'part_a_reading',
      promptText: 'Read aloud',
      referenceText: 'Automated integration suites verify database constraints.',
      studentResponse: 'Automated integration suites verify database constraints.',
      durationSec: 12,
    },
    {
      partId: 'part_b_repeat',
      promptText: 'Repeat',
      referenceText: 'Please confirm the deployment window before Friday.',
      studentResponse: 'Please confirm the deployment window before Friday.',
      durationSec: 10,
    },
    {
      partId: 'part_c_short_q',
      promptText: 'Short Q',
      referenceText: 'Tuesday',
      studentResponse: 'Tuesday',
      durationSec: 6,
    },
    {
      partId: 'part_e_retell',
      promptText: 'Retell',
      referenceText: 'Riya reduced login latency using read replicas and connection pooling.',
      studentResponse: 'Riya reduced login latency using read replicas and connection pooling.',
      durationSec: 20,
    },
    {
      partId: 'part_f_writing',
      promptText: 'Email',
      studentResponse:
        'Hi Team, I prioritized fixing the login redirect bug and all automated route tests pass cleanly. Please confirm if you need anything before standup. Regards, Aarav',
      durationSec: 60,
    },
  ]);

  assert.ok(report.overallGse >= 59);
  assert.equal(report.clearedCorporateCutoff, true);
  assert.ok(report.typingWpm >= 12);

  assert.equal(
    validateEfSetCertificateUrl('https://cert.efset.org/abc12345').valid,
    true
  );
  assert.equal(
    validateEfSetCertificateUrl('https://evil.example.com/abc12345').valid,
    false
  );
  assert.equal(
    validateEfSetCertificateUrl('http://cert.efset.org/abc12345').valid,
    false
  );
});

test('track 03 catalog integrity: covers Weeks 1-6 prompts, A1-B2 drills, and 2 Versant mocks', () => {
  assert.equal(COMM_WEEKS.length, 6);
  assert.equal(VERSANT_MOCK_SETS.length, 2);
  const promptWeeks = new Set(COMM_PROMPTS.map((p) => p.week_number));
  const drillWeeks = new Set(COMM_DRILLS.map((d) => d.week_number));
  for (let w = 1; w <= 6; w++) {
    assert.equal(promptWeeks.has(w), true);
    assert.equal(drillWeeks.has(w), true);
  }
});

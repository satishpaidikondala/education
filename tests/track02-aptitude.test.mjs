import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeTwoPassMetrics,
  evaluateAptitudeAttempt,
} from '../dist-server/src/lib/aptitude/quadrant-classifier.js';
import {
  gradeFubResponse,
  parseNumericToken,
} from '../dist-server/src/lib/aptitude/fub-parser.js';
import {
  COMPANY_MOCK_BLUEPRINTS,
  evaluateInfosysEssay,
} from '../dist-server/src/lib/aptitude/company-blueprints.js';
import { APTITUDE_QUESTIONS } from '../dist-server/src/modules/aptitude/data/questions.js';
import { INTERVIEW_PUZZLE_MAP } from '../dist-server/src/modules/aptitude/data/puzzles.js';
import { APTITUDE_WEEKS } from '../dist-server/src/modules/aptitude/data/weeks.js';

test('aptitude quadrant classifier: exact boundary 60s graduates as fast_accurate', () => {
  const res = evaluateAptitudeAttempt({
    isCorrect: true,
    timeTakenSec: 60,
    targetTimeSec: 60,
    prevStage: 2,
  });
  assert.equal(res.quadrant, 'fast_accurate');
  assert.equal(res.revisionStage, 0);
  assert.equal(res.nextRevisionDue, null);
});

test('aptitude quadrant classifier: slow_accurate schedules 3d -> 7d -> 14d', () => {
  const anchor = new Date('2026-12-12T00:00:00.000Z');
  const s1 = evaluateAptitudeAttempt({
    isCorrect: true,
    timeTakenSec: 72,
    targetTimeSec: 60,
    prevStage: 0,
    now: anchor,
  });
  assert.equal(s1.quadrant, 'slow_accurate');
  assert.equal(s1.revisionStage, 1);
  assert.equal(s1.nextRevisionDue, '2026-12-15T00:00:00.000Z');

  const s2 = evaluateAptitudeAttempt({
    isCorrect: true,
    timeTakenSec: 70,
    targetTimeSec: 60,
    prevStage: 1,
    now: anchor,
  });
  assert.equal(s2.revisionStage, 2);
  assert.equal(s2.nextRevisionDue, '2026-12-19T00:00:00.000Z');

  const s3 = evaluateAptitudeAttempt({
    isCorrect: true,
    timeTakenSec: 65,
    targetTimeSec: 60,
    prevStage: 2,
    now: anchor,
  });
  assert.equal(s3.revisionStage, 3);
  assert.equal(s3.nextRevisionDue, '2026-12-26T00:00:00.000Z');
});

test('aptitude quadrant classifier: <25s wrong triggers silly_mistake (+1d) and >=25s triggers concept_gap', () => {
  const anchor = new Date('2026-12-12T00:00:00.000Z');
  const silly = evaluateAptitudeAttempt({
    isCorrect: false,
    timeTakenSec: 18,
    targetTimeSec: 60,
    prevStage: 2,
    now: anchor,
  });
  assert.equal(silly.quadrant, 'silly_mistake');
  assert.equal(silly.revisionStage, 2);
  assert.equal(silly.nextRevisionDue, '2026-12-13T00:00:00.000Z');

  const gap = evaluateAptitudeAttempt({
    isCorrect: false,
    timeTakenSec: 25,
    targetTimeSec: 60,
    prevStage: 0,
    now: anchor,
  });
  assert.equal(gap.quadrant, 'concept_gap');
  assert.equal(gap.revisionStage, 1);
  assert.equal(gap.nextRevisionDue, '2026-12-15T00:00:00.000Z');
});

test('fub parser: strips units/currency, parses fractions safely, and enforces tolerance', () => {
  assert.equal(parseNumericToken('₹1,250'), 1250);
  assert.equal(parseNumericToken('20 sec'), 20);
  assert.equal(parseNumericToken('3/8'), 0.375);
  assert.equal(parseNumericToken('1/0'), null);
  assert.equal(parseNumericToken('alert(1)'), null);

  assert.equal(gradeFubResponse('3/5', '0.6', 0.01).isCorrect, true);
  assert.equal(gradeFubResponse('14.28', '14.29', 0.01).isCorrect, true);
  assert.equal(gradeFubResponse('14.25', '14.29', 0.01).isCorrect, false);
});

test('company blueprints & essay rubric: enforces 250-350 words across 3 paragraphs', () => {
  assert.ok(COMPANY_MOCK_BLUEPRINTS['tcs-nqt'].sections.length >= 4);
  assert.ok(COMPANY_MOCK_BLUEPRINTS['infosys-se-dse'].sections.length >= 6);
  assert.ok(COMPANY_MOCK_BLUEPRINTS['accenture'].sections.length >= 2);

  const para = Array.from({ length: 95 }, (_, i) => `word${i}`).join(' ');
  const validEssay = `${para}\n\n${para}\n\n${para}`; // 285 words, 3 paragraphs
  assert.equal(evaluateInfosysEssay(validEssay).passed, true);

  const shortEssay = 'Too short essay.';
  assert.equal(evaluateInfosysEssay(shortEssay).passed, false);
});

test('two-pass metrics & catalog integrity: covers all 8 weeks and valid linked puzzles', () => {
  assert.equal(APTITUDE_WEEKS.length, 8);
  const weeksCovered = new Set(APTITUDE_QUESTIONS.map((q) => q.week_number));
  for (let w = 1; w <= 8; w++) {
    assert.equal(weeksCovered.has(w), true, `Missing Week ${w} questions`);
  }

  for (const q of APTITUDE_QUESTIONS) {
    assert.ok(q.recognition_cue.length >= 10);
    assert.ok(q.shortcut_method_md.length >= 5);
    if (q.related_interview_puzzle_id) {
      assert.equal(
        INTERVIEW_PUZZLE_MAP.has(q.related_interview_puzzle_id),
        true,
        `Missing puzzle ${q.related_interview_puzzle_id}`
      );
    }
  }

  const metrics = computeTwoPassMetrics([
    { isCorrect: true, timeTakenSec: 40, passNumber: 1, quadrant: 'fast_accurate' },
    { isCorrect: false, timeTakenSec: 110, passNumber: 1, quadrant: 'concept_gap' },
    { isCorrect: true, timeTakenSec: 50, passNumber: 2, quadrant: 'fast_accurate' },
  ]);
  assert.equal(metrics.pass1AvgSec, 75);
  assert.equal(metrics.pass2RecoveryPct, 100);
  assert.equal(metrics.timeLostOver90Sec, 20);
});

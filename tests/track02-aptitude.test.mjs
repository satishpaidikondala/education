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
import { APTITUDE_CHEAT_SHEETS } from '../dist-server/src/modules/aptitude/data/cheatSheets.js';
import {
  INTERVIEW_PUZZLES,
  INTERVIEW_PUZZLE_MAP,
} from '../dist-server/src/modules/aptitude/data/puzzles.js';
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
  assert.ok(COMPANY_MOCK_BLUEPRINTS['cognizant-genc'].sections.length >= 3);
  assert.ok(COMPANY_MOCK_BLUEPRINTS['wipro-nlth'].sections.length >= 5);

  for (const bp of Object.values(COMPANY_MOCK_BLUEPRINTS)) {
    const usedIds = new Set();
    for (const sec of bp.sections) {
      if (sec.allowEssay) {
        const essay = APTITUDE_QUESTIONS.find((q) => q.question_format === 'essay');
        assert.ok(essay, `Missing essay prompt for ${bp.slug}/${sec.sectionId}`);
        usedIds.add(essay.id);
        continue;
      }
      const primaryPool = APTITUDE_QUESTIONS.filter(
        (q) =>
          !usedIds.has(q.id) &&
          q.question_format !== 'essay' &&
          (sec.allowFub || q.question_format !== 'fub') &&
          sec.categories.includes(q.category)
      );
      assert.ok(
        primaryPool.length >= sec.questionCount,
        `${bp.slug}/${sec.sectionId} needs ${sec.questionCount} questions but matched only ${primaryPool.length}`
      );
      for (const picked of primaryPool.slice(0, sec.questionCount)) {
        usedIds.add(picked.id);
      }
    }
  }

  const para = Array.from({ length: 95 }, (_, i) => `word${i}`).join(' ');
  const validEssay = `${para}\n\n${para}\n\n${para}`; // 285 words, 3 paragraphs
  assert.equal(evaluateInfosysEssay(validEssay).passed, true);

  const shortEssay = 'Too short essay.';
  assert.equal(evaluateInfosysEssay(shortEssay).passed, false);
});

test('two-pass metrics & catalog integrity: covers all 8 weeks and valid linked puzzles', () => {
  assert.equal(APTITUDE_WEEKS.length, 8);
  assert.ok(APTITUDE_QUESTIONS.length >= 120, `Expected >= 120 questions, got ${APTITUDE_QUESTIONS.length}`);
  assert.ok(INTERVIEW_PUZZLES.length >= 40, `Expected >= 40 puzzles, got ${INTERVIEW_PUZZLES.length}`);
  assert.ok(APTITUDE_CHEAT_SHEETS.length >= 3);
  for (const sheet of APTITUDE_CHEAT_SHEETS) {
    assert.ok(sheet.markdown.length >= 1000, `Cheat sheet ${sheet.id} is too short`);
  }

  const weekCounts = new Map();
  const seenIds = new Set();
  const seenCodes = new Set();

  for (const q of APTITUDE_QUESTIONS) {
    assert.equal(seenIds.has(q.id), false, `Duplicate question id: ${q.id}`);
    assert.equal(seenCodes.has(q.question_code), false, `Duplicate question code: ${q.question_code}`);
    seenIds.add(q.id);
    seenCodes.add(q.question_code);
    weekCounts.set(q.week_number, (weekCounts.get(q.week_number) ?? 0) + 1);

    assert.ok(q.recognition_cue.length >= 10, `Short recognition_cue on ${q.id}`);
    assert.ok(q.shortcut_method_md.length >= 5, `Short shortcut_method_md on ${q.id}`);
    assert.ok(q.standard_method_md.length >= 5, `Short standard_method_md on ${q.id}`);
    assert.ok(q.company_tags.length >= 1, `Missing company_tags on ${q.id}`);
    assert.ok(q.target_time_sec >= 15 && q.target_time_sec <= 900, `Invalid target_time_sec on ${q.id}`);

    if (q.question_format === 'mcq' || q.question_format === 'di_set') {
      assert.ok(Array.isArray(q.options) && q.options.length === 4, `Expected 4 options on ${q.id}`);
      assert.equal(new Set(q.options.map((o) => o.trim())).size, 4, `Duplicate options on ${q.id}`);
      assert.ok(['0', '1', '2', '3'].includes(q.correct_answer), `Invalid answer index on ${q.id}: ${q.correct_answer}`);
      if (q.question_format === 'di_set') {
        assert.ok(q.di_passage_or_chart && q.di_passage_or_chart.title && q.di_passage_or_chart.passage, `Missing DI config on ${q.id}`);
      }
    } else if (q.question_format === 'fub') {
      assert.equal(q.options, null, `Expected options=null for FUB on ${q.id}`);
      assert.notEqual(parseNumericToken(q.correct_answer), null, `Unparseable FUB answer on ${q.id}: ${q.correct_answer}`);
    } else if (q.question_format === 'essay') {
      assert.equal(q.options, null, `Expected options=null for essay on ${q.id}`);
      assert.equal(q.correct_answer, 'ESSAY_RUBRIC', `Expected ESSAY_RUBRIC on ${q.id}`);
    }

    if (q.related_interview_puzzle_id) {
      assert.equal(
        INTERVIEW_PUZZLE_MAP.has(q.related_interview_puzzle_id),
        true,
        `Missing puzzle ${q.related_interview_puzzle_id}`
      );
    }
  }

  for (let w = 1; w <= 8; w++) {
    assert.ok((weekCounts.get(w) ?? 0) >= 15, `Week ${w} has only ${weekCounts.get(w) ?? 0} questions`);
  }

  const seenPuzzles = new Set();
  for (const p of INTERVIEW_PUZZLES) {
    assert.equal(seenPuzzles.has(p.puzzle_id), false, `Duplicate puzzle_id: ${p.puzzle_id}`);
    seenPuzzles.add(p.puzzle_id);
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

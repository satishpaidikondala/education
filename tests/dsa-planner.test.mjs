import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { PassThrough } from 'node:stream';
import test from 'node:test';
import { createApp } from '../dist-server/src/modules/dsa/app.js';
import { ALL_PROBLEMS } from '../dist-server/src/modules/dsa/data/problems.js';
import { CURRICULUM_WEEKS } from '../dist-server/src/modules/dsa/data/curriculum.js';

const DB_PATH = path.resolve(process.cwd(), 'data', 'db.json');
let prevDbBackup = null;
if (fs.existsSync(DB_PATH)) {
  prevDbBackup = fs.readFileSync(DB_PATH, 'utf8');
}

test.after(() => {
  if (prevDbBackup !== null) {
    fs.writeFileSync(DB_PATH, prevDbBackup, 'utf8');
  } else if (fs.existsSync(DB_PATH)) {
    fs.unlinkSync(DB_PATH);
  }
});

const app = createApp();

/**
 * Dispatch an HTTP request directly through Express without binding a TCP socket,
 * so the full middleware/routing stack runs cleanly in sandboxed environments.
 */
function requestApp(method, url, body) {
  return new Promise((resolve, reject) => {
    const socket = new PassThrough();
    const req = new http.IncomingMessage(socket);
    req.method = method;
    req.url = url;
    req.headers = { host: 'localhost' };

    if (body !== undefined) {
      const payload = Buffer.from(JSON.stringify(body), 'utf8');
      req.headers['content-type'] = 'application/json';
      req.headers['content-length'] = String(payload.length);
      req.push(payload);
    }
    req.push(null);

    const res = new http.ServerResponse(req);
    const chunks = [];
    res.assignSocket(socket);
    res.write = (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      return true;
    };
    const origEnd = res.end.bind(res);
    res.end = (chunk, encoding, cb) => {
      if (chunk) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      }
      const raw = Buffer.concat(chunks).toString('utf8');
      const bodyStart = raw.indexOf('\r\n\r\n');
      const jsonText = bodyStart !== -1 ? raw.slice(bodyStart + 4) : raw;
      origEnd();
      try {
        resolve({ status: res.statusCode, body: JSON.parse(jsonText) });
      } catch {
        resolve({ status: res.statusCode, body: jsonText });
      }
      if (typeof cb === 'function') cb();
      return res;
    };

    app.handle(req, res, (err) => {
      if (err) reject(err);
    });
  });
}

test('Curriculum integrity: 12 weeks, 240 problems (10 Core + 10 Stretch/week)', () => {
  assert.equal(CURRICULUM_WEEKS.length, 12);
  assert.equal(ALL_PROBLEMS.length, 240);

  for (let w = 1; w <= 12; w++) {
    const weekProbs = ALL_PROBLEMS.filter((p) => p.week_number === w);
    assert.equal(weekProbs.length, 20, `Week ${w} must have 20 problems`);
    assert.equal(
      weekProbs.filter((p) => p.is_must_do).length,
      10,
      `Week ${w} must have 10 Must-Do Core problems`
    );
    assert.equal(
      weekProbs.filter((p) => !p.is_must_do).length,
      10,
      `Week ${w} must have 10 Stretch problems`
    );
  }

  const lm100 = ALL_PROBLEMS.filter((p) => p.is_last_minute_100).length;
  assert.equal(lm100, 100, `Expected exactly 100 Last Minute 100 problems, got ${lm100}`);

  for (const p of ALL_PROBLEMS) {
    assert.equal(p.hints.length, 3, `${p.problem_id} must have 3 hints`);
    assert.ok(p.test_cases.length >= 1, `${p.problem_id} must have at least 1 test case`);
    assert.ok(
      p.starter_code.python &&
        p.starter_code.javascript &&
        p.starter_code.cpp &&
        p.starter_code.java
    );
  }
});

test('API: /api/health, /api/curriculum, /api/cheatsheets', async () => {
  const health = await requestApp('GET', '/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.ok, true);
  assert.equal(health.body.problems_count, 240);
  assert.equal(health.body.last_minute_100_count, 100);

  const curr = await requestApp('GET', '/api/curriculum');
  assert.equal(curr.status, 200);
  assert.equal(curr.body.weeks.length, 12);
  assert.equal(curr.body.cheat_sheets.length, 3);

  for (const id of ['week-1', 'week-6', 'week-12']) {
    const sheet = await requestApp('GET', `/api/cheatsheets/${id}`);
    assert.equal(sheet.status, 200);
    assert.equal(sheet.body.id, id);
    assert.ok(sheet.body.sections.length >= 2);
  }
});

test('API: /api/execute runs real Python and JavaScript solutions against sample + hidden tests', async () => {
  const pyCode = `
def lengthOfLongestSubstring(s):
    last = {}
    left = best = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best
`;
  const pyRes = await requestApp('POST', '/api/execute', {
    problem_id: 'dsa-sw-01',
    language: 'python',
    code: pyCode,
    mode: 'submit',
  });

  assert.equal(pyRes.status, 200);
  assert.equal(pyRes.body.status, 'Accepted');
  assert.equal(pyRes.body.passed_count, pyRes.body.total_count);
  assert.ok(pyRes.body.total_count >= 5);

  const jsCode = `
function twoSum(nums, target) {
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (map.has(need)) return [map.get(need), i];
    map.set(nums[i], i);
  }
  return [];
}
`;
  const jsRes = await requestApp('POST', '/api/execute', {
    problem_id: 'dsa-w1-01',
    language: 'javascript',
    code: jsCode,
    mode: 'submit',
  });

  assert.equal(jsRes.status, 200);
  assert.equal(jsRes.body.status, 'Accepted');
  assert.equal(jsRes.body.passed_count, jsRes.body.total_count);
});

test('API: 4-state progress + spaced repetition + mentor doubt snapshot loop', async () => {
  const upd = await requestApp('POST', '/api/progress', {
    problem_id: 'dsa-w3-03',
    status: 'solved_with_hint',
    hints_used: 2,
    language: 'python',
  });

  assert.equal(upd.status, 200);
  assert.equal(upd.body.updated.status, 'solved_with_hint');
  assert.equal(upd.body.updated.revision_stage, 1);
  assert.ok(upd.body.updated.next_revision_due, 'Expected spaced repetition due date');
  assert.ok(upd.body.spaced_repetition.some((item) => item.problem_id === 'dsa-w3-03'));

  // Re-submitting before next_revision_due must NOT skip straight to stage 2
  const updSameDay = await requestApp('POST', '/api/progress', {
    problem_id: 'dsa-w3-03',
    status: 'solved_with_hint',
    hints_used: 2,
    language: 'python',
  });
  assert.equal(updSameDay.body.updated.revision_stage, 1);

  const flagRes = await requestApp('POST', '/api/mentor/flag', {
    problem_id: 'dsa-w3-03',
    language: 'python',
    code_snapshot: 'def characterReplacement(s, k): return 0',
    failing_test_case: '"ABAB", 2 -> expected 4, got 0',
    error_tag: 'Edge Case',
    student_note: 'Test escalation from automated test',
  });

  assert.equal(flagRes.status, 201);
  assert.equal(flagRes.body.snapshot.problem_id, 'dsa-w3-03');
  assert.equal(flagRes.body.snapshot.status, 'queued');
  assert.equal(flagRes.body.snapshot.error_tag, 'Edge Case');
  assert.equal(flagRes.body.snapshot.upvotes, 1);

  const upvoteRes = await requestApp('POST', `/api/mentor/upvote/${flagRes.body.snapshot.id}`);
  assert.equal(upvoteRes.status, 200);
  assert.equal(upvoteRes.body.snapshot.upvotes, 2);

  const resolveRes = await requestApp('POST', `/api/mentor/resolve/${flagRes.body.snapshot.id}`, {
    mentor_reply: 'Track maxFreq monotonically!',
  });

  assert.equal(resolveRes.status, 200);
  assert.equal(resolveRes.body.snapshot.status, 'reviewed');
});

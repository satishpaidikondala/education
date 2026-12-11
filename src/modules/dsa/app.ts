import cors from 'cors';
import express from 'express';
import { CHEAT_SHEETS } from './data/cheatsheets.js';
import { CURRICULUM_WEEKS } from './data/curriculum.js';
import { ALL_PROBLEMS, PROBLEM_MAP } from './data/problems.js';
import { executeProblemCode } from './judge0Runner.js';
import {
  addMentorDoubt,
  getAllProgress,
  getDashboardSummary,
  getMentorQueue,
  getSpacedRepetitionQueue,
  resolveMentorDoubt,
  upvoteMentorDoubt,
  upsertProgress,
} from './store.js';
import type { ProblemStatus, SupportedLanguage } from '../../shared/types.js';

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      problems_count: ALL_PROBLEMS.length,
      last_minute_100_count: ALL_PROBLEMS.filter((p) => p.is_last_minute_100).length,
      execution_engine: process.env.JUDGE0_API_URL ? 'judge0-ce' : 'local-sandbox',
    });
  });

  app.get('/api/curriculum', (_req, res) => {
    res.json({
      weeks: CURRICULUM_WEEKS,
      cheat_sheets: Object.values(CHEAT_SHEETS).map((c) => ({
        id: c.id,
        week_number: c.week_number,
        title: c.title,
        subtitle: c.subtitle,
      })),
    });
  });

  app.get('/api/cheatsheets/:id', (req, res) => {
    const id = req.params.id as keyof typeof CHEAT_SHEETS;
    const sheet = CHEAT_SHEETS[id];
    if (!sheet) {
      res.status(404).json({ error: 'Cheat sheet not found' });
      return;
    }
    res.json(sheet);
  });

  app.get('/api/problems', (req, res) => {
    const weekParam = req.query.week ? Number(req.query.week) : null;
    const lm100 = req.query.last_minute_100 === 'true';
    const mustDoOnly = req.query.must_do === 'true';
    const difficulty = typeof req.query.difficulty === 'string' ? req.query.difficulty : null;
    const search = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

    let filtered = ALL_PROBLEMS;
    if (weekParam && !Number.isNaN(weekParam)) {
      filtered = filtered.filter((p) => p.week_number === weekParam);
    }
    if (lm100) {
      filtered = filtered.filter((p) => p.is_last_minute_100);
    }
    if (mustDoOnly) {
      filtered = filtered.filter((p) => p.is_must_do);
    }
    if (difficulty) {
      filtered = filtered.filter((p) => p.difficulty === difficulty);
    }
    if (search) {
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(search) ||
          p.pattern_tag.toLowerCase().includes(search) ||
          p.company_tags.some((c) => c.toLowerCase().includes(search))
      );
    }

    res.json({
      total: filtered.length,
      problems: filtered,
    });
  });

  app.get('/api/problems/:id', (req, res) => {
    const prob = PROBLEM_MAP.get(req.params.id);
    if (!prob) {
      res.status(404).json({ error: 'Problem not found' });
      return;
    }
    res.json(prob);
  });

  app.get('/api/progress', (_req, res) => {
    res.json({
      progress: getAllProgress(),
      summary: getDashboardSummary(),
      spaced_repetition: getSpacedRepetitionQueue(),
    });
  });

  app.post('/api/progress', (req, res) => {
    const body = req.body as {
      problem_id?: string;
      status?: ProblemStatus;
      hints_used?: number;
      time_taken_sec?: number;
      language?: SupportedLanguage;
      code?: string;
      flagged_for_mentor?: boolean;
    };

    if (!body.problem_id || !PROBLEM_MAP.has(body.problem_id)) {
      res.status(400).json({ error: 'Valid problem_id is required' });
      return;
    }
    if (
      !body.status ||
      !['unsolved', 'solved_with_hint', 'solved_independently', 'needs_revision'].includes(
        body.status
      )
    ) {
      res.status(400).json({ error: 'Valid 4-state status is required' });
      return;
    }

    const updated = upsertProgress({
      problem_id: body.problem_id,
      status: body.status,
      hints_used: body.hints_used,
      time_taken_sec: body.time_taken_sec,
      language: body.language,
      code: body.code,
      flagged_for_mentor: body.flagged_for_mentor,
    });

    res.json({
      updated,
      summary: getDashboardSummary(),
      spaced_repetition: getSpacedRepetitionQueue(),
    });
  });

  app.post('/api/execute', async (req, res) => {
    const body = req.body as {
      problem_id?: string;
      language?: SupportedLanguage;
      code?: string;
      mode?: 'run' | 'submit';
    };

    if (!body.problem_id) {
      res.status(400).json({ error: 'problem_id is required' });
      return;
    }
    const problem = PROBLEM_MAP.get(body.problem_id);
    if (!problem) {
      res.status(404).json({ error: 'Problem not found' });
      return;
    }
    const language = body.language ?? 'python';
    const code = body.code ?? '';
    if (!code.trim()) {
      res.status(400).json({ error: 'Source code cannot be empty' });
      return;
    }

    const result = await executeProblemCode({
      problem,
      language,
      code,
      includeHidden: body.mode === 'submit',
    });

    res.json(result);
  });

  app.get('/api/mentor/queue', (_req, res) => {
    res.json({
      doubts: getMentorQueue(),
    });
  });

  app.post('/api/mentor/flag', (req, res) => {
    const body = req.body as {
      problem_id?: string;
      language?: SupportedLanguage;
      code_snapshot?: string;
      failing_test_case?: string;
      error_output?: string;
      error_tag?: string;
      student_note?: string;
    };

    if (!body.problem_id || !PROBLEM_MAP.has(body.problem_id)) {
      res.status(400).json({ error: 'Valid problem_id is required' });
      return;
    }

    const snapshot = addMentorDoubt({
      problem_id: body.problem_id,
      language: body.language ?? 'python',
      code_snapshot: body.code_snapshot ?? '',
      failing_test_case: body.failing_test_case,
      error_output: body.error_output,
      error_tag: body.error_tag,
      student_note: body.student_note ?? '',
    });

    res.status(201).json({
      snapshot,
      summary: getDashboardSummary(),
    });
  });

  app.post('/api/mentor/upvote/:id', (req, res) => {
    const updated = upvoteMentorDoubt(req.params.id);
    if (!updated) {
      res.status(404).json({ error: 'Doubt snapshot not found' });
      return;
    }
    res.json({ snapshot: updated });
  });

  app.post('/api/mentor/resolve/:id', (req, res) => {
    const body = req.body as { mentor_reply?: string };
    const updated = resolveMentorDoubt(
      req.params.id,
      body.mentor_reply?.trim() || 'Reviewed during weekend live session.'
    );
    if (!updated) {
      res.status(404).json({ error: 'Doubt snapshot not found' });
      return;
    }
    res.json({
      snapshot: updated,
      summary: getDashboardSummary(),
    });
  });

  return app;
}

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { sanitizeSubmitExecutionResult } from '@/lib/dsa/spaced-repetition';
import { checkDsaRateLimit, runJudge0OrLocal } from '@/lib/judge0/client';
import { getDsaProblemById } from '@/lib/queries/dsa-problems';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { PLACEMENT_MOCK_TESTS } from '@/modules/career/catalog';
import {
  loadLocalCareerDb,
  saveLocalCareerDb,
  type StoredMockAttempt,
} from '@/modules/career/localStore';

const submitMockSchema = z.object({
  mcq_answers: z.record(z.string(), z.number().int().min(0).max(3)).default({}),
  coding_submissions: z
    .array(
      z.object({
        problem_id: z.string().min(1),
        language: z.enum(['python', 'cpp', 'java', 'javascript']).default('python'),
        code: z.string().default(''),
      })
    )
    .default([]),
  time_taken_sec: z.number().int().min(0).default(0),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ mockId: string }> }
) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const { mockId } = await context.params;
  const mockSpec = PLACEMENT_MOCK_TESTS.find((m) => m.id === mockId);
  if (!mockSpec) {
    return NextResponse.json({ error: 'Mock assessment not found.' }, { status: 404 });
  }

  const rawBody = await request.json().catch(() => ({}));
  const parsed = submitMockSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid mock submission payload.' }, { status: 400 });
  }

  const userKey = ctx.mode === 'supabase' ? ctx.userId : 'demo-student';
  const rate = await checkDsaRateLimit(userKey);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Execution rate limit exceeded. Please wait briefly and resubmit.' },
      { status: 429 }
    );
  }

  // Grade MCQs
  const mcqResults = mockSpec.mcq_questions.map((q) => {
    const selected =
      typeof parsed.data.mcq_answers[q.id] === 'number' ? parsed.data.mcq_answers[q.id] : null;
    const passed = selected === q.correct_index;
    return { id: q.id, selected, correct: q.correct_index, passed };
  });
  const mcqScore = mcqResults.filter((r) => r.passed).length;

  // Grade Coding Submissions (never exposing raw hidden test inputs)
  const codingResults: StoredMockAttempt['detailed_report']['coding_results'] = [];
  for (const pid of mockSpec.coding_problem_ids) {
    const prob = await getDsaProblemById(pid, { includeHidden: true });
    if (!prob) continue;

    const sub = parsed.data.coding_submissions.find((s) => s.problem_id === pid);
    if (!sub || !sub.code.trim()) {
      codingResults.push({
        problem_id: pid,
        title: prob.title,
        passed: false,
        passed_count: 0,
        total_count: prob.test_cases.length,
        status: 'Unattempted',
      });
      continue;
    }

    try {
      const rawExec = await runJudge0OrLocal({
        problem: prob,
        language: sub.language,
        code: sub.code,
        includeHidden: true,
      });
      const sanitized = sanitizeSubmitExecutionResult(rawExec);
      const passed =
        sanitized.status === 'Accepted' && sanitized.passed_count === sanitized.total_count;
      codingResults.push({
        problem_id: pid,
        title: prob.title,
        passed,
        passed_count: sanitized.passed_count,
        total_count: sanitized.total_count,
        status: sanitized.status,
      });
    } catch {
      codingResults.push({
        problem_id: pid,
        title: prob.title,
        passed: false,
        passed_count: 0,
        total_count: prob.test_cases.length,
        status: 'Sandbox Unavailable',
      });
    }
  }

  const codingScore = codingResults.filter((c) => c.passed).length;
  const codingTotal = mockSpec.coding_problem_ids.length;
  const mcqTotal = mockSpec.mcq_questions.length;
  const totalPercentage = Math.round(
    ((mcqScore + codingScore * 5) / Math.max(1, mcqTotal + codingTotal * 5)) * 100
  );

  const attempt: StoredMockAttempt = {
    id: `att-${Date.now()}`,
    mock_id: mockSpec.id,
    title: mockSpec.title,
    submitted_at: new Date().toISOString(),
    time_taken_sec: parsed.data.time_taken_sec,
    mcq_score: mcqScore,
    mcq_total: mcqTotal,
    coding_score: codingScore,
    coding_total: codingTotal,
    total_percentage: totalPercentage,
    detailed_report: {
      mcq_results: mcqResults,
      coding_results: codingResults,
    },
  };

  if (ctx.mode === 'supabase') {
    const { data, error } = await ctx.supabase
      .from('user_mock_attempts')
      .insert({
        user_id: ctx.userId,
        mock_id: mockSpec.id,
        submitted_at: attempt.submitted_at,
        time_taken_sec: attempt.time_taken_sec,
        mcq_score: attempt.mcq_score,
        mcq_total: attempt.mcq_total,
        coding_score: attempt.coding_score,
        coding_total: attempt.coding_total,
        total_percentage: attempt.total_percentage,
        detailed_report: attempt.detailed_report,
      })
      .select('id')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (data?.id) attempt.id = String(data.id);
    return NextResponse.json(attempt);
  }

  const db = loadLocalCareerDb();
  db.mock_attempts.unshift(attempt);
  saveLocalCareerDb(db);
  return NextResponse.json(attempt);
}

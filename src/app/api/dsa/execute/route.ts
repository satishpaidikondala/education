import { NextResponse } from 'next/server';
import { z } from 'zod';
import { checkDsaRateLimit, runJudge0OrLocal } from '@/lib/judge0/client';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { PROBLEM_MAP } from '@/modules/dsa/data/problems';

const executeSchema = z.object({
  problem_id: z.string().min(1),
  language: z.enum(['python', 'cpp', 'java', 'javascript']).default('python'),
  code: z.string().min(1, 'Source code cannot be empty'),
});

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = executeSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid execution payload.' },
      { status: 400 }
    );
  }

  const problem = PROBLEM_MAP.get(parsed.data.problem_id);
  if (!problem) {
    return NextResponse.json({ error: 'Problem not found.' }, { status: 404 });
  }

  const userKey = ctx.mode === 'supabase' ? ctx.userId : 'demo-student';
  const rate = await checkDsaRateLimit(userKey);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Execution rate limit exceeded (15 runs/min). Please wait briefly.' },
      { status: 429 }
    );
  }

  try {
    const result = await runJudge0OrLocal({
      problem,
      language: parsed.data.language,
      code: parsed.data.code,
      includeHidden: false,
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Code execution sandbox unavailable: ${err.message}`
            : 'Code execution sandbox unavailable.',
      },
      { status: 503 }
    );
  }
}

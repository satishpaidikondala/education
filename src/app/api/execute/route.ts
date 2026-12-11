import { NextResponse } from 'next/server';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { PROBLEM_MAP } from '@/modules/dsa/data/problems';
import { executeProblemCode } from '@/modules/dsa/judge0Runner';
import type { SupportedLanguage } from '@/shared/types';

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const body = (await request.json().catch(() => ({}))) as {
    problem_id?: string;
    language?: SupportedLanguage;
    code?: string;
    mode?: 'run' | 'submit';
  };

  if (!body.problem_id) {
    return NextResponse.json({ error: 'problem_id is required' }, { status: 400 });
  }
  const problem = PROBLEM_MAP.get(body.problem_id);
  if (!problem) {
    return NextResponse.json({ error: 'Problem not found' }, { status: 404 });
  }
  const language = body.language ?? 'python';
  const code = body.code ?? '';
  if (!code.trim()) {
    return NextResponse.json({ error: 'Source code cannot be empty' }, { status: 400 });
  }

  const result = await executeProblemCode({
    problem,
    language,
    code,
    includeHidden: body.mode === 'submit',
  });

  return NextResponse.json(result);
}

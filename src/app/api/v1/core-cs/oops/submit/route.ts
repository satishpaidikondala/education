import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { checkDsaRateLimit } from '@/lib/judge0/client';
import { getJudge0Headers, JUDGE0_LANGUAGE_IDS } from '@/lib/judge0/harness';
import {
  persistCoreCsAttemptProgress,
  resolveCoreCsProblemAndSchemaAsync,
} from '@/lib/queries/core-cs';
import { resolveApiSession } from '@/lib/supabase/api-auth';

const oopsSubmitSchema = z.object({
  problemId: z.string().min(1),
  language: z.enum(['python', 'java', 'cpp']).default('python'),
  code: z.string().min(5, 'Code cannot be empty.'),
  hintsUsed: z.number().int().min(0).max(3).default(0),
});

async function executePythonHarnessLocal(combinedSource: string): Promise<{
  stdout: string;
  stderr: string;
  exitCode: number;
}> {
  const tmpFile = path.join(os.tmpdir(), `core_cs_oops_${Date.now()}.py`);
  fs.writeFileSync(tmpFile, combinedSource, 'utf8');
  try {
    const res = spawnSync('python', [tmpFile], {
      encoding: 'utf8',
      timeout: 3500,
    });
    return {
      stdout: (res.stdout ?? '').trim(),
      stderr: (res.stderr ?? '').trim(),
      exitCode: res.status ?? 1,
    };
  } finally {
    try {
      fs.unlinkSync(tmpFile);
    } catch {
      // ignore cleanup error
    }
  }
}

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = oopsSubmitSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid OOP submission payload.' },
      { status: 400 }
    );
  }

  const userKey = ctx.mode === 'supabase' ? ctx.userId : 'demo-student';
  const rate = await checkDsaRateLimit(`core_cs:${userKey}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Execution rate limit exceeded (15 runs/min). Wait briefly.' },
      { status: 429 }
    );
  }

  const { problem } = await resolveCoreCsProblemAndSchemaAsync(parsed.data.problemId, ctx);
  if (!problem || problem.sandbox_type !== 'judge0_oops') {
    return NextResponse.json({ error: 'OOP refactoring lab not found.' }, { status: 404 });
  }

  const expectedOut = problem.validation_payload.oopsExpectedOutput ?? '';
  const langHarness = problem.validation_payload.oopsLanguageHarness?.[parsed.data.language] ?? '';
  const studentSource =
    parsed.data.language === 'java' && langHarness
      ? parsed.data.code.replace(/\bpublic\s+class\b/g, 'class')
      : parsed.data.code;
  const combinedSource = langHarness
    ? `${studentSource}\n\n${langHarness}`
    : studentSource;

  let stdout = '';
  let stderr = '';
  let exitCode = 1;

  const judge0Url = process.env.JUDGE0_API_URL?.trim();
  if (judge0Url) {
    try {
      const resp = await fetch(
        `${judge0Url.replace(/\/$/, '')}/submissions?base64_encoded=false&wait=true`,
        {
          method: 'POST',
          headers: getJudge0Headers(),
          body: JSON.stringify({
            language_id: JUDGE0_LANGUAGE_IDS[parsed.data.language],
            source_code: combinedSource,
          }),
          signal: AbortSignal.timeout(8000),
        }
      );
      if (resp.ok) {
        const jData = (await resp.json()) as {
          stdout?: string;
          stderr?: string;
          compile_output?: string;
          status?: { id?: number };
        };
        stdout = (jData.stdout ?? '').trim();
        stderr = (jData.stderr ?? jData.compile_output ?? '').trim();
        exitCode = jData.status?.id === 3 ? 0 : 1;
      }
    } catch {
      // Fallback below for Python if local Judge0 isn't running
    }
  }

  if (parsed.data.language === 'python' && !stdout && !stderr) {
    if (process.env.NODE_ENV === 'production' && !judge0Url) {
      stderr =
        'Sandboxed Judge0 CE worker is unavailable in production (JUDGE0_API_URL is not configured).';
      exitCode = 1;
    } else {
      const localRes = await executePythonHarnessLocal(combinedSource);
      stdout = localRes.stdout;
      stderr = localRes.stderr;
      exitCode = localRes.exitCode;
    }
  } else if (parsed.data.language !== 'python' && !judge0Url) {
    stderr =
      'Local Judge0 CE container is offline — switch to Python 3 in Demo Mode or set JUDGE0_API_URL for Java/C++ execution.';
    exitCode = 1;
  }

  const passed = exitCode === 0 && stdout === expectedOut;

  const progress = await persistCoreCsAttemptProgress({
    ctx,
    problemId: problem.problem_id,
    passed,
    hintsUsed: parsed.data.hintsUsed,
    dialectOrLangUsed: parsed.data.language,
    submittedCodeOrQuery: parsed.data.code,
    lastExecutionMeta: { stdout, stderr, exitCode },
    passedEdgeCases: passed,
  });

  return NextResponse.json({
    passed,
    stdout,
    expectedOutput: expectedOut,
    stderr,
    progress,
  });
}

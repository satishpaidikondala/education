import { NextResponse } from 'next/server';
import { z } from 'zod';
import { verifySqlSubmission } from '@/lib/core-cs/sql-engine';
import {
  persistCoreCsAttemptProgress,
  resolveCoreCsProblemAndSchemaAsync,
} from '@/lib/queries/core-cs';
import { resolveApiSession } from '@/lib/supabase/api-auth';

const verifySchema = z.object({
  problemId: z.string().min(1),
  sql: z.string().min(1, 'SQL query cannot be empty.'),
  dialect: z.enum(['sqlite', 'postgresql', 'mysql']).default('postgresql'),
  hintsUsed: z.number().int().min(0).max(3).default(0),
  mode: z.enum(['run', 'submit']).default('submit'),
});

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = verifySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid SQL verification payload.' },
      { status: 400 }
    );
  }

  const { problem, schema } = await resolveCoreCsProblemAndSchemaAsync(parsed.data.problemId, ctx);
  if (!problem || !schema || !problem.validation_payload.referenceSql) {
    return NextResponse.json(
      { error: 'SQL problem or schema not found.' },
      { status: 404 }
    );
  }

  const verification = verifySqlSubmission({
    studentSql: parsed.data.sql,
    referenceSql: problem.validation_payload.referenceSql,
    sampleDataset: schema.sample_dataset,
    edgeCaseDataset: schema.edge_case_dataset,
    dialect: parsed.data.dialect,
  });

  const passedAll = verification.passedSample && verification.passedEdgeCases;
  let progress = null;

  if (parsed.data.mode === 'submit') {
    progress = await persistCoreCsAttemptProgress({
      ctx,
      problemId: problem.problem_id,
      passed: passedAll,
      hintsUsed: parsed.data.hintsUsed,
      dialectOrLangUsed: parsed.data.dialect,
      submittedCodeOrQuery: parsed.data.sql,
      lastExecutionMeta: {
        scanWarnings: verification.studentSample.scanWarnings,
        explainPlan: verification.studentSample.explainPlan,
      },
      passedEdgeCases: passedAll,
    });
  }

  return NextResponse.json({
    ...verification,
    passedAll,
    progress,
  });
}

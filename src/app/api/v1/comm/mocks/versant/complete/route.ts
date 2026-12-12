import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { scoreVersantMock } from '@/lib/comm/versant-engine';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { VERSANT_MOCK_MAP } from '@/modules/comm/data/versantMocks';
import { loadLocalCommDb, saveLocalCommDb } from '@/modules/comm/store';
import type { CefrBenchmarkRecord } from '@/modules/comm/types';

const versantSubmitSchema = z.object({
  mockId: z.string().min(1),
  submissions: z
    .array(
      z.object({
        partId: z.enum([
          'part_a_reading',
          'part_b_repeat',
          'part_c_short_q',
          'part_d_builds',
          'part_e_retell',
          'part_f_writing',
        ]),
        promptText: z.string(),
        referenceText: z.string().optional(),
        studentResponse: z.string().default(''),
        durationSec: z.number().int().min(1).max(300).default(20),
      })
    )
    .min(1),
});

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = versantSubmitSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid Versant mock payload.' }, { status: 400 });
  }

  const mockSet = VERSANT_MOCK_MAP.get(parsed.data.mockId);
  if (!mockSet) {
    return NextResponse.json({ error: 'Versant mock set not found.' }, { status: 404 });
  }

  const report = scoreVersantMock(parsed.data.submissions);
  const nowIso = new Date().toISOString();

  const benchmark: CefrBenchmarkRecord = {
    id: crypto.randomUUID(),
    benchmark_type: 'versant_50m',
    title: mockSet.title,
    speaking_gse: report.speakingGse,
    listening_gse: report.listeningGse,
    reading_gse: report.readingGse,
    writing_gse: report.writingGse,
    overall_gse: report.overallGse,
    estimated_cefr: report.estimatedCefr,
    typing_wpm: report.typingWpm,
    typing_accuracy_pct: report.typingAccuracyPct,
    external_efset_cert_url: null,
    section_breakdown: report.sectionScores,
    completed_at: nowIso,
  };

  if (ctx.mode === 'local') {
    const db = loadLocalCommDb();
    db.benchmarks = [benchmark, ...db.benchmarks].slice(0, 30);
    saveLocalCommDb(db);
  } else {
    await ctx.supabase.from('user_cefr_benchmarks').insert({
      id: benchmark.id,
      user_id: ctx.userId,
      benchmark_type: benchmark.benchmark_type,
      title: benchmark.title,
      speaking_gse: benchmark.speaking_gse,
      listening_gse: benchmark.listening_gse,
      reading_gse: benchmark.reading_gse,
      writing_gse: benchmark.writing_gse,
      overall_gse: benchmark.overall_gse,
      estimated_cefr: benchmark.estimated_cefr,
      typing_wpm: benchmark.typing_wpm,
      typing_accuracy_pct: benchmark.typing_accuracy_pct,
      section_breakdown: benchmark.section_breakdown,
      completed_at: nowIso,
    });
  }

  return NextResponse.json({
    benchmark,
    report,
  });
}

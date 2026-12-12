import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  cefrScoreToGse,
  validateEfSetCertificateUrl,
} from '@/lib/comm/efset-validator';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { loadLocalCommDb, saveLocalCommDb } from '@/modules/comm/store';
import type { CefrBenchmarkRecord } from '@/modules/comm/types';

const efsetSchema = z.object({
  certUrl: z.string().min(5),
  cefrLevel: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']),
  efSetScore100: z.number().int().min(1).max(100).optional(),
});

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = efsetSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Please provide a valid EF SET certificate URL and CEFR level.' },
      { status: 400 }
    );
  }

  const urlCheck = validateEfSetCertificateUrl(parsed.data.certUrl);
  if (!urlCheck.valid || !urlCheck.normalizedUrl) {
    return NextResponse.json(
      { error: urlCheck.error ?? 'Invalid EF SET certificate URL.' },
      { status: 400 }
    );
  }

  const overallGse = cefrScoreToGse(parsed.data.cefrLevel, parsed.data.efSetScore100);
  const nowIso = new Date().toISOString();

  const benchmark: CefrBenchmarkRecord = {
    id: crypto.randomUUID(),
    benchmark_type: 'efset_cert',
    title: `EF SET Verified Certificate (${parsed.data.cefrLevel})`,
    speaking_gse: overallGse,
    listening_gse: overallGse,
    reading_gse: overallGse,
    writing_gse: overallGse,
    overall_gse: overallGse,
    estimated_cefr: parsed.data.cefrLevel,
    typing_wpm: null,
    typing_accuracy_pct: null,
    external_efset_cert_url: urlCheck.normalizedUrl,
    section_breakdown: null,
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
      external_efset_cert_url: benchmark.external_efset_cert_url,
      completed_at: nowIso,
    });
  }

  return NextResponse.json({ benchmark });
}

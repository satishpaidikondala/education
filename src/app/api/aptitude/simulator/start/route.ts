import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { z } from 'zod';
import {
  COMPANY_MOCK_BLUEPRINTS,
  type CompanyMockSlug,
  type MockSectionBlueprint,
} from '@/lib/aptitude/company-blueprints';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { APTITUDE_QUESTIONS } from '@/modules/aptitude/data/questions';
import { loadLocalAptitudeDb, saveLocalAptitudeDb } from '@/modules/aptitude/store';
import type { AptitudeQuestion, UserAptitudeMock } from '@/modules/aptitude/types';

const startSchema = z.object({
  companySlug: z.enum(['tcs-nqt', 'infosys-se-dse', 'accenture', 'cognizant-genc', 'wipro-nlth']),
});

function pickSectionQuestions(
  section: MockSectionBlueprint,
  alreadyUsed: Set<string>
): AptitudeQuestion[] {
  if (section.allowEssay) {
    const essay = APTITUDE_QUESTIONS.find((q) => q.question_format === 'essay');
    if (essay) {
      alreadyUsed.add(essay.id);
      return [essay];
    }
  }

  const pool = APTITUDE_QUESTIONS.filter((q) => {
    if (alreadyUsed.has(q.id)) return false;
    if (q.question_format === 'essay') return false;
    if (!section.allowFub && q.question_format === 'fub') return false;
    return section.categories.includes(q.category);
  });

  const fallbackPool = APTITUDE_QUESTIONS.filter(
    (q) =>
      !alreadyUsed.has(q.id) &&
      q.question_format !== 'essay' &&
      (section.allowFub || q.question_format !== 'fub')
  );

  const selected = [...pool, ...fallbackPool].slice(0, section.questionCount);
  for (const q of selected) {
    alreadyUsed.add(q.id);
  }
  return selected;
}

export function buildSimulatorSections(companySlug: CompanyMockSlug) {
  const blueprint = COMPANY_MOCK_BLUEPRINTS[companySlug];
  const used = new Set<string>();
  const sections = blueprint.sections.map((section) => {
    const picked = pickSectionQuestions(section, used);
    return {
      section,
      questions: picked.map((q) => ({
        id: q.id,
        question_code: q.question_code,
        week_number: q.week_number,
        category: q.category,
        topic: q.topic,
        difficulty: q.difficulty,
        question_format: q.question_format,
        target_time_sec: q.target_time_sec,
        di_passage_or_chart: q.di_passage_or_chart,
        question_text: q.question_text,
        options: q.options,
        company_tags: q.company_tags,
      })),
    };
  });

  return { blueprint, sections };
}

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = startSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid company simulator slug.' }, { status: 400 });
  }

  const { blueprint, sections } = buildSimulatorSections(parsed.data.companySlug);
  const questionIds = sections.flatMap((s) => s.questions.map((q) => q.id));
  const sessionId = crypto.randomUUID();
  const startedAt = new Date().toISOString();

  const mockRecord: UserAptitudeMock = {
    session_id: sessionId,
    company_slug: parsed.data.companySlug,
    status: 'in_progress',
    question_ids: questionIds,
    sectional_scores: null,
    two_pass_metrics: null,
    total_score: null,
    started_at: startedAt,
    completed_at: null,
  };

  if (ctx.mode === 'local') {
    const db = loadLocalAptitudeDb();
    db.mocks[sessionId] = mockRecord;
    saveLocalAptitudeDb(db);
  } else {
    await ctx.supabase.from('user_aptitude_mocks').insert({
      session_id: sessionId,
      user_id: ctx.userId,
      company_slug: parsed.data.companySlug,
      status: 'in_progress',
      started_at: startedAt,
    });
  }

  return NextResponse.json({
    sessionId,
    blueprint,
    sections,
  });
}

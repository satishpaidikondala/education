import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { computeCommRuleSrTransition } from '@/lib/comm/spaced-repetition';
import { evaluateSpeechAttempt } from '@/lib/comm/speech-evaluator';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { COMM_PROMPT_MAP } from '@/modules/comm/data/prompts';
import { loadLocalCommDb, saveLocalCommDb } from '@/modules/comm/store';
import type { CommAttemptRecord } from '@/modules/comm/types';

const audioSubmitSchema = z.object({
  attemptId: z.string().optional(),
  promptId: z.string().min(1),
  audioUrl: z.string().nullable().optional(),
  rawTranscript: z.string().min(3, 'Spoken transcript cannot be empty.'),
  durationSec: z.number().int().min(1).max(300).default(45),
  silentPausesCount: z.number().int().min(0).max(50).default(0),
});

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = audioSubmitSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid audio grading payload.' },
      { status: 400 }
    );
  }

  const prompt = COMM_PROMPT_MAP.get(parsed.data.promptId);
  if (!prompt) {
    return NextResponse.json({ error: 'Speaking prompt not found.' }, { status: 404 });
  }

  const evalRes = evaluateSpeechAttempt({
    rawTranscript: parsed.data.rawTranscript,
    durationSec: parsed.data.durationSec,
    silentPausesCount: parsed.data.silentPausesCount,
    referenceText: prompt.allow_rerecord ? undefined : prompt.model_transcript,
    keyPhrases: prompt.key_phrases,
  });

  const attemptId = parsed.data.attemptId ?? crypto.randomUUID();
  const nowIso = new Date().toISOString();

  const attempt: CommAttemptRecord = {
    id: attemptId,
    prompt_id: prompt.id,
    audio_url: parsed.data.audioUrl ?? `local://recordings/${attemptId}.webm`,
    status: 'completed',
    raw_transcript: evalRes.rawTranscript,
    corrected_transcript: evalRes.correctedTranscript,
    transcript_fixes: evalRes.transcriptFixes,
    four_pillar_scores: evalRes.fourPillarScores,
    wpm_pace: evalRes.wpmPace,
    silent_pauses_count: evalRes.silentPausesCount,
    filler_words_detected: evalRes.fillerWordsDetected,
    estimated_cefr: evalRes.estimatedCefr,
    estimated_gse: evalRes.estimatedGse,
    created_at: nowIso,
  };

  if (ctx.mode === 'local') {
    const db = loadLocalCommDb();
    db.attempts = [attempt, ...db.attempts].slice(0, 100);

    for (const fix of evalRes.transcriptFixes) {
      const sr = computeCommRuleSrTransition({ isCorrect: false });
      db.sr_queue[fix.ruleTag] = {
        rule_tag: fix.ruleTag,
        consecutive_correct: sr.consecutiveCorrect,
        revision_stage: sr.revisionStage,
        next_revision_due: sr.nextRevisionDue,
        last_practiced_at: nowIso,
      };
    }

    saveLocalCommDb(db);
  } else {
    const { data: pRow } = await ctx.supabase
      .from('comm_prompts')
      .select('id')
      .eq('prompt_code', prompt.prompt_code)
      .maybeSingle();

    if (pRow?.id) {
      await ctx.supabase.from('user_comm_attempts').insert({
        id: attemptId,
        user_id: ctx.userId,
        prompt_id: pRow.id,
        audio_url: attempt.audio_url,
        status: 'completed',
        raw_transcript: attempt.raw_transcript,
        corrected_transcript: attempt.corrected_transcript,
        transcript_fixes: attempt.transcript_fixes,
        four_pillar_scores: attempt.four_pillar_scores,
        wpm_pace: attempt.wpm_pace,
        silent_pauses_count: attempt.silent_pauses_count,
        filler_words_detected: attempt.filler_words_detected,
        estimated_cefr: attempt.estimated_cefr,
        estimated_gse: attempt.estimated_gse,
      });
    }

    for (const fix of evalRes.transcriptFixes) {
      const sr = computeCommRuleSrTransition({ isCorrect: false });
      await ctx.supabase.from('user_comm_sr_queue').upsert(
        {
          user_id: ctx.userId,
          rule_tag: fix.ruleTag,
          consecutive_correct: sr.consecutiveCorrect,
          revision_stage: sr.revisionStage,
          next_revision_due: sr.nextRevisionDue,
          last_practiced_at: nowIso,
        },
        { onConflict: 'user_id,rule_tag' }
      );
    }
  }

  return NextResponse.json({
    attempt,
    fillerPer100Words: evalRes.fillerPer100Words,
    queuedRulesCount: evalRes.transcriptFixes.length,
  });
}

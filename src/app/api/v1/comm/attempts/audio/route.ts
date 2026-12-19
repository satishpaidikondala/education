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

  let prompt = COMM_PROMPT_MAP.get(parsed.data.promptId) ?? null;
  let dbPromptUuid: string | null = null;

  if (ctx.mode === 'supabase') {
    let pRow: {
      id: unknown;
      prompt_code: unknown;
      allow_rerecord: unknown;
      model_transcript: unknown;
      key_phrases: unknown;
    } | null = null;
    try {
      const res = await ctx.supabase
        .from('comm_prompts')
        .select('id, prompt_code, allow_rerecord, model_transcript, key_phrases')
        .or(`prompt_code.eq.${parsed.data.promptId},id.eq.${parsed.data.promptId}`)
        .maybeSingle();
      pRow = res.data;
    } catch {
      pRow = null;
    }

    if (pRow) {
      dbPromptUuid = String(pRow.id);
      if (!prompt) {
        prompt = {
          id: String(pRow.id),
          prompt_code: String(pRow.prompt_code),
          week_number: 1,
          mode: 'unstop',
          framework: 'PREP',
          title: String(pRow.prompt_code),
          prompt_text: '',
          prep_time_sec: 15,
          min_speak_sec: 45,
          max_speak_sec: 120,
          allow_rerecord: Boolean(pRow.allow_rerecord),
          weak_transcript: '',
          model_transcript: String(pRow.model_transcript ?? ''),
          key_phrases: Array.isArray(pRow.key_phrases) ? pRow.key_phrases.map(String) : [],
          company_tags: [],
        };
      }
    }
  }

  if (!prompt) {
    return NextResponse.json({ error: 'Speaking prompt not found.' }, { status: 404 });
  }

  const attemptId = parsed.data.attemptId ?? crypto.randomUUID();
  let effectiveTranscript = parsed.data.rawTranscript;

  const aiWorkerUrl = process.env.AI_WORKER_URL?.trim();
  if (
    aiWorkerUrl &&
    parsed.data.audioUrl &&
    /^https?:\/\//i.test(parsed.data.audioUrl)
  ) {
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (process.env.AI_WORKER_SHARED_SECRET?.trim()) {
        headers['x-worker-secret'] = process.env.AI_WORKER_SHARED_SECRET.trim();
      }
      const workerResp = await fetch(`${aiWorkerUrl.replace(/\/$/, '')}/v1/speech/evaluate`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          attempt_id: attemptId,
          user_id: ctx.mode === 'supabase' ? ctx.userId : 'demo-student',
          prompt_id: prompt.prompt_code,
          audio_r2_url: parsed.data.audioUrl,
          duration_sec: parsed.data.durationSec,
        }),
        signal: AbortSignal.timeout(4000),
      });
      if (workerResp.ok) {
        const wJson = (await workerResp.json()) as {
          provider?: string;
          transcript?: string;
        };
        if (wJson.provider === 'deepgram-azure-llm' && wJson.transcript?.trim()) {
          effectiveTranscript = wJson.transcript.trim();
        }
      }
    } catch {
      // Fall back cleanly to deterministic speech evaluator
    }
  }

  const evalRes = evaluateSpeechAttempt({
    rawTranscript: effectiveTranscript,
    durationSec: parsed.data.durationSec,
    silentPausesCount: parsed.data.silentPausesCount,
    referenceText: prompt.allow_rerecord ? undefined : prompt.model_transcript,
    keyPhrases: prompt.key_phrases,
  });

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
    let targetPromptUuid = dbPromptUuid;
    if (!targetPromptUuid) {
      const { data: pRow } = await ctx.supabase
        .from('comm_prompts')
        .select('id')
        .eq('prompt_code', prompt.prompt_code)
        .maybeSingle();
      targetPromptUuid = pRow?.id ? String(pRow.id) : null;
    }

    if (targetPromptUuid) {
      await ctx.supabase.from('user_comm_attempts').insert({
        id: attemptId,
        user_id: ctx.userId,
        prompt_id: targetPromptUuid,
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

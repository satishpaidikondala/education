import { NextResponse } from 'next/server';
import { z } from 'zod';
import { computeCommRuleSrTransition } from '@/lib/comm/spaced-repetition';
import { resolveApiSession } from '@/lib/supabase/api-auth';
import { COMM_DRILL_MAP } from '@/modules/comm/data/drills';
import { loadLocalCommDb, saveLocalCommDb } from '@/modules/comm/store';
import type { CommSrEntry } from '@/modules/comm/types';

const drillSubmitSchema = z.object({
  drillId: z.string().min(1),
  selectedIndex: z.number().int().min(0).max(10),
});

export async function POST(request: Request) {
  const ctx = await resolveApiSession();
  if (ctx.mode === 'error') return ctx.response;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = drillSubmitSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid drill submission.' }, { status: 400 });
  }

  const drill = COMM_DRILL_MAP.get(parsed.data.drillId);
  if (!drill) {
    return NextResponse.json({ error: 'Communication drill not found.' }, { status: 404 });
  }

  const isCorrect = parsed.data.selectedIndex === drill.correct_index;
  const nowIso = new Date().toISOString();

  let updatedSr: CommSrEntry;

  if (ctx.mode === 'local') {
    const db = loadLocalCommDb();
    const prevSr = db.sr_queue[drill.rule_tag];
    const transition = computeCommRuleSrTransition({
      isCorrect,
      prevConsecutive: prevSr?.consecutive_correct ?? 0,
      prevStage: prevSr?.revision_stage ?? 0,
    });

    updatedSr = {
      rule_tag: drill.rule_tag,
      consecutive_correct: transition.consecutiveCorrect,
      revision_stage: transition.revisionStage,
      next_revision_due: transition.nextRevisionDue,
      last_practiced_at: nowIso,
    };

    db.sr_queue[drill.rule_tag] = updatedSr;
    const prevHist = db.drill_history[drill.id];
    db.drill_history[drill.id] = {
      lastCorrect: isCorrect,
      attempts: (prevHist?.attempts ?? 0) + 1,
      lastAt: nowIso,
    };
    saveLocalCommDb(db);
  } else {
    const { data: prevRow } = await ctx.supabase
      .from('user_comm_sr_queue')
      .select('*')
      .eq('user_id', ctx.userId)
      .eq('rule_tag', drill.rule_tag)
      .maybeSingle();

    const transition = computeCommRuleSrTransition({
      isCorrect,
      prevConsecutive: prevRow?.consecutive_correct ?? 0,
      prevStage: prevRow?.revision_stage ?? 0,
    });

    updatedSr = {
      rule_tag: drill.rule_tag,
      consecutive_correct: transition.consecutiveCorrect,
      revision_stage: transition.revisionStage,
      next_revision_due: transition.nextRevisionDue,
      last_practiced_at: nowIso,
    };

    await ctx.supabase.from('user_comm_sr_queue').upsert(
      {
        user_id: ctx.userId,
        rule_tag: drill.rule_tag,
        consecutive_correct: updatedSr.consecutive_correct,
        revision_stage: updatedSr.revision_stage,
        next_revision_due: updatedSr.next_revision_due,
        last_practiced_at: nowIso,
      },
      { onConflict: 'user_id,rule_tag' }
    );
  }

  return NextResponse.json({
    isCorrect,
    correctIndex: drill.correct_index,
    ruleTitle: drill.rule_title,
    ruleExplanationMd: drill.rule_explanation_md,
    optionExplanations: drill.option_explanations,
    audioTranscript: drill.audio_transcript,
    srEntry: updatedSr,
  });
}

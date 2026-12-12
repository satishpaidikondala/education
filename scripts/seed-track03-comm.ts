import { z } from 'zod';
import { COMM_DRILLS } from '../src/modules/comm/data/drills';
import { COMM_PROMPTS } from '../src/modules/comm/data/prompts';

const PromptSeedSchema = z.object({
  id: z.string().min(1),
  prompt_code: z.string().min(1),
  week_number: z.number().int().min(1).max(6),
  mode: z.enum([
    'unstop',
    'versant_part_a',
    'versant_part_b',
    'versant_part_c',
    'versant_part_e',
    'versant_part_f',
  ]),
  framework: z.enum(['STAR', 'PREP', 'DIRECT']),
  title: z.string().min(3),
  prompt_text: z.string().min(10),
  model_transcript: z.string().min(10),
});

const DrillSeedSchema = z.object({
  id: z.string().min(1),
  drill_code: z.string().min(1),
  week_number: z.number().int().min(1).max(6),
  cefr_level: z.enum(['A1', 'A2', 'B1', 'B2']),
  skill_type: z.enum(['grammar', 'vocabulary', 'reading', 'listening']),
  rule_tag: z.string().min(1),
  question_text: z.string().min(5),
  options: z.array(z.string()).min(2),
  correct_index: z.number().int().min(0),
});

async function main() {
  const validPrompts = COMM_PROMPTS.map((p) => PromptSeedSchema.parse(p));
  const validDrills = COMM_DRILLS.map((d) => DrillSeedSchema.parse(d));

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    console.log(
      `Validated ${validPrompts.length} comm prompts and ${validDrills.length} A1-B2 drills cleanly (Supabase env not set, dry-run only).`
    );
    return;
  }

  const { createClient } = await import('@supabase/supabase-js');
  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error: pErr } = await supabase.from('comm_prompts').upsert(
    COMM_PROMPTS.map((p) => ({
      prompt_code: p.prompt_code,
      week_number: p.week_number,
      mode: p.mode,
      framework: p.framework,
      title: p.title,
      prompt_text: p.prompt_text,
      prep_time_sec: p.prep_time_sec,
      min_speak_sec: p.min_speak_sec,
      max_speak_sec: p.max_speak_sec,
      allow_rerecord: p.allow_rerecord,
      weak_transcript: p.weak_transcript,
      model_transcript: p.model_transcript,
      key_phrases: p.key_phrases,
      company_tags: p.company_tags,
    })),
    { onConflict: 'prompt_code' }
  );
  if (pErr) throw pErr;

  const { error: dErr } = await supabase.from('comm_drills').upsert(
    COMM_DRILLS.map((d) => ({
      drill_code: d.drill_code,
      week_number: d.week_number,
      cefr_level: d.cefr_level,
      skill_type: d.skill_type,
      rule_tag: d.rule_tag,
      rule_title: d.rule_title,
      rule_explanation_md: d.rule_explanation_md,
      audio_transcript: d.audio_transcript,
      question_text: d.question_text,
      options: d.options,
      correct_index: d.correct_index,
      option_explanations: d.option_explanations,
    })),
    { onConflict: 'drill_code' }
  );
  if (dErr) throw dErr;

  console.log(
    `Seeded ${validPrompts.length} comm prompts and ${validDrills.length} A1-B2 drills into Supabase.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

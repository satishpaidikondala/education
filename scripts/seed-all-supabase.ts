import fs from 'node:fs';
import path from 'node:path';
import { CURRICULUM_WEEKS } from '../src/modules/dsa/data/curriculum';
import { ALL_PROBLEMS } from '../src/modules/dsa/data/problems';
import { DEFAULT_CAPSTONE_BRIEFS, DEFAULT_JOB_LISTINGS } from '../src/modules/placement/catalog';
import { INTERVIEW_PUZZLES } from '../src/modules/aptitude/data/puzzles';
import { APTITUDE_QUESTIONS } from '../src/modules/aptitude/data/questions';
import { COMM_DRILLS } from '../src/modules/comm/data/drills';
import { COMM_PROMPTS } from '../src/modules/comm/data/prompts';
import { CORE_CS_PROBLEMS } from '../src/modules/core-cs/data/problems';
import { CORE_CS_SQL_SCHEMAS } from '../src/modules/core-cs/data/schemas';
import { ROLE_MILESTONES } from '../src/modules/role-tracks/data/milestones';
import { ROLE_TRACKS } from '../src/modules/role-tracks/data/tracks';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

async function main() {
  loadEnvLocal();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceKey) {
    console.log(
      `Dry-run validated: ${ALL_PROBLEMS.length} DSA, ${DEFAULT_CAPSTONE_BRIEFS.length} capstones, ${DEFAULT_JOB_LISTINGS.length} jobs, ${APTITUDE_QUESTIONS.length} aptitude, ${COMM_PROMPTS.length} comm prompts, ${COMM_DRILLS.length} drills, ${CORE_CS_PROBLEMS.length} core-cs, ${ROLE_MILESTONES.length} role milestones.`
    );
    return;
  }

  const { createClient } = await import('@supabase/supabase-js');
  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Quick preflight check that setup_all_schemas.sql has been applied
  const { error: schemaCheckErr } = await supabase
    .from('dsa_problems')
    .select('id', { count: 'exact', head: true });
  if (schemaCheckErr) {
    throw new Error(
      `Schema tables are not created yet (${schemaCheckErr.message}). Paste and run supabase/setup_all_schemas.sql in Supabase Dashboard -> SQL Editor first.`
    );
  }

  // 1. Track 01: 240 DSA Problems (chunked to keep payload size small)
  const weekThemeByNum = new Map(CURRICULUM_WEEKS.map((w) => [w.week_number, w.theme]));
  const dsaRows = ALL_PROBLEMS.map((p, idx) => ({
    id: p.problem_id,
    week_number: p.week_number,
    topic_title: weekThemeByNum.get(p.week_number) ?? `Week ${p.week_number}`,
    title: p.title,
    difficulty: p.difficulty,
    is_core_120: p.is_must_do,
    is_top_100: p.is_last_minute_100,
    pattern_tag: p.pattern_tag,
    pattern_trigger: p.pattern_trigger,
    visualizer_type: p.visualizer_type,
    statement_md: p.description,
    constraints_md: p.constraints.join('\n'),
    hints: p.hints,
    approaches: p.approaches,
    test_cases: p.test_cases,
    company_tags: p.company_tags,
    interview_followup: p.interview_followup,
    sheet_sources: p.sheet_sources ?? [],
    comparator_mode: p.comparator_mode ?? 'exact',
    function_name: p.function_name,
    signature_meta: p.signature_meta ?? {},
    order_index: idx + 1,
    is_active: true,
  }));

  for (let i = 0; i < dsaRows.length; i += 45) {
    const { error } = await supabase
      .from('dsa_problems')
      .upsert(dsaRows.slice(i, i + 45), { onConflict: 'id' });
    if (error) throw error;
  }
  console.log(`Seeded ${dsaRows.length} DSA problems.`);

  // 2. Capstones & Jobs
  const { error: capErr } = await supabase.from('capstone_briefs').upsert(
    DEFAULT_CAPSTONE_BRIEFS.map((b) => ({
      id: b.id,
      slug: b.slug,
      title: b.title,
      target_role: b.target_role,
      difficulty: b.difficulty,
      estimated_hours: b.estimated_hours,
      requires_live_url: b.requires_live_url,
      tech_stack: b.tech_stack,
      summary: b.summary,
      requirements_md: b.requirements_md,
      specs_md: b.specs_md,
      milestones: b.milestones,
      checklist_items: b.checklist_items,
      is_active: true,
    })),
    { onConflict: 'id' }
  );
  if (capErr) throw capErr;

  const { error: jobErr } = await supabase.from('job_listings').upsert(
    DEFAULT_JOB_LISTINGS.map((j) => ({
      id: j.id,
      company_name: j.company_name,
      role_title: j.role_title,
      required_stack: j.required_stack,
      ctc_lpa_range: j.ctc_lpa_range,
      location: j.location,
      apply_url: j.apply_url,
      min_completion_pct: j.min_completion_pct,
      deadline: j.deadline,
      is_active: true,
    })),
    { onConflict: 'id' }
  );
  if (jobErr) throw jobErr;
  console.log(
    `Seeded ${DEFAULT_CAPSTONE_BRIEFS.length} capstone briefs and ${DEFAULT_JOB_LISTINGS.length} job listings.`
  );

  // 3. Track 02: Aptitude
  const { error: puzErr } = await supabase
    .from('interview_puzzles')
    .upsert(INTERVIEW_PUZZLES, { onConflict: 'puzzle_id' });
  if (puzErr) throw puzErr;

  const { error: aptErr } = await supabase.from('aptitude_questions').upsert(
    APTITUDE_QUESTIONS.map((q) => ({
      question_code: q.question_code,
      week_number: q.week_number,
      category: q.category,
      topic: q.topic,
      difficulty: q.difficulty,
      question_format: q.question_format,
      target_time_sec: q.target_time_sec,
      recognition_cue: q.recognition_cue,
      formula_notes_md: q.formula_notes_md,
      di_passage_or_chart: q.di_passage_or_chart,
      question_text: q.question_text,
      options: q.options,
      correct_answer: q.correct_answer,
      numeric_tolerance: q.numeric_tolerance,
      standard_method_md: q.standard_method_md,
      shortcut_method_md: q.shortcut_method_md,
      company_tags: q.company_tags,
      related_interview_puzzle_id: q.related_interview_puzzle_id,
    })),
    { onConflict: 'question_code' }
  );
  if (aptErr) throw aptErr;
  console.log(
    `Seeded ${APTITUDE_QUESTIONS.length} aptitude questions and ${INTERVIEW_PUZZLES.length} puzzles.`
  );

  // 4. Track 03: Communication
  const { error: cpErr } = await supabase.from('comm_prompts').upsert(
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
  if (cpErr) throw cpErr;

  const { error: cdErr } = await supabase.from('comm_drills').upsert(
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
  if (cdErr) throw cdErr;
  console.log(`Seeded ${COMM_PROMPTS.length} comm prompts and ${COMM_DRILLS.length} drills.`);

  // 5. Track 04: Core CS & SQL
  const { error: csSchemaErr } = await supabase.from('core_cs_sql_schemas').upsert(
    CORE_CS_SQL_SCHEMAS.map((s) => ({
      schema_seed_id: s.schema_seed_id,
      title: s.title,
      description: s.description,
      er_diagram_mermaid: s.er_diagram_mermaid,
      ddl_sql: s.ddl_sql,
      seed_dml_sql: JSON.stringify(s.sample_dataset),
      edge_case_seed_sql: JSON.stringify(s.edge_case_dataset),
    })),
    { onConflict: 'schema_seed_id' }
  );
  if (csSchemaErr) throw csSchemaErr;

  const { error: csProbErr } = await supabase.from('core_cs_problems').upsert(
    CORE_CS_PROBLEMS.map((p) => ({
      problem_id: p.problem_id,
      week_number: p.week_number,
      domain: p.domain,
      pillar_id: p.pillar_id ?? null,
      progression_level: p.progression_level ?? 'Foundation',
      benchmark_source_style: p.benchmark_source_style,
      topic: p.topic,
      difficulty: p.difficulty,
      sandbox_type: p.sandbox_type,
      supported_dialects: p.supported_dialects,
      show_side_by_side_diff: p.show_side_by_side_diff,
      interview_hook: p.interview_hook,
      real_world_analogy: p.real_world_analogy ?? null,
      concept_explanation_md: p.concept_explanation_md ?? null,
      concept_diagram: p.concept_diagram ?? null,
      key_terms: p.key_terms ?? [],
      worked_example_md: p.worked_example_md ?? null,
      common_mistakes: p.common_mistakes ?? [],
      lmn_summary_md: p.lmn_summary_md,
      schema_seed_id: p.schema_seed_id,
      prompt_text: p.prompt_text,
      starter_payload: p.starter_payload,
      validation_payload: p.validation_payload,
      hints: p.hints,
      approaches: p.approaches,
      company_tags: p.company_tags,
      interview_followup: p.interview_followup,
    })),
    { onConflict: 'problem_id' }
  );
  if (csProbErr) throw csProbErr;
  console.log(
    `Seeded ${CORE_CS_SQL_SCHEMAS.length} SQL schemas and ${CORE_CS_PROBLEMS.length} Core CS problems.`
  );

  // 6. Track 05: Role Specializations
  const { error: rtErr } = await supabase.from('role_tracks').upsert(
    ROLE_TRACKS.map((t) => ({
      track_id: t.track_id,
      role_slug: t.role_slug,
      title: t.title,
      target_roles: t.target_roles,
      demo_layer_requirement: t.demo_layer_requirement,
      duration_weeks: t.duration_weeks,
      rollout_wave: t.rollout_wave,
      capstone_briefs: t.capstone_briefs,
    })),
    { onConflict: 'track_id' }
  );
  if (rtErr) throw rtErr;

  const { error: rmErr } = await supabase.from('role_milestones').upsert(
    ROLE_MILESTONES.map((m) => ({
      milestone_id: m.milestone_id,
      track_id: m.track_id,
      week_number: m.week_number,
      title: m.title,
      milestone_type: m.milestone_type,
      interview_pitch: m.interview_pitch,
      architecture_mermaid: m.architecture_mermaid,
      api_or_schema_spec: m.api_or_schema_spec,
      walkthrough_diff: m.walkthrough_diff,
      acceptance_checklist: m.acceptance_checklist,
      hints: m.hints,
      grill_questions: m.grill_questions,
      company_tags: m.company_tags,
    })),
    { onConflict: 'milestone_id' }
  );
  if (rmErr) throw rmErr;
  console.log(
    `Seeded ${ROLE_TRACKS.length} role tracks and ${ROLE_MILESTONES.length} weekly milestones.`
  );
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});

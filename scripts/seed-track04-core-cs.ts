import { z } from 'zod';
import { CORE_CS_LMN_SHEETS } from '../src/modules/core-cs/data/lmnSheets';
import { CORE_CS_PILLARS } from '../src/modules/core-cs/data/pillars';
import { CORE_CS_PROBLEMS } from '../src/modules/core-cs/data/problems';
import { CORE_CS_SQL_SCHEMAS } from '../src/modules/core-cs/data/schemas';
import { CORE_CS_WEEKS } from '../src/modules/core-cs/data/weeks';

const SchemaSeedValidator = z.object({
  schema_seed_id: z.string().min(1),
  title: z.string().min(3),
  ddl_sql: z.string().min(10),
});

const PillarSeedValidator = z.object({
  id: z.enum(['dbms', 'cn', 'os', 'git', 'system-design', 'oops']),
  domain: z.enum(['DBMS', 'CN', 'OS', 'Git', 'System Design', 'OOPs']),
  title: z.string().min(3),
});

const LmnSheetValidator = z.object({
  id: z.enum(['lmn-dbms', 'lmn-cn', 'lmn-os', 'lmn-git', 'lmn-system-design', 'lmn-oops']),
  pillar_id: z.enum(['dbms', 'cn', 'os', 'git', 'system-design', 'oops']),
  markdown: z.string().min(50),
});

const ProblemSeedValidator = z.object({
  problem_id: z.string().min(1),
  week_number: z.number().int().min(1).max(6),
  domain: z.enum(['DBMS', 'CN', 'OS', 'Git', 'System Design', 'OOPs']),
  pillar_id: z.enum(['dbms', 'cn', 'os', 'git', 'system-design', 'oops']),
  progression_level: z.enum(['Foundation', 'Core', 'Interview / Advanced']),
  sandbox_type: z.enum([
    'multi_engine_sql',
    'judge0_oops',
    'git_dag_cli',
    'scenario_drill',
  ]),
  interview_hook: z.string().min(5),
  concept_explanation_md: z.string().min(20),
  worked_example_md: z.string().min(15),
  prompt_text: z.string().min(10),
});

async function main() {
  const validPillars = CORE_CS_PILLARS.map((p) => PillarSeedValidator.parse(p));
  const validWeeks = CORE_CS_WEEKS;
  const validLmnSheets = CORE_CS_LMN_SHEETS.map((s) => LmnSheetValidator.parse(s));
  const validSchemas = CORE_CS_SQL_SCHEMAS.map((s) => SchemaSeedValidator.parse(s));
  const validProblems = CORE_CS_PROBLEMS.map((p) => ProblemSeedValidator.parse(p));

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    console.log(
      `Validated ${validPillars.length} pillars, ${validWeeks.length} weeks, ${validLmnSheets.length} LMN handbooks, ${validSchemas.length} SQL schemas, and ${validProblems.length} Core CS problems cleanly (Supabase env not set, dry-run only).`
    );
    return;
  }

  const { createClient } = await import('@supabase/supabase-js');
  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error: sErr } = await supabase.from('core_cs_sql_schemas').upsert(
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
  if (sErr) throw sErr;

  const { error: pErr } = await supabase.from('core_cs_problems').upsert(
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
  if (pErr) throw pErr;

  console.log(
    `Seeded ${validSchemas.length} SQL schemas and ${validProblems.length} Core CS problems into Supabase.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

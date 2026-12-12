-- Track 04: Core CS Fundamentals, Live SQL & Engineering Hygiene (Self-Paced 4-Tab Architecture)

-- 1. Pre-seeded SQL Relational Schemas (E-Commerce, EdTech, Banking, HR Payroll)
CREATE TABLE IF NOT EXISTS public.core_cs_sql_schemas (
  schema_seed_id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  er_diagram_mermaid TEXT,
  ddl_sql TEXT NOT NULL,
  seed_dml_sql TEXT NOT NULL,
  edge_case_seed_sql TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Unified Track 04 Problem, Lab & Git Level Bank
CREATE TABLE IF NOT EXISTS public.core_cs_problems (
  problem_id TEXT PRIMARY KEY,
  week_number INT NOT NULL CHECK (week_number BETWEEN 1 AND 6),
  domain TEXT NOT NULL CHECK (domain IN ('OOPs', 'DBMS', 'SQL', 'OS', 'CN', 'Git')),
  benchmark_source_style TEXT NOT NULL,
  topic TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Moderate', 'Difficult')),
  sandbox_type TEXT NOT NULL CHECK (
    sandbox_type IN ('multi_engine_sql', 'judge0_oops', 'git_dag_cli', 'scenario_drill')
  ),
  supported_dialects TEXT[] DEFAULT ARRAY['sqlite', 'postgresql', 'mysql'],
  show_side_by_side_diff BOOLEAN DEFAULT TRUE,
  interview_hook TEXT NOT NULL,
  lmn_summary_md TEXT,
  schema_seed_id TEXT REFERENCES public.core_cs_sql_schemas(schema_seed_id),
  prompt_text TEXT NOT NULL,
  starter_payload JSONB DEFAULT '{}'::jsonb,
  validation_payload JSONB NOT NULL,
  hints JSONB DEFAULT '[]'::jsonb,
  approaches JSONB DEFAULT '{}'::jsonb,
  company_tags TEXT[] DEFAULT '{}',
  interview_followup TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Student Progress, Notes & 3/7/14-Day Spaced Repetition Telemetry
CREATE TABLE IF NOT EXISTS public.user_core_cs_progress (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  problem_id TEXT REFERENCES public.core_cs_problems(problem_id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'unsolved' CHECK (
    status IN ('unsolved', 'passed_with_hint', 'mastered', 'needs_revision')
  ),
  dialect_or_lang_used TEXT,
  hints_used INT DEFAULT 0,
  attempts_count INT DEFAULT 0,
  revision_stage INT DEFAULT 0 CHECK (revision_stage BETWEEN 0 AND 3),
  submitted_code_or_query TEXT,
  last_execution_meta JSONB DEFAULT '{}'::jsonb,
  passed_edge_cases BOOLEAN DEFAULT FALSE,
  personal_notes TEXT,
  last_attempted_at TIMESTAMPTZ DEFAULT NOW(),
  next_revision_due TIMESTAMPTZ,
  PRIMARY KEY (user_id, problem_id)
);

CREATE INDEX IF NOT EXISTS idx_core_cs_week_domain
  ON public.core_cs_problems(week_number, domain);

CREATE INDEX IF NOT EXISTS idx_user_core_cs_sr_due
  ON public.user_core_cs_progress(user_id, next_revision_due)
  WHERE next_revision_due IS NOT NULL;

-- 4. Row-Level Security (Strict 2-Role: Student vs. Admin)
ALTER TABLE public.core_cs_sql_schemas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.core_cs_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_core_cs_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read SQL schemas" ON public.core_cs_sql_schemas;
CREATE POLICY "Public read SQL schemas"
  ON public.core_cs_sql_schemas FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins manage SQL schemas" ON public.core_cs_sql_schemas;
CREATE POLICY "Admins manage SQL schemas"
  ON public.core_cs_sql_schemas FOR ALL TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Public read Core CS problems" ON public.core_cs_problems;
CREATE POLICY "Public read Core CS problems"
  ON public.core_cs_problems FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins manage Core CS problems" ON public.core_cs_problems;
CREATE POLICY "Admins manage Core CS problems"
  ON public.core_cs_problems FOR ALL TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Students manage own Core CS progress" ON public.user_core_cs_progress;
CREATE POLICY "Students manage own Core CS progress"
  ON public.user_core_cs_progress FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

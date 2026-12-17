-- Migration 014: Track 04 Six Canonical Core CS Pillars (DBMS, CN, OS, Git, System Design, OOPs)
-- Consolidates legacy 'SQL' domain under 'DBMS' and introduces 'System Design' + progression tiers.

UPDATE public.core_cs_problems
SET domain = 'DBMS'
WHERE domain = 'SQL';

ALTER TABLE public.core_cs_problems
  DROP CONSTRAINT IF EXISTS core_cs_problems_domain_check;

ALTER TABLE public.core_cs_problems
  ADD CONSTRAINT core_cs_problems_domain_check
  CHECK (domain IN ('DBMS', 'CN', 'OS', 'Git', 'System Design', 'OOPs'));

ALTER TABLE public.core_cs_problems
  ADD COLUMN IF NOT EXISTS pillar_id TEXT,
  ADD COLUMN IF NOT EXISTS progression_level TEXT DEFAULT 'Foundation'
    CHECK (progression_level IN ('Foundation', 'Core', 'Interview / Advanced')),
  ADD COLUMN IF NOT EXISTS real_world_analogy TEXT,
  ADD COLUMN IF NOT EXISTS concept_explanation_md TEXT,
  ADD COLUMN IF NOT EXISTS concept_diagram TEXT,
  ADD COLUMN IF NOT EXISTS key_terms JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS worked_example_md TEXT,
  ADD COLUMN IF NOT EXISTS common_mistakes JSONB DEFAULT '[]'::jsonb;

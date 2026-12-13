-- Migration 013: Track 01 Multi-Reference Sheet Tags, Comparators & Harness Signature Metadata

ALTER TABLE public.dsa_problems
  ADD COLUMN IF NOT EXISTS sheet_sources TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS comparator_mode VARCHAR(32) NOT NULL DEFAULT 'exact',
  ADD COLUMN IF NOT EXISTS function_name VARCHAR(80),
  ADD COLUMN IF NOT EXISTS signature_meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS order_index INT NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_dsa_problems_sheets
  ON public.dsa_problems USING GIN (sheet_sources);

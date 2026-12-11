-- Migration 006: Module D Capstone Briefs Metadata & Automated Audit Reports

ALTER TABLE capstone_briefs
  ADD COLUMN IF NOT EXISTS slug VARCHAR(120),
  ADD COLUMN IF NOT EXISTS estimated_hours INT NOT NULL DEFAULT 25,
  ADD COLUMN IF NOT EXISTS requires_live_url BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS tech_stack TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS specs_md TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS milestones JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE UNIQUE INDEX IF NOT EXISTS idx_capstone_briefs_slug
  ON capstone_briefs (slug)
  WHERE slug IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_capstone_briefs_role
  ON capstone_briefs (target_role)
  WHERE is_active = TRUE;

ALTER TABLE user_capstone_submissions
  ADD COLUMN IF NOT EXISTS status VARCHAR(24) NOT NULL DEFAULT 'in_progress',
  ADD COLUMN IF NOT EXISTS audit_report JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_user_capstones_verified
  ON user_capstone_submissions (user_id)
  WHERE status = 'verified';

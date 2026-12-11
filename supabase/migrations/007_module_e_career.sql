-- Migration 007: Module E Career Readiness, Mock Assessments, STAR Drafts & Job Tracking

CREATE TABLE IF NOT EXISTS user_career_readiness (
  user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  checklist_completed TEXT[] NOT NULL DEFAULT '{}',
  hr_star_drafts JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS placement_mock_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(160) NOT NULL,
  target_tier VARCHAR(60) NOT NULL,
  duration_minutes INT NOT NULL DEFAULT 75,
  mcq_questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  coding_problem_ids VARCHAR(64)[] NOT NULL DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_mock_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  mock_id VARCHAR(80) NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  submitted_at TIMESTAMPTZ,
  time_taken_sec INT,
  mcq_score INT DEFAULT 0,
  mcq_total INT DEFAULT 0,
  coding_score INT DEFAULT 0,
  coding_total INT DEFAULT 0,
  total_percentage NUMERIC(5,2) DEFAULT 0,
  detailed_report JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_user_mock_attempts_user
  ON user_mock_attempts (user_id, submitted_at DESC);

ALTER TABLE job_listings
  ADD COLUMN IF NOT EXISTS target_role VARCHAR(80);

CREATE INDEX IF NOT EXISTS idx_job_listings_active
  ON job_listings (is_active, deadline ASC);

CREATE TABLE IF NOT EXISTS user_job_applications (
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES job_listings(id) ON DELETE CASCADE,
  status VARCHAR(24) NOT NULL DEFAULT 'saved'
    CHECK (status IN ('saved', 'applied', 'interviewing', 'rejected', 'offer')),
  applied_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, job_id)
);

ALTER TABLE user_career_readiness ENABLE ROW LEVEL SECURITY;
ALTER TABLE placement_mock_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_mock_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_job_applications ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'user_career_readiness' AND policyname = 'Career readiness: student manage own or admin'
  ) THEN
    CREATE POLICY "Career readiness: student manage own or admin" ON user_career_readiness
      FOR ALL USING (auth.uid() = user_id OR public.is_admin());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'placement_mock_tests' AND policyname = 'Mock tests: authenticated read active'
  ) THEN
    CREATE POLICY "Mock tests: authenticated read active" ON placement_mock_tests
      FOR SELECT TO authenticated USING (is_active = TRUE OR public.is_admin());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'placement_mock_tests' AND policyname = 'Mock tests: admin manage'
  ) THEN
    CREATE POLICY "Mock tests: admin manage" ON placement_mock_tests
      FOR ALL USING (public.is_admin());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'user_mock_attempts' AND policyname = 'Mock attempts: student manage own or admin'
  ) THEN
    CREATE POLICY "Mock attempts: student manage own or admin" ON user_mock_attempts
      FOR ALL USING (auth.uid() = user_id OR public.is_admin());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'user_job_applications' AND policyname = 'Job applications: student manage own or admin'
  ) THEN
    CREATE POLICY "Job applications: student manage own or admin" ON user_job_applications
      FOR ALL USING (auth.uid() = user_id OR public.is_admin());
  END IF;
END $$;

-- Migration 0001: Initial Core Schema across Modules 1–6 (PostgreSQL 16 / Supabase)
-- Includes enums, tables, indexes for spaced repetition & mentor queue, and Row-Level Security (RLS).

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE user_role AS ENUM ('student', 'mentor', 'admin');
CREATE TYPE target_tier AS ENUM ('core_100', 'product_pro_180');
CREATE TYPE problem_status AS ENUM ('unsolved', 'solved_with_hint', 'solved_independently', 'needs_revision');
CREATE TYPE track_code AS ENUM ('track_01_dsa', 'track_02_aptitude', 'track_03_english', 'track_04_cs_sql_git', 'track_05_capstones');
CREATE TYPE doubt_status AS ENUM ('queued', 'in_class', 'reviewed');

-- Module 1: Onboarding & Cohorts
CREATE TABLE cohorts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  start_date DATE NOT NULL,
  weekend_session_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE users (
  id UUID PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'student',
  cohort_id UUID REFERENCES cohorts(id),
  target_tier target_tier NOT NULL DEFAULT 'product_pro_180',
  streak_days INT NOT NULL DEFAULT 0,
  last_active_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Module 2: Curriculum & Spaced Repetition
CREATE TABLE curriculum_problems (
  problem_id TEXT PRIMARY KEY,
  track track_code NOT NULL DEFAULT 'track_01_dsa',
  week_number INT NOT NULL,
  title TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  is_must_do BOOLEAN NOT NULL DEFAULT TRUE,
  is_last_minute_100 BOOLEAN NOT NULL DEFAULT FALSE,
  pattern_tag TEXT NOT NULL,
  pattern_trigger TEXT NOT NULL,
  visualizer_type TEXT NOT NULL,
  approaches_json JSONB NOT NULL,
  hints_json JSONB NOT NULL,
  test_cases_json JSONB NOT NULL,
  company_tags TEXT[] NOT NULL DEFAULT '{}',
  interview_followup TEXT NOT NULL
);

CREATE INDEX idx_problems_track_week ON curriculum_problems (track, week_number);
CREATE INDEX idx_problems_lm100 ON curriculum_problems (is_last_minute_100) WHERE is_last_minute_100 = TRUE;

CREATE TABLE user_problem_progress (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  problem_id TEXT NOT NULL REFERENCES curriculum_problems(problem_id) ON DELETE CASCADE,
  status problem_status NOT NULL DEFAULT 'unsolved',
  hints_used INT NOT NULL DEFAULT 0,
  time_taken_sec INT NOT NULL DEFAULT 0,
  language TEXT NOT NULL DEFAULT 'python',
  revision_stage INT NOT NULL DEFAULT 0,
  next_revision_due TIMESTAMPTZ,
  flagged_for_mentor BOOLEAN NOT NULL DEFAULT FALSE,
  saved_code_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  last_attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, problem_id)
);

CREATE INDEX idx_progress_spaced_rep
  ON user_problem_progress (user_id, next_revision_due)
  WHERE status IN ('solved_with_hint', 'needs_revision');

CREATE TABLE submission_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  problem_id TEXT NOT NULL REFERENCES curriculum_problems(problem_id) ON DELETE CASCADE,
  track track_code NOT NULL DEFAULT 'track_01_dsa',
  language TEXT NOT NULL,
  code_or_payload TEXT NOT NULL,
  verdict TEXT NOT NULL,
  error_root_cause TEXT,
  runtime_ms INT,
  memory_kb INT,
  telemetry_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_attempts_user_problem ON submission_attempts (user_id, problem_id, created_at DESC);

-- Module 3: Pre-Class Doubt Queue + Realtime Upvotes
CREATE TABLE mentor_doubts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cohort_id UUID REFERENCES cohorts(id),
  problem_id TEXT NOT NULL REFERENCES curriculum_problems(problem_id) ON DELETE CASCADE,
  track track_code NOT NULL DEFAULT 'track_01_dsa',
  context_snapshot_json JSONB NOT NULL,
  student_note TEXT NOT NULL,
  upvote_count INT NOT NULL DEFAULT 1,
  status doubt_status NOT NULL DEFAULT 'queued',
  mentor_reply TEXT,
  resolved_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_doubts_cohort_status ON mentor_doubts (cohort_id, status, upvote_count DESC);

CREATE TABLE mentor_doubt_upvotes (
  doubt_id UUID NOT NULL REFERENCES mentor_doubts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (doubt_id, user_id)
);

-- Module 4: Capstones
CREATE TABLE capstone_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_track TEXT NOT NULL,
  github_repo_url TEXT NOT NULL,
  live_demo_url TEXT,
  ci_status TEXT NOT NULL DEFAULT 'pending',
  rubric_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Module 5: Career & Mock Interviews
CREATE TABLE mock_interviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mentor_id UUID REFERENCES users(id),
  cal_booking_uid TEXT,
  meeting_room_url TEXT,
  scheduled_at TIMESTAMPTZ NOT NULL,
  scorecard_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'scheduled'
);

-- Module 6: Razorpay Payments
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  razorpay_order_id TEXT NOT NULL UNIQUE,
  razorpay_payment_id TEXT,
  amount_paise INT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL DEFAULT 'created',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Supabase Row-Level Security (RLS) Baseline
-- ============================================================
ALTER TABLE user_problem_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE submission_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE mentor_doubts ENABLE ROW LEVEL SECURITY;
ALTER TABLE capstone_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "students_own_progress"
  ON user_problem_progress FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "students_own_attempts"
  ON submission_attempts FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "cohort_read_doubts"
  ON mentor_doubts FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (SELECT 1 FROM users u WHERE u.id = auth.uid() AND (u.role IN ('mentor', 'admin') OR u.cohort_id = mentor_doubts.cohort_id))
  );

CREATE POLICY "students_create_own_doubts"
  ON mentor_doubts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "mentors_resolve_doubts"
  ON mentor_doubts FOR UPDATE
  USING (EXISTS (SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role IN ('mentor', 'admin')));

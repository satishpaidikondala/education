-- ============================================================================
-- PlacementPrep Unified Idempotent Database Schema Setup (001 + 002 + 004..012)
-- Paste and Run once in Supabase Dashboard -> SQL Editor.
-- After running this, execute `npm run db:seed` locally to populate all tracks.
-- ============================================================================

-- >>> BEGIN 001_core_platform_schema.sql <<<
-- Core Platform Schema: Auth, 2-Role RBAC, Onboarding, Track 01 (DSA), Capstones & Jobs
-- Run in Supabase SQL Editor or via `supabase db push`

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Strict 2-Role Enum & Core Profiles
DO $$ BEGIN CREATE TYPE user_role AS ENUM ('student', 'admin'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(180) UNIQUE NOT NULL,
  role user_role NOT NULL DEFAULT 'student',
  avatar_url TEXT,
  onboarding_completed BOOLEAN NOT NULL DEFAULT TRUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Student Academic, Diagnostic & Pacing Table
CREATE TABLE IF NOT EXISTS student_profiles (
  user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  college_name VARCHAR(180) NOT NULL,
  graduation_year INT NOT NULL CHECK (graduation_year BETWEEN 2020 AND 2032),
  skill_level VARCHAR(24) NOT NULL DEFAULT 'beginner',      -- 'beginner' | 'intermediate' | 'advanced'
  target_role VARCHAR(80) NOT NULL,                         -- 'SDE-1 (Product / Core)' | 'Full-Stack Web' | ...
  weekly_study_hours INT NOT NULL DEFAULT 15 CHECK (weekly_study_hours BETWEEN 1 AND 80),
  pace_tier VARCHAR(32) NOT NULL DEFAULT 'standard',      -- 'foundation' | 'standard' | 'accelerated'
  daily_problem_target INT NOT NULL DEFAULT 2,
  diagnostic_score INT NOT NULL DEFAULT 0 CHECK (diagnostic_score BETWEEN 0 AND 12),
  diagnostic_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb, -- { "logic": 3, "complexity": 2, "core_cs": 3 }
  daily_streak INT NOT NULL DEFAULT 0,
  last_solved_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Track 01 (DSA) Problems Bank (Managed by Seed & Admin CMS)
CREATE TABLE IF NOT EXISTS dsa_problems (
  id VARCHAR(64) PRIMARY KEY,                      -- e.g., 'dsa-sw-01'
  week_number INT NOT NULL CHECK (week_number BETWEEN 1 AND 12),
  topic_title VARCHAR(120) NOT NULL,
  title VARCHAR(200) NOT NULL,
  difficulty VARCHAR(16) NOT NULL,                 -- 'Easy' | 'Medium' | 'Hard'
  is_core_120 BOOLEAN NOT NULL DEFAULT TRUE,
  is_top_100 BOOLEAN NOT NULL DEFAULT FALSE,
  pattern_tag VARCHAR(100) NOT NULL,
  pattern_trigger TEXT NOT NULL,
  visualizer_type VARCHAR(64),
  statement_md TEXT NOT NULL,
  constraints_md TEXT,
  hints JSONB NOT NULL DEFAULT '[]'::jsonb,
  approaches JSONB NOT NULL DEFAULT '{}'::jsonb,
  test_cases JSONB NOT NULL DEFAULT '[]'::jsonb,
  company_tags TEXT[] DEFAULT '{}',
  interview_followup TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Student Track 01 Progress, Spaced Repetition & Notes
CREATE TABLE IF NOT EXISTS user_dsa_progress (
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  problem_id VARCHAR(64) NOT NULL REFERENCES dsa_problems(id) ON DELETE CASCADE,
  status VARCHAR(24) NOT NULL DEFAULT 'todo',      -- 'todo' | 'with_hint' | 'solved'
  hints_used INT NOT NULL DEFAULT 0,
  revision_stage INT NOT NULL DEFAULT 0,           -- 0 = none, 1 = 3d, 2 = 7d, 3 = 21d
  attempts_count INT NOT NULL DEFAULT 0,
  last_language VARCHAR(16) DEFAULT 'cpp',
  saved_code TEXT,
  personal_notes TEXT,
  last_error_tag VARCHAR(40),
  next_revision_due TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, problem_id)
);

-- 5. Capstone Briefs & Student Submissions
CREATE TABLE IF NOT EXISTS capstone_briefs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(160) NOT NULL,
  target_role VARCHAR(80) NOT NULL,
  difficulty VARCHAR(24) DEFAULT 'Intermediate',
  summary TEXT NOT NULL,
  requirements_md TEXT NOT NULL,
  checklist_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_capstone_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  brief_id UUID NOT NULL REFERENCES capstone_briefs(id) ON DELETE CASCADE,
  github_repo_url TEXT NOT NULL,
  live_demo_url TEXT,
  repo_verified BOOLEAN NOT NULL DEFAULT FALSE,
  live_url_verified BOOLEAN NOT NULL DEFAULT FALSE,
  checklist_completed JSONB NOT NULL DEFAULT '[]'::jsonb,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, brief_id)
);

-- 6. Milestone-Gated Job & Referral Listings
CREATE TABLE IF NOT EXISTS job_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name VARCHAR(120) NOT NULL,
  role_title VARCHAR(120) NOT NULL,
  required_stack TEXT[] DEFAULT '{}',
  ctc_lpa_range VARCHAR(50),
  location VARCHAR(100),
  apply_url TEXT NOT NULL,
  min_completion_pct INT NOT NULL DEFAULT 75,
  deadline DATE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create profile on Supabase Auth signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role, avatar_url, onboarding_completed)
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      NEW.raw_user_meta_data->>'name',
      split_part(NEW.email, '@', 1)
    ),
    NEW.email,
    COALESCE((NEW.raw_app_meta_data->>'role')::user_role, 'student'),
    NEW.raw_user_meta_data->>'avatar_url',
    TRUE
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.student_profiles (user_id, college_name, graduation_year, target_role)
  VALUES (NEW.id, 'Not specified', 2026, 'SDE-1 (Product / Core)')
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Enable RLS across all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE dsa_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_dsa_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE capstone_briefs ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_capstone_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_listings ENABLE ROW LEVEL SECURITY;

-- Helper function checking admin role from JWT app_metadata
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT COALESCE((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', FALSE);
$$ LANGUAGE sql STABLE;

-- Policies: Users manage own rows; Admins manage everything
DROP POLICY IF EXISTS "Users read own profile or admin reads all" ON profiles;
CREATE POLICY "Users read own profile or admin reads all" ON profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());
DROP POLICY IF EXISTS "Users update own profile or admin updates all" ON profiles;
CREATE POLICY "Users update own profile or admin updates all" ON profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Students manage own student_profile" ON student_profiles;
CREATE POLICY "Students manage own student_profile" ON student_profiles
  FOR ALL USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Authenticated users read active problems" ON dsa_problems;
CREATE POLICY "Authenticated users read active problems" ON dsa_problems
  FOR SELECT TO authenticated USING (TRUE);
DROP POLICY IF EXISTS "Admins manage problems" ON dsa_problems;
CREATE POLICY "Admins manage problems" ON dsa_problems
  FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "Students manage own dsa progress" ON user_dsa_progress;
CREATE POLICY "Students manage own dsa progress" ON user_dsa_progress
  FOR ALL USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Authenticated read active briefs" ON capstone_briefs;
CREATE POLICY "Authenticated read active briefs" ON capstone_briefs
  FOR SELECT TO authenticated USING (is_active = TRUE OR public.is_admin());
DROP POLICY IF EXISTS "Admins manage briefs" ON capstone_briefs;
CREATE POLICY "Admins manage briefs" ON capstone_briefs
  FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "Students manage own submissions" ON user_capstone_submissions;
CREATE POLICY "Students manage own submissions" ON user_capstone_submissions
  FOR ALL USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Authenticated read active jobs" ON job_listings;
CREATE POLICY "Authenticated read active jobs" ON job_listings
  FOR SELECT TO authenticated USING (is_active = TRUE OR public.is_admin());
DROP POLICY IF EXISTS "Admins manage jobs" ON job_listings;
CREATE POLICY "Admins manage jobs" ON job_listings
  FOR ALL USING (public.is_admin());
-- <<< END 001_core_platform_schema.sql >>>

-- >>> BEGIN 002_track01_mentor_and_sync.sql <<<
-- Migration 002: Track 01 4-State Sync, Lesson Progress & Cohort Mentor Doubts

-- 1. Extend student_profiles with per-lesson completion telemetry
ALTER TABLE student_profiles
  ADD COLUMN IF NOT EXISTS lesson_progress JSONB NOT NULL DEFAULT '{}'::jsonb;

-- 2. Align user_dsa_progress with the 4-state model & timing telemetry
ALTER TABLE user_dsa_progress
  ALTER COLUMN status SET DEFAULT 'unsolved';

ALTER TABLE user_dsa_progress
  ADD COLUMN IF NOT EXISTS time_taken_sec INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS flagged_for_mentor BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS saved_code_json JSONB NOT NULL DEFAULT '{}'::jsonb;

-- Note: dsa_problems foreign key is relaxed on mentor_doubts so seeded curriculum IDs
-- work cleanly before seeding the dsa_problems catalog table.
CREATE TABLE IF NOT EXISTS mentor_doubts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  problem_id VARCHAR(64) NOT NULL,
  problem_title VARCHAR(200) NOT NULL,
  week_number INT NOT NULL CHECK (week_number BETWEEN 1 AND 12),
  language VARCHAR(24) NOT NULL DEFAULT 'python',
  code_snapshot TEXT NOT NULL DEFAULT '',
  failing_test_case TEXT,
  error_output TEXT,
  error_tag VARCHAR(40),
  student_note TEXT NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'queued', -- 'queued' | 'in_class' | 'reviewed'
  upvotes INT NOT NULL DEFAULT 1,
  mentor_reply TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS mentor_doubt_upvotes (
  doubt_id UUID NOT NULL REFERENCES mentor_doubts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (doubt_id, user_id)
);

-- Atomic RPC helper for peer upvoting without race conditions
CREATE OR REPLACE FUNCTION public.increment_doubt_upvote(target_doubt_id UUID)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  problem_id VARCHAR,
  problem_title VARCHAR,
  week_number INT,
  language VARCHAR,
  code_snapshot TEXT,
  failing_test_case TEXT,
  error_output TEXT,
  error_tag VARCHAR,
  student_note TEXT,
  status VARCHAR,
  upvotes INT,
  mentor_reply TEXT,
  created_at TIMESTAMPTZ,
  reviewed_at TIMESTAMPTZ
) AS $$
BEGIN
  INSERT INTO mentor_doubt_upvotes (doubt_id, user_id)
  VALUES (target_doubt_id, auth.uid())
  ON CONFLICT DO NOTHING;

  RETURN QUERY
  UPDATE mentor_doubts m
  SET upvotes = GREATEST(1, (SELECT COUNT(*)::int FROM mentor_doubt_upvotes u WHERE u.doubt_id = target_doubt_id))
  WHERE m.id = target_doubt_id
  RETURNING
    m.id, m.user_id, m.problem_id, m.problem_title, m.week_number,
    m.language, m.code_snapshot, m.failing_test_case, m.error_output,
    m.error_tag, m.student_note, m.status, m.upvotes, m.mentor_reply,
    m.created_at, m.reviewed_at;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- RLS Policies
ALTER TABLE mentor_doubts ENABLE ROW LEVEL SECURITY;
ALTER TABLE mentor_doubt_upvotes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated read cohort mentor doubts" ON mentor_doubts;
CREATE POLICY "Authenticated read cohort mentor doubts" ON mentor_doubts
  FOR SELECT TO authenticated USING (TRUE);

DROP POLICY IF EXISTS "Students create own mentor doubts" ON mentor_doubts;
CREATE POLICY "Students create own mentor doubts" ON mentor_doubts
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins resolve mentor doubts" ON mentor_doubts;
CREATE POLICY "Admins resolve mentor doubts" ON mentor_doubts
  FOR UPDATE USING (public.is_admin());

DROP POLICY IF EXISTS "Authenticated read upvotes" ON mentor_doubt_upvotes;
CREATE POLICY "Authenticated read upvotes" ON mentor_doubt_upvotes
  FOR SELECT TO authenticated USING (TRUE);

DROP POLICY IF EXISTS "Students cast own upvotes" ON mentor_doubt_upvotes;
CREATE POLICY "Students cast own upvotes" ON mentor_doubt_upvotes
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
-- <<< END 002_track01_mentor_and_sync.sql >>>

-- >>> BEGIN 004_module_b_dashboard.sql <<<
-- Migration 004: Module B Dashboard Performance Indexes & Single-Call Summary RPC

CREATE INDEX IF NOT EXISTS idx_user_dsa_progress_revision
  ON user_dsa_progress (user_id, next_revision_due)
  WHERE status IN ('with_hint', 'revisit', 'solved_with_hint', 'needs_revision')
    AND next_revision_due IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_user_dsa_progress_updated
  ON user_dsa_progress (user_id, updated_at DESC);

CREATE OR REPLACE FUNCTION public.get_student_dashboard_summary(p_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result JSONB;
BEGIN
  IF auth.uid() <> p_user_id AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT jsonb_build_object(
    'profile', (
      SELECT jsonb_build_object(
        'full_name', p.full_name,
        'email', p.email,
        'target_role', sp.target_role,
        'skill_level', sp.skill_level,
        'pace_tier', sp.pace_tier,
        'weekly_study_hours', sp.weekly_study_hours,
        'daily_problem_target', sp.daily_problem_target,
        'diagnostic_score', sp.diagnostic_score,
        'daily_streak', CASE
          WHEN sp.last_solved_date >= (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::date - INTERVAL '1 day'
          THEN sp.daily_streak
          ELSE 0
        END,
        'solved_today', (
          SELECT COUNT(*)
          FROM user_dsa_progress udp
          WHERE udp.user_id = p_user_id
            AND udp.status IN ('solved', 'solved_independently', 'with_hint', 'solved_with_hint')
            AND (udp.updated_at AT TIME ZONE 'Asia/Kolkata')::date = (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::date
        )
      )
      FROM profiles p
      JOIN student_profiles sp ON sp.user_id = p.id
      WHERE p.id = p_user_id
    ),
    'dsa_stats', (
      SELECT jsonb_build_object(
        'total_problems', (SELECT COUNT(*) FROM dsa_problems),
        'solved_independent', COUNT(*) FILTER (WHERE udp.status IN ('solved', 'solved_independently')),
        'solved_with_hint', COUNT(*) FILTER (WHERE udp.status IN ('with_hint', 'solved_with_hint', 'revisit', 'needs_revision')),
        'core_solved', COUNT(*) FILTER (WHERE udp.status IN ('solved', 'solved_independently') AND dp.is_core_120 = TRUE),
        'stretch_solved', COUNT(*) FILTER (WHERE udp.status IN ('solved', 'solved_independently') AND dp.is_core_120 = FALSE),
        'due_revisions_count', COUNT(*) FILTER (
          WHERE udp.status IN ('with_hint', 'revisit', 'solved_with_hint', 'needs_revision')
            AND udp.next_revision_due <= NOW()
        )
      )
      FROM user_dsa_progress udp
      JOIN dsa_problems dp ON dp.id = udp.problem_id
      WHERE udp.user_id = p_user_id
    ),
    'due_revisions', COALESCE((
      SELECT jsonb_agg(row_to_json(q))
      FROM (
        SELECT
          dp.id AS problem_id,
          dp.title,
          dp.difficulty,
          dp.pattern_tag,
          dp.week_number,
          udp.revision_stage,
          udp.next_revision_due
        FROM user_dsa_progress udp
        JOIN dsa_problems dp ON dp.id = udp.problem_id
        WHERE udp.user_id = p_user_id
          AND udp.status IN ('with_hint', 'revisit', 'solved_with_hint', 'needs_revision')
          AND udp.next_revision_due <= NOW()
        ORDER BY udp.next_revision_due ASC
        LIMIT 6
      ) q
    ), '[]'::jsonb),
    'last_active_problem', (
      SELECT jsonb_build_object(
        'problem_id', dp.id,
        'title', dp.title,
        'topic_title', dp.topic_title,
        'status', udp.status
      )
      FROM user_dsa_progress udp
      JOIN dsa_problems dp ON dp.id = udp.problem_id
      WHERE udp.user_id = p_user_id
      ORDER BY udp.updated_at DESC
      LIMIT 1
    ),
    'capstones_verified', (
      SELECT COUNT(*)
      FROM user_capstone_submissions ucs
      WHERE ucs.user_id = p_user_id AND ucs.repo_verified = TRUE
    )
  ) INTO v_result;

  RETURN v_result;
END;
$$;
-- <<< END 004_module_b_dashboard.sql >>>

-- >>> BEGIN 005_module_c_track01_dsa.sql <<<
-- Migration 005: Module C Track 01 (DSA) Columns, Hidden Test Driver Harness & Atomic Submission RPC

ALTER TABLE dsa_problems
  ADD COLUMN IF NOT EXISTS driver_harness JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE user_dsa_progress
  ADD COLUMN IF NOT EXISTS personal_notes TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS attempts_count INT NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_dsa_problems_week ON dsa_problems (week_number, id);

CREATE OR REPLACE FUNCTION public.record_dsa_submission(
  p_user_id UUID,
  p_problem_id VARCHAR(64),
  p_passed BOOLEAN,
  p_language VARCHAR(16),
  p_code TEXT,
  p_hints_used INT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing user_dsa_progress%ROWTYPE;
  v_new_status VARCHAR(24);
  v_new_stage INT;
  v_next_due TIMESTAMPTZ;
  v_today_ist DATE := (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::date;
BEGIN
  IF auth.uid() <> p_user_id THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT * INTO v_existing
  FROM user_dsa_progress
  WHERE user_id = p_user_id AND problem_id = p_problem_id;

  IF NOT p_passed THEN
    INSERT INTO user_dsa_progress (
      user_id, problem_id, attempts_count, last_language, saved_code, saved_code_json, hints_used, updated_at
    )
    VALUES (
      p_user_id, p_problem_id, 1, p_language, p_code, jsonb_build_object(p_language, p_code), p_hints_used, NOW()
    )
    ON CONFLICT (user_id, problem_id) DO UPDATE SET
      attempts_count = user_dsa_progress.attempts_count + 1,
      last_language = p_language,
      saved_code = p_code,
      saved_code_json = user_dsa_progress.saved_code_json || jsonb_build_object(p_language, p_code),
      hints_used = GREATEST(user_dsa_progress.hints_used, p_hints_used),
      updated_at = NOW();

    RETURN jsonb_build_object('status', COALESCE(v_existing.status, 'unsolved'), 'passed', FALSE);
  END IF;

  IF p_hints_used = 0 THEN
    v_new_status := 'solved_independently';
    v_new_stage := 0;
    v_next_due := NULL;
  ELSE
    v_new_status := 'solved_with_hint';
    v_new_stage := LEAST(COALESCE(v_existing.revision_stage, 0) + 1, 3);
    v_next_due := CASE v_new_stage
      WHEN 1 THEN NOW() + INTERVAL '3 days'
      WHEN 2 THEN NOW() + INTERVAL '7 days'
      ELSE NOW() + INTERVAL '21 days'
    END;
  END IF;

  INSERT INTO user_dsa_progress (
    user_id, problem_id, status, hints_used, revision_stage, attempts_count,
    last_language, saved_code, saved_code_json, next_revision_due, updated_at
  )
  VALUES (
    p_user_id, p_problem_id, v_new_status, p_hints_used, v_new_stage, 1,
    p_language, p_code, jsonb_build_object(p_language, p_code), v_next_due, NOW()
  )
  ON CONFLICT (user_id, problem_id) DO UPDATE SET
    status = CASE
      WHEN user_dsa_progress.status IN ('solved', 'solved_independently') THEN user_dsa_progress.status
      ELSE v_new_status
    END,
    hints_used = CASE
      WHEN p_hints_used = 0 THEN 0
      ELSE GREATEST(user_dsa_progress.hints_used, p_hints_used)
    END,
    revision_stage = CASE
      WHEN user_dsa_progress.status IN ('solved', 'solved_independently') THEN 0
      ELSE v_new_stage
    END,
    attempts_count = user_dsa_progress.attempts_count + 1,
    last_language = p_language,
    saved_code = p_code,
    saved_code_json = user_dsa_progress.saved_code_json || jsonb_build_object(p_language, p_code),
    next_revision_due = CASE
      WHEN user_dsa_progress.status IN ('solved', 'solved_independently') THEN NULL
      ELSE v_next_due
    END,
    updated_at = NOW();

  UPDATE student_profiles
  SET
    daily_streak = CASE
      WHEN last_solved_date = v_today_ist THEN daily_streak
      WHEN last_solved_date = v_today_ist - INTERVAL '1 day' THEN daily_streak + 1
      ELSE 1
    END,
    last_solved_date = v_today_ist,
    updated_at = NOW()
  WHERE user_id = p_user_id;

  RETURN jsonb_build_object(
    'passed', TRUE,
    'status', CASE
      WHEN v_existing.status IN ('solved', 'solved_independently') THEN v_existing.status
      ELSE v_new_status
    END,
    'revision_stage', v_new_stage,
    'next_revision_due', v_next_due
  );
END;
$$;
-- <<< END 005_module_c_track01_dsa.sql >>>

-- >>> BEGIN 006_module_d_capstones.sql <<<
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
-- <<< END 006_module_d_capstones.sql >>>

-- >>> BEGIN 007_module_e_career.sql <<<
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
-- <<< END 007_module_e_career.sql >>>

-- >>> BEGIN 008_module_f_admin.sql <<<
-- Migration 008: Module F Admin Audit Logs, Soft Archiving & Overview Analytics RPC

ALTER TABLE dsa_problems
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  action VARCHAR(80) NOT NULL,
  target_table VARCHAR(64) NOT NULL,
  target_id VARCHAR(120) NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_created
  ON admin_audit_logs (created_at DESC);

ALTER TABLE admin_audit_logs ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'admin_audit_logs' AND policyname = 'Audit logs: admin read and insert only'
  ) THEN
    CREATE POLICY "Audit logs: admin read and insert only" ON admin_audit_logs
      FOR ALL USING (public.is_admin());
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.get_admin_platform_overview()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_today_ist DATE := (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::date;
  v_total_dsa INT;
  v_result JSONB;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Forbidden: Admin access required';
  END IF;

  SELECT COUNT(*) INTO v_total_dsa FROM dsa_problems WHERE is_active = TRUE;

  SELECT jsonb_build_object(
    'kpis', jsonb_build_object(
      'total_students', (SELECT COUNT(*) FROM profiles WHERE role = 'student'),
      'new_students_7d', (
        SELECT COUNT(*) FROM profiles
        WHERE role = 'student' AND created_at >= NOW() - INTERVAL '7 days'
      ),
      'onboarding_completed', (
        SELECT COUNT(*) FROM profiles
        WHERE role = 'student' AND onboarding_completed = TRUE
      ),
      'daily_active_solvers', (
        SELECT COUNT(DISTINCT user_id) FROM user_dsa_progress
        WHERE (updated_at AT TIME ZONE 'Asia/Kolkata')::date = v_today_ist
      ),
      'avg_dsa_mastered', COALESCE((
        SELECT ROUND(AVG(solved_cnt), 1)
        FROM (
          SELECT p.id, COUNT(udp.problem_id) FILTER (
            WHERE udp.status IN ('solved', 'solved_independently')
          ) AS solved_cnt
          FROM profiles p
          LEFT JOIN user_dsa_progress udp ON udp.user_id = p.id
          WHERE p.role = 'student' AND p.onboarding_completed = TRUE
          GROUP BY p.id
        ) sub
      ), 0),
      'job_board_unlocked_students', (
        SELECT COUNT(*)
        FROM (
          SELECT user_id
          FROM user_dsa_progress
          WHERE status IN ('solved', 'solved_independently')
          GROUP BY user_id
          HAVING v_total_dsa > 0 AND (COUNT(*)::numeric / v_total_dsa) >= 0.75
        ) unlocked
      )
    ),
    'bottleneck_problems', COALESCE((
      SELECT jsonb_agg(row_to_json(b))
      FROM (
        SELECT
          dp.id,
          dp.week_number,
          dp.title,
          dp.difficulty,
          dp.pattern_tag,
          COUNT(udp.user_id) AS total_attempters,
          ROUND(AVG(udp.hints_used), 2) AS avg_hints_used,
          ROUND(AVG(udp.attempts_count), 2) AS avg_attempts,
          COUNT(udp.user_id) FILTER (
            WHERE udp.status IN ('solved', 'solved_independently')
          ) AS independent_solves
        FROM dsa_problems dp
        JOIN user_dsa_progress udp ON udp.problem_id = dp.id
        GROUP BY dp.id, dp.week_number, dp.title, dp.difficulty, dp.pattern_tag
        HAVING COUNT(udp.user_id) >= 1
        ORDER BY AVG(udp.hints_used) DESC, AVG(udp.attempts_count) DESC
        LIMIT 10
      ) b
    ), '[]'::jsonb),
    'role_distribution', COALESCE((
      SELECT jsonb_agg(row_to_json(r))
      FROM (
        SELECT target_role, COUNT(*) AS student_count
        FROM student_profiles
        GROUP BY target_role
        ORDER BY student_count DESC
      ) r
    ), '[]'::jsonb)
  ) INTO v_result;

  RETURN v_result;
END;
$$;
-- <<< END 008_module_f_admin.sql >>>

-- >>> BEGIN 009_track02_aptitude.sql <<<
-- Track 02: Aptitude & Speed Readiness Schema (Self-Paced 4-Tab Architecture)

CREATE TABLE IF NOT EXISTS public.aptitude_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_code VARCHAR(48) UNIQUE NOT NULL,
  week_number INT NOT NULL CHECK (week_number BETWEEN 1 AND 8),
  category VARCHAR(64) NOT NULL,                      -- 'Quantitative Aptitude' | 'Logical Reasoning' | 'Data Interpretation' | 'Verbal' | 'Pseudocode'
  topic VARCHAR(100) NOT NULL,
  difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('Easy', 'Moderate', 'Difficult')),
  question_format VARCHAR(16) NOT NULL DEFAULT 'mcq' CHECK (question_format IN ('mcq', 'fub', 'di_set', 'essay')),
  target_time_sec INT NOT NULL DEFAULT 60,
  recognition_cue TEXT NOT NULL,
  formula_notes_md TEXT,
  di_passage_or_chart JSONB,
  question_text TEXT NOT NULL,
  options JSONB,                                      -- NULL when question_format IN ('fub', 'essay')
  correct_answer TEXT NOT NULL,
  numeric_tolerance NUMERIC(10, 4) DEFAULT 0.01,
  standard_method_md TEXT NOT NULL,
  shortcut_method_md TEXT NOT NULL,
  company_tags TEXT[] DEFAULT '{}',
  related_interview_puzzle_id VARCHAR(48),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.interview_puzzles (
  puzzle_id VARCHAR(48) PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(64) NOT NULL,
  difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('Easy', 'Moderate', 'Difficult')),
  problem_statement TEXT NOT NULL,
  hint_text TEXT NOT NULL,
  solution_md TEXT NOT NULL,
  company_tags TEXT[] DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS public.user_aptitude_progress (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  question_id UUID REFERENCES public.aptitude_questions(id) ON DELETE CASCADE,
  latest_quadrant VARCHAR(24) NOT NULL CHECK (latest_quadrant IN ('fast_accurate', 'slow_accurate', 'silly_mistake', 'concept_gap')),
  best_time_sec INT,
  last_time_sec INT,
  attempts_count INT DEFAULT 1,
  revision_stage INT DEFAULT 0 CHECK (revision_stage BETWEEN 0 AND 3),
  next_revision_due TIMESTAMPTZ,
  marked_for_pass2 BOOLEAN DEFAULT FALSE,
  personal_notes TEXT,
  last_attempted_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, question_id)
);

CREATE TABLE IF NOT EXISTS public.user_aptitude_attempts (
  attempt_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  question_id UUID REFERENCES public.aptitude_questions(id) ON DELETE CASCADE,
  mock_session_id UUID,
  user_response TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  time_taken_sec INT NOT NULL,
  pass_number INT DEFAULT 1,
  used_calculator BOOLEAN DEFAULT FALSE,
  performance_quadrant VARCHAR(24) NOT NULL CHECK (performance_quadrant IN ('fast_accurate', 'slow_accurate', 'silly_mistake', 'concept_gap')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_aptitude_mocks (
  session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  company_slug VARCHAR(40) NOT NULL,
  status VARCHAR(20) DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed')),
  sectional_scores JSONB,
  two_pass_metrics JSONB,
  total_score NUMERIC(6, 2),
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_aptitude_week_topic
  ON public.aptitude_questions(week_number, topic);

CREATE INDEX IF NOT EXISTS idx_aptitude_sr_due
  ON public.user_aptitude_progress(user_id, next_revision_due)
  WHERE next_revision_due IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_aptitude_attempts_user
  ON public.user_aptitude_attempts(user_id, created_at DESC);

ALTER TABLE public.aptitude_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_puzzles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_aptitude_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_aptitude_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_aptitude_mocks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read aptitude questions" ON public.aptitude_questions;
CREATE POLICY "Public read aptitude questions"
  ON public.aptitude_questions FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read interview puzzles" ON public.interview_puzzles;
CREATE POLICY "Public read interview puzzles"
  ON public.interview_puzzles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users manage own aptitude progress" ON public.user_aptitude_progress;
CREATE POLICY "Users manage own aptitude progress"
  ON public.user_aptitude_progress FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own aptitude attempts" ON public.user_aptitude_attempts;
CREATE POLICY "Users manage own aptitude attempts"
  ON public.user_aptitude_attempts FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own aptitude mocks" ON public.user_aptitude_mocks;
CREATE POLICY "Users manage own aptitude mocks"
  ON public.user_aptitude_mocks FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
-- <<< END 009_track02_aptitude.sql >>>

-- >>> BEGIN 010_track03_comm.sql <<<
-- Track 03: English Communication & Corporate Readiness Schema (Self-Paced 4-Tab Architecture)

CREATE TABLE IF NOT EXISTS public.comm_prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prompt_code VARCHAR(48) UNIQUE NOT NULL,
  week_number INT NOT NULL CHECK (week_number BETWEEN 1 AND 6),
  mode VARCHAR(24) NOT NULL DEFAULT 'unstop' CHECK (
    mode IN ('unstop', 'versant_part_a', 'versant_part_b', 'versant_part_c', 'versant_part_e', 'versant_part_f')
  ),
  framework VARCHAR(16) NOT NULL DEFAULT 'PREP' CHECK (framework IN ('STAR', 'PREP', 'DIRECT')),
  title VARCHAR(200) NOT NULL,
  prompt_text TEXT NOT NULL,
  prep_time_sec INT NOT NULL DEFAULT 15,
  min_speak_sec INT NOT NULL DEFAULT 45,
  max_speak_sec INT NOT NULL DEFAULT 120,
  allow_rerecord BOOLEAN NOT NULL DEFAULT TRUE,
  weak_transcript TEXT NOT NULL,
  model_transcript TEXT NOT NULL,
  reference_audio_url TEXT,
  key_phrases TEXT[] DEFAULT '{}',
  company_tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.comm_drills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  drill_code VARCHAR(48) UNIQUE NOT NULL,
  week_number INT NOT NULL CHECK (week_number BETWEEN 1 AND 6),
  cefr_level VARCHAR(4) NOT NULL CHECK (cefr_level IN ('A1', 'A2', 'B1', 'B2')),
  skill_type VARCHAR(24) NOT NULL CHECK (skill_type IN ('grammar', 'vocabulary', 'reading', 'listening')),
  rule_tag VARCHAR(64) NOT NULL,
  rule_title VARCHAR(160) NOT NULL,
  rule_explanation_md TEXT NOT NULL,
  audio_transcript TEXT,
  question_text TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_index INT NOT NULL CHECK (correct_index >= 0),
  option_explanations JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_comm_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  prompt_id UUID REFERENCES public.comm_prompts(id) ON DELETE CASCADE,
  audio_url TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'completed' CHECK (status IN ('analyzing', 'completed', 'failed')),
  raw_transcript TEXT NOT NULL,
  corrected_transcript TEXT NOT NULL,
  transcript_fixes JSONB NOT NULL DEFAULT '[]',
  four_pillar_scores JSONB NOT NULL,
  wpm_pace INT NOT NULL DEFAULT 0,
  silent_pauses_count INT NOT NULL DEFAULT 0,
  filler_words_detected JSONB NOT NULL DEFAULT '{}',
  estimated_cefr VARCHAR(4) NOT NULL,
  estimated_gse INT NOT NULL CHECK (estimated_gse BETWEEN 10 AND 90),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_cefr_benchmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  benchmark_type VARCHAR(24) NOT NULL CHECK (benchmark_type IN ('adaptive_15m', 'versant_50m', 'efset_cert')),
  title VARCHAR(180) NOT NULL,
  speaking_gse INT CHECK (speaking_gse BETWEEN 10 AND 90),
  listening_gse INT CHECK (listening_gse BETWEEN 10 AND 90),
  reading_gse INT CHECK (reading_gse BETWEEN 10 AND 90),
  writing_gse INT CHECK (writing_gse BETWEEN 10 AND 90),
  overall_gse INT NOT NULL CHECK (overall_gse BETWEEN 10 AND 90),
  estimated_cefr VARCHAR(4) NOT NULL,
  typing_wpm INT,
  typing_accuracy_pct INT,
  external_efset_cert_url TEXT,
  section_breakdown JSONB,
  completed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_comm_sr_queue (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  rule_tag VARCHAR(64) NOT NULL,
  consecutive_correct INT NOT NULL DEFAULT 0,
  revision_stage INT NOT NULL DEFAULT 1 CHECK (revision_stage BETWEEN 0 AND 2),
  next_revision_due TIMESTAMPTZ,
  last_practiced_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, rule_tag)
);

CREATE INDEX IF NOT EXISTS idx_comm_prompts_week ON public.comm_prompts(week_number);
CREATE INDEX IF NOT EXISTS idx_comm_drills_level_rule ON public.comm_drills(cefr_level, rule_tag);
CREATE INDEX IF NOT EXISTS idx_comm_sr_due ON public.user_comm_sr_queue(user_id, next_revision_due) WHERE next_revision_due IS NOT NULL;

ALTER TABLE public.comm_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comm_drills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_comm_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_cefr_benchmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_comm_sr_queue ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read comm prompts" ON public.comm_prompts;
CREATE POLICY "Public read comm prompts"
  ON public.comm_prompts FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read comm drills" ON public.comm_drills;
CREATE POLICY "Public read comm drills"
  ON public.comm_drills FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users manage own comm attempts" ON public.user_comm_attempts;
CREATE POLICY "Users manage own comm attempts"
  ON public.user_comm_attempts FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own cefr benchmarks" ON public.user_cefr_benchmarks;
CREATE POLICY "Users manage own cefr benchmarks"
  ON public.user_cefr_benchmarks FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own comm sr queue" ON public.user_comm_sr_queue;
CREATE POLICY "Users manage own comm sr queue"
  ON public.user_comm_sr_queue FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
-- <<< END 010_track03_comm.sql >>>

-- >>> BEGIN 011_track04_core_cs.sql <<<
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
  domain TEXT NOT NULL CHECK (domain IN ('DBMS', 'CN', 'OS', 'Git', 'System Design', 'OOPs')),
  pillar_id TEXT,
  progression_level TEXT DEFAULT 'Foundation' CHECK (
    progression_level IN ('Foundation', 'Core', 'Interview / Advanced')
  ),
  benchmark_source_style TEXT NOT NULL,
  topic TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Moderate', 'Difficult')),
  sandbox_type TEXT NOT NULL CHECK (
    sandbox_type IN ('multi_engine_sql', 'judge0_oops', 'git_dag_cli', 'scenario_drill')
  ),
  supported_dialects TEXT[] DEFAULT ARRAY['sqlite', 'postgresql', 'mysql'],
  show_side_by_side_diff BOOLEAN DEFAULT TRUE,
  interview_hook TEXT NOT NULL,
  real_world_analogy TEXT,
  concept_explanation_md TEXT,
  concept_diagram TEXT,
  key_terms JSONB DEFAULT '[]'::jsonb,
  worked_example_md TEXT,
  common_mistakes JSONB DEFAULT '[]'::jsonb,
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
-- <<< END 011_track04_core_cs.sql >>>

-- >>> BEGIN 012_track05_role_specializations.sql <<<
-- Track 05: Role-Based Specializations + Applied AI (05A - 05E)

-- 1. Role-Based Specialization Catalog (05A - 05E)
CREATE TABLE IF NOT EXISTS public.role_tracks (
  track_id TEXT PRIMARY KEY,
  role_slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  target_roles TEXT[] NOT NULL,
  demo_layer_requirement TEXT NOT NULL,
  duration_weeks INT DEFAULT 8,
  rollout_wave INT DEFAULT 1,
  capstone_briefs JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Weekly Milestones & Micro-Labs
CREATE TABLE IF NOT EXISTS public.role_milestones (
  milestone_id TEXT PRIMARY KEY,
  track_id TEXT REFERENCES public.role_tracks(track_id) ON DELETE CASCADE,
  week_number INT NOT NULL CHECK (week_number BETWEEN 1 AND 8),
  title TEXT NOT NULL,
  milestone_type TEXT NOT NULL CHECK (milestone_type IN ('micro_lab', 'feature_build', 'capstone_audit')),
  interview_pitch TEXT NOT NULL,
  architecture_mermaid TEXT,
  api_or_schema_spec JSONB DEFAULT '{}'::jsonb,
  walkthrough_diff JSONB DEFAULT '{}'::jsonb,
  acceptance_checklist JSONB NOT NULL DEFAULT '[]'::jsonb,
  hints JSONB DEFAULT '[]'::jsonb,
  grill_questions JSONB DEFAULT '[]'::jsonb,
  company_tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Student Milestone Progress & Notes
CREATE TABLE IF NOT EXISTS public.user_role_milestone_progress (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  milestone_id TEXT REFERENCES public.role_milestones(milestone_id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  completed_checklist_ids TEXT[] DEFAULT '{}',
  hints_used INT DEFAULT 0,
  personal_notes TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, milestone_id)
);

-- 4. Automated Role Capstone Repo & Live URL Verification Records
CREATE TABLE IF NOT EXISTS public.user_role_capstone_submissions (
  submission_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  track_id TEXT REFERENCES public.role_tracks(track_id) ON DELETE CASCADE,
  brief_id TEXT NOT NULL,
  github_repo_url TEXT NOT NULL,
  live_demo_url TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (
    verification_status IN ('pending', 'verified', 'needs_fixes')
  ),
  audit_report JSONB NOT NULL DEFAULT '{}'::jsonb,
  self_checklist_completed BOOLEAN DEFAULT FALSE,
  verified_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, track_id)
);

CREATE INDEX IF NOT EXISTS idx_role_milestones_track_week
  ON public.role_milestones(track_id, week_number);

-- 5. Row-Level Security (Strict 2-Role: Student vs. Admin)
ALTER TABLE public.role_tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_role_milestone_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_role_capstone_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read role tracks" ON public.role_tracks;
CREATE POLICY "Public read role tracks"
  ON public.role_tracks FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins manage role tracks" ON public.role_tracks;
CREATE POLICY "Admins manage role tracks"
  ON public.role_tracks FOR ALL TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Public read role milestones" ON public.role_milestones;
CREATE POLICY "Public read role milestones"
  ON public.role_milestones FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins manage role milestones" ON public.role_milestones;
CREATE POLICY "Admins manage role milestones"
  ON public.role_milestones FOR ALL TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Students manage own role milestone progress" ON public.user_role_milestone_progress;
CREATE POLICY "Students manage own role milestone progress"
  ON public.user_role_milestone_progress FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Students manage own role capstone submissions" ON public.user_role_capstone_submissions;
CREATE POLICY "Students manage own role capstone submissions"
  ON public.user_role_capstone_submissions FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins read all role capstone submissions" ON public.user_role_capstone_submissions;
CREATE POLICY "Admins read all role capstone submissions"
  ON public.user_role_capstone_submissions FOR SELECT TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
-- <<< END 012_track05_role_specializations.sql >>>

-- >>> BEGIN 013_dsa_multi_sheet_and_comparators.sql <<<
-- Migration 013: Track 01 Multi-Reference Sheet Tags, Comparators & Harness Signature Metadata

ALTER TABLE public.dsa_problems
  ADD COLUMN IF NOT EXISTS sheet_sources TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS comparator_mode VARCHAR(32) NOT NULL DEFAULT 'exact',
  ADD COLUMN IF NOT EXISTS function_name VARCHAR(80),
  ADD COLUMN IF NOT EXISTS signature_meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS order_index INT NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_dsa_problems_sheets
  ON public.dsa_problems USING GIN (sheet_sources);
-- <<< END 013_dsa_multi_sheet_and_comparators.sql >>>

-- >>> Backfill any auth.users created before schema setup <<<
INSERT INTO public.profiles (id, full_name, email, role, onboarding_completed)
SELECT
  id,
  COALESCE(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name', split_part(email, '@', 1)),
  email,
  COALESCE((raw_app_meta_data->>'role')::user_role, 'student'),
  TRUE
FROM auth.users
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.student_profiles (user_id, college_name, graduation_year, target_role)
SELECT id, 'Not specified', 2026, 'SDE-1 (Product / Core)'
FROM auth.users
ON CONFLICT (user_id) DO NOTHING;

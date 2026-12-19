-- Core Platform Schema: Auth, 2-Role RBAC, Onboarding, Track 01 (DSA), Capstones & Jobs
-- Run in Supabase SQL Editor or via `supabase db push`

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Strict 2-Role Enum & Core Profiles
CREATE TYPE user_role AS ENUM ('student', 'admin');

CREATE TABLE profiles (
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
CREATE TABLE student_profiles (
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
CREATE TABLE dsa_problems (
  id VARCHAR(64) PRIMARY KEY,                      -- e.g., 'dsa-str-01'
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
CREATE TABLE user_dsa_progress (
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
CREATE TABLE capstone_briefs (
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

CREATE TABLE user_capstone_submissions (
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
CREATE TABLE job_listings (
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
CREATE POLICY "Users read own profile or admin reads all" ON profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users update own profile or admin updates all" ON profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Students manage own student_profile" ON student_profiles
  FOR ALL USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Authenticated users read active problems" ON dsa_problems
  FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Admins manage problems" ON dsa_problems
  FOR ALL USING (public.is_admin());

CREATE POLICY "Students manage own dsa progress" ON user_dsa_progress
  FOR ALL USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Authenticated read active briefs" ON capstone_briefs
  FOR SELECT TO authenticated USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admins manage briefs" ON capstone_briefs
  FOR ALL USING (public.is_admin());

CREATE POLICY "Students manage own submissions" ON user_capstone_submissions
  FOR ALL USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Authenticated read active jobs" ON job_listings
  FOR SELECT TO authenticated USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admins manage jobs" ON job_listings
  FOR ALL USING (public.is_admin());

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

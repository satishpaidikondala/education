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

CREATE POLICY "Authenticated read cohort mentor doubts" ON mentor_doubts
  FOR SELECT TO authenticated USING (TRUE);

CREATE POLICY "Students create own mentor doubts" ON mentor_doubts
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins resolve mentor doubts" ON mentor_doubts
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "Authenticated read upvotes" ON mentor_doubt_upvotes
  FOR SELECT TO authenticated USING (TRUE);

CREATE POLICY "Students cast own upvotes" ON mentor_doubt_upvotes
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

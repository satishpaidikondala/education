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

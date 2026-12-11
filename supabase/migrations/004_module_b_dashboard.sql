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

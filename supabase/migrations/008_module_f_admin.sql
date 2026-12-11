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

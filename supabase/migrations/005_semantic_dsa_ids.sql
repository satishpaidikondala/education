-- Migration 005: Rename DSA problem IDs from week-based IDs to topic-based semantic IDs
-- FK-safe & idempotent for already-seeded databases

BEGIN;

INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-fnd-01', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w1-01' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-fnd-01' WHERE problem_id = 'dsa-w1-01' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-fnd-01');
DELETE FROM dsa_problems WHERE id = 'dsa-w1-01';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-fnd-02', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w1-02' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-fnd-02' WHERE problem_id = 'dsa-w1-02' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-fnd-02');
DELETE FROM dsa_problems WHERE id = 'dsa-w1-02';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-fnd-03', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w1-03' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-fnd-03' WHERE problem_id = 'dsa-w1-03' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-fnd-03');
DELETE FROM dsa_problems WHERE id = 'dsa-w1-03';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-fnd-04', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w1-04' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-fnd-04' WHERE problem_id = 'dsa-w1-04' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-fnd-04');
DELETE FROM dsa_problems WHERE id = 'dsa-w1-04';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-fnd-05', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w1-05' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-fnd-05' WHERE problem_id = 'dsa-w1-05' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-fnd-05');
DELETE FROM dsa_problems WHERE id = 'dsa-w1-05';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-fnd-06', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w1-06' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-fnd-06' WHERE problem_id = 'dsa-w1-06' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-fnd-06');
DELETE FROM dsa_problems WHERE id = 'dsa-w1-06';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-fnd-07', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w1-07' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-fnd-07' WHERE problem_id = 'dsa-w1-07' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-fnd-07');
DELETE FROM dsa_problems WHERE id = 'dsa-w1-07';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-fnd-08', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w1-08' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-fnd-08' WHERE problem_id = 'dsa-w1-08' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-fnd-08');
DELETE FROM dsa_problems WHERE id = 'dsa-w1-08';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-fnd-09', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w1-09' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-fnd-09' WHERE problem_id = 'dsa-w1-09' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-fnd-09');
DELETE FROM dsa_problems WHERE id = 'dsa-w1-09';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-fnd-10', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w1-10' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-fnd-10' WHERE problem_id = 'dsa-w1-10' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-fnd-10');
DELETE FROM dsa_problems WHERE id = 'dsa-w1-10';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-fnd-11', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w1-11' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-fnd-11' WHERE problem_id = 'dsa-w1-11' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-fnd-11');
DELETE FROM dsa_problems WHERE id = 'dsa-w1-11';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-fnd-12', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w1-12' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-fnd-12' WHERE problem_id = 'dsa-w1-12' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-fnd-12');
DELETE FROM dsa_problems WHERE id = 'dsa-w1-12';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-fnd-13', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w1-13' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-fnd-13' WHERE problem_id = 'dsa-w1-13' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-fnd-13');
DELETE FROM dsa_problems WHERE id = 'dsa-w1-13';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-fnd-14', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w1-14' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-fnd-14' WHERE problem_id = 'dsa-w1-14' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-fnd-14');
DELETE FROM dsa_problems WHERE id = 'dsa-w1-14';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-fnd-15', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w1-15' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-fnd-15' WHERE problem_id = 'dsa-w1-15' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-fnd-15');
DELETE FROM dsa_problems WHERE id = 'dsa-w1-15';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-fnd-16', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w1-16' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-fnd-16' WHERE problem_id = 'dsa-w1-16' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-fnd-16');
DELETE FROM dsa_problems WHERE id = 'dsa-w1-16';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-fnd-17', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w1-17' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-fnd-17' WHERE problem_id = 'dsa-w1-17' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-fnd-17');
DELETE FROM dsa_problems WHERE id = 'dsa-w1-17';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-fnd-18', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w1-18' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-fnd-18' WHERE problem_id = 'dsa-w1-18' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-fnd-18');
DELETE FROM dsa_problems WHERE id = 'dsa-w1-18';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-fnd-19', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w1-19' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-fnd-19' WHERE problem_id = 'dsa-w1-19' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-fnd-19');
DELETE FROM dsa_problems WHERE id = 'dsa-w1-19';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-fnd-20', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w1-20' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-fnd-20' WHERE problem_id = 'dsa-w1-20' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-fnd-20');
DELETE FROM dsa_problems WHERE id = 'dsa-w1-20';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-arr-01', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w2-01' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-arr-01' WHERE problem_id = 'dsa-w2-01' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-arr-01');
DELETE FROM dsa_problems WHERE id = 'dsa-w2-01';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-arr-02', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w2-02' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-arr-02' WHERE problem_id = 'dsa-w2-02' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-arr-02');
DELETE FROM dsa_problems WHERE id = 'dsa-w2-02';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-arr-03', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w2-03' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-arr-03' WHERE problem_id = 'dsa-w2-03' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-arr-03');
DELETE FROM dsa_problems WHERE id = 'dsa-w2-03';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-arr-04', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w2-04' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-arr-04' WHERE problem_id = 'dsa-w2-04' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-arr-04');
DELETE FROM dsa_problems WHERE id = 'dsa-w2-04';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-arr-05', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w2-05' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-arr-05' WHERE problem_id = 'dsa-w2-05' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-arr-05');
DELETE FROM dsa_problems WHERE id = 'dsa-w2-05';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-arr-06', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w2-06' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-arr-06' WHERE problem_id = 'dsa-w2-06' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-arr-06');
DELETE FROM dsa_problems WHERE id = 'dsa-w2-06';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-arr-07', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w2-07' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-arr-07' WHERE problem_id = 'dsa-w2-07' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-arr-07');
DELETE FROM dsa_problems WHERE id = 'dsa-w2-07';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-arr-08', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w2-08' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-arr-08' WHERE problem_id = 'dsa-w2-08' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-arr-08');
DELETE FROM dsa_problems WHERE id = 'dsa-w2-08';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-arr-09', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w2-09' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-arr-09' WHERE problem_id = 'dsa-w2-09' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-arr-09');
DELETE FROM dsa_problems WHERE id = 'dsa-w2-09';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-arr-10', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w2-10' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-arr-10' WHERE problem_id = 'dsa-w2-10' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-arr-10');
DELETE FROM dsa_problems WHERE id = 'dsa-w2-10';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-arr-11', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w2-11' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-arr-11' WHERE problem_id = 'dsa-w2-11' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-arr-11');
DELETE FROM dsa_problems WHERE id = 'dsa-w2-11';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-arr-12', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w2-12' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-arr-12' WHERE problem_id = 'dsa-w2-12' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-arr-12');
DELETE FROM dsa_problems WHERE id = 'dsa-w2-12';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-arr-13', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w2-13' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-arr-13' WHERE problem_id = 'dsa-w2-13' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-arr-13');
DELETE FROM dsa_problems WHERE id = 'dsa-w2-13';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-arr-14', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w2-14' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-arr-14' WHERE problem_id = 'dsa-w2-14' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-arr-14');
DELETE FROM dsa_problems WHERE id = 'dsa-w2-14';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-arr-15', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w2-15' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-arr-15' WHERE problem_id = 'dsa-w2-15' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-arr-15');
DELETE FROM dsa_problems WHERE id = 'dsa-w2-15';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-arr-16', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w2-16' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-arr-16' WHERE problem_id = 'dsa-w2-16' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-arr-16');
DELETE FROM dsa_problems WHERE id = 'dsa-w2-16';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-arr-17', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w2-17' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-arr-17' WHERE problem_id = 'dsa-w2-17' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-arr-17');
DELETE FROM dsa_problems WHERE id = 'dsa-w2-17';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-arr-18', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w2-18' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-arr-18' WHERE problem_id = 'dsa-w2-18' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-arr-18');
DELETE FROM dsa_problems WHERE id = 'dsa-w2-18';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-arr-19', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w2-19' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-arr-19' WHERE problem_id = 'dsa-w2-19' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-arr-19');
DELETE FROM dsa_problems WHERE id = 'dsa-w2-19';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-arr-20', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w2-20' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-arr-20' WHERE problem_id = 'dsa-w2-20' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-arr-20');
DELETE FROM dsa_problems WHERE id = 'dsa-w2-20';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-str-01', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-sw-01' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-str-01' WHERE problem_id = 'dsa-sw-01' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-str-01');
DELETE FROM dsa_problems WHERE id = 'dsa-sw-01';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-str-02', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w3-02' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-str-02' WHERE problem_id = 'dsa-w3-02' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-str-02');
DELETE FROM dsa_problems WHERE id = 'dsa-w3-02';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-str-03', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w3-03' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-str-03' WHERE problem_id = 'dsa-w3-03' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-str-03');
DELETE FROM dsa_problems WHERE id = 'dsa-w3-03';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-str-04', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w3-04' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-str-04' WHERE problem_id = 'dsa-w3-04' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-str-04');
DELETE FROM dsa_problems WHERE id = 'dsa-w3-04';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-str-05', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w3-05' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-str-05' WHERE problem_id = 'dsa-w3-05' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-str-05');
DELETE FROM dsa_problems WHERE id = 'dsa-w3-05';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-str-06', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w3-06' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-str-06' WHERE problem_id = 'dsa-w3-06' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-str-06');
DELETE FROM dsa_problems WHERE id = 'dsa-w3-06';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-str-07', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w3-07' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-str-07' WHERE problem_id = 'dsa-w3-07' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-str-07');
DELETE FROM dsa_problems WHERE id = 'dsa-w3-07';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-str-08', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w3-08' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-str-08' WHERE problem_id = 'dsa-w3-08' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-str-08');
DELETE FROM dsa_problems WHERE id = 'dsa-w3-08';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-str-09', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w3-09' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-str-09' WHERE problem_id = 'dsa-w3-09' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-str-09');
DELETE FROM dsa_problems WHERE id = 'dsa-w3-09';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-str-10', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w3-10' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-str-10' WHERE problem_id = 'dsa-w3-10' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-str-10');
DELETE FROM dsa_problems WHERE id = 'dsa-w3-10';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-str-11', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w3-11' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-str-11' WHERE problem_id = 'dsa-w3-11' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-str-11');
DELETE FROM dsa_problems WHERE id = 'dsa-w3-11';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-str-12', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w3-12' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-str-12' WHERE problem_id = 'dsa-w3-12' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-str-12');
DELETE FROM dsa_problems WHERE id = 'dsa-w3-12';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-str-13', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w3-13' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-str-13' WHERE problem_id = 'dsa-w3-13' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-str-13');
DELETE FROM dsa_problems WHERE id = 'dsa-w3-13';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-str-14', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w3-14' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-str-14' WHERE problem_id = 'dsa-w3-14' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-str-14');
DELETE FROM dsa_problems WHERE id = 'dsa-w3-14';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-str-15', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w3-15' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-str-15' WHERE problem_id = 'dsa-w3-15' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-str-15');
DELETE FROM dsa_problems WHERE id = 'dsa-w3-15';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-str-16', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w3-16' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-str-16' WHERE problem_id = 'dsa-w3-16' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-str-16');
DELETE FROM dsa_problems WHERE id = 'dsa-w3-16';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-str-17', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w3-17' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-str-17' WHERE problem_id = 'dsa-w3-17' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-str-17');
DELETE FROM dsa_problems WHERE id = 'dsa-w3-17';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-str-18', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w3-18' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-str-18' WHERE problem_id = 'dsa-w3-18' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-str-18');
DELETE FROM dsa_problems WHERE id = 'dsa-w3-18';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-str-19', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w3-19' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-str-19' WHERE problem_id = 'dsa-w3-19' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-str-19');
DELETE FROM dsa_problems WHERE id = 'dsa-w3-19';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-str-20', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w3-20' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-str-20' WHERE problem_id = 'dsa-w3-20' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-str-20');
DELETE FROM dsa_problems WHERE id = 'dsa-w3-20';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-bs-01', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w4-01' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-bs-01' WHERE problem_id = 'dsa-w4-01' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-bs-01');
DELETE FROM dsa_problems WHERE id = 'dsa-w4-01';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-bs-02', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w4-02' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-bs-02' WHERE problem_id = 'dsa-w4-02' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-bs-02');
DELETE FROM dsa_problems WHERE id = 'dsa-w4-02';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-bs-03', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w4-03' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-bs-03' WHERE problem_id = 'dsa-w4-03' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-bs-03');
DELETE FROM dsa_problems WHERE id = 'dsa-w4-03';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-bs-04', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w4-04' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-bs-04' WHERE problem_id = 'dsa-w4-04' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-bs-04');
DELETE FROM dsa_problems WHERE id = 'dsa-w4-04';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-bs-05', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w4-05' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-bs-05' WHERE problem_id = 'dsa-w4-05' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-bs-05');
DELETE FROM dsa_problems WHERE id = 'dsa-w4-05';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-bs-06', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w4-06' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-bs-06' WHERE problem_id = 'dsa-w4-06' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-bs-06');
DELETE FROM dsa_problems WHERE id = 'dsa-w4-06';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-bs-07', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w4-07' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-bs-07' WHERE problem_id = 'dsa-w4-07' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-bs-07');
DELETE FROM dsa_problems WHERE id = 'dsa-w4-07';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-bs-08', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w4-08' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-bs-08' WHERE problem_id = 'dsa-w4-08' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-bs-08');
DELETE FROM dsa_problems WHERE id = 'dsa-w4-08';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-bs-09', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w4-09' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-bs-09' WHERE problem_id = 'dsa-w4-09' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-bs-09');
DELETE FROM dsa_problems WHERE id = 'dsa-w4-09';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-bs-10', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w4-10' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-bs-10' WHERE problem_id = 'dsa-w4-10' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-bs-10');
DELETE FROM dsa_problems WHERE id = 'dsa-w4-10';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-bs-11', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w4-11' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-bs-11' WHERE problem_id = 'dsa-w4-11' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-bs-11');
DELETE FROM dsa_problems WHERE id = 'dsa-w4-11';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-bs-12', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w4-12' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-bs-12' WHERE problem_id = 'dsa-w4-12' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-bs-12');
DELETE FROM dsa_problems WHERE id = 'dsa-w4-12';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-bs-13', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w4-13' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-bs-13' WHERE problem_id = 'dsa-w4-13' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-bs-13');
DELETE FROM dsa_problems WHERE id = 'dsa-w4-13';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-bs-14', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w4-14' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-bs-14' WHERE problem_id = 'dsa-w4-14' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-bs-14');
DELETE FROM dsa_problems WHERE id = 'dsa-w4-14';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-bs-15', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w4-15' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-bs-15' WHERE problem_id = 'dsa-w4-15' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-bs-15');
DELETE FROM dsa_problems WHERE id = 'dsa-w4-15';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-bs-16', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w4-16' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-bs-16' WHERE problem_id = 'dsa-w4-16' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-bs-16');
DELETE FROM dsa_problems WHERE id = 'dsa-w4-16';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-bs-17', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w4-17' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-bs-17' WHERE problem_id = 'dsa-w4-17' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-bs-17');
DELETE FROM dsa_problems WHERE id = 'dsa-w4-17';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-bs-18', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w4-18' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-bs-18' WHERE problem_id = 'dsa-w4-18' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-bs-18');
DELETE FROM dsa_problems WHERE id = 'dsa-w4-18';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-bs-19', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w4-19' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-bs-19' WHERE problem_id = 'dsa-w4-19' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-bs-19');
DELETE FROM dsa_problems WHERE id = 'dsa-w4-19';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-bs-20', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w4-20' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-bs-20' WHERE problem_id = 'dsa-w4-20' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-bs-20');
DELETE FROM dsa_problems WHERE id = 'dsa-w4-20';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-llq-01', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w5-01' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-llq-01' WHERE problem_id = 'dsa-w5-01' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-llq-01');
DELETE FROM dsa_problems WHERE id = 'dsa-w5-01';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-llq-02', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w5-02' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-llq-02' WHERE problem_id = 'dsa-w5-02' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-llq-02');
DELETE FROM dsa_problems WHERE id = 'dsa-w5-02';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-llq-03', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w5-03' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-llq-03' WHERE problem_id = 'dsa-w5-03' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-llq-03');
DELETE FROM dsa_problems WHERE id = 'dsa-w5-03';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-llq-04', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w5-04' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-llq-04' WHERE problem_id = 'dsa-w5-04' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-llq-04');
DELETE FROM dsa_problems WHERE id = 'dsa-w5-04';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-llq-05', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w5-05' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-llq-05' WHERE problem_id = 'dsa-w5-05' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-llq-05');
DELETE FROM dsa_problems WHERE id = 'dsa-w5-05';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-llq-06', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w5-06' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-llq-06' WHERE problem_id = 'dsa-w5-06' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-llq-06');
DELETE FROM dsa_problems WHERE id = 'dsa-w5-06';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-llq-07', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w5-07' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-llq-07' WHERE problem_id = 'dsa-w5-07' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-llq-07');
DELETE FROM dsa_problems WHERE id = 'dsa-w5-07';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-llq-08', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w5-08' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-llq-08' WHERE problem_id = 'dsa-w5-08' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-llq-08');
DELETE FROM dsa_problems WHERE id = 'dsa-w5-08';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-llq-09', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w5-09' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-llq-09' WHERE problem_id = 'dsa-w5-09' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-llq-09');
DELETE FROM dsa_problems WHERE id = 'dsa-w5-09';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-llq-10', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w5-10' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-llq-10' WHERE problem_id = 'dsa-w5-10' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-llq-10');
DELETE FROM dsa_problems WHERE id = 'dsa-w5-10';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-llq-11', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w5-11' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-llq-11' WHERE problem_id = 'dsa-w5-11' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-llq-11');
DELETE FROM dsa_problems WHERE id = 'dsa-w5-11';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-llq-12', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w5-12' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-llq-12' WHERE problem_id = 'dsa-w5-12' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-llq-12');
DELETE FROM dsa_problems WHERE id = 'dsa-w5-12';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-llq-13', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w5-13' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-llq-13' WHERE problem_id = 'dsa-w5-13' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-llq-13');
DELETE FROM dsa_problems WHERE id = 'dsa-w5-13';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-llq-14', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w5-14' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-llq-14' WHERE problem_id = 'dsa-w5-14' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-llq-14');
DELETE FROM dsa_problems WHERE id = 'dsa-w5-14';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-llq-15', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w5-15' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-llq-15' WHERE problem_id = 'dsa-w5-15' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-llq-15');
DELETE FROM dsa_problems WHERE id = 'dsa-w5-15';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-llq-16', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w5-16' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-llq-16' WHERE problem_id = 'dsa-w5-16' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-llq-16');
DELETE FROM dsa_problems WHERE id = 'dsa-w5-16';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-llq-17', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w5-17' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-llq-17' WHERE problem_id = 'dsa-w5-17' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-llq-17');
DELETE FROM dsa_problems WHERE id = 'dsa-w5-17';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-llq-18', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w5-18' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-llq-18' WHERE problem_id = 'dsa-w5-18' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-llq-18');
DELETE FROM dsa_problems WHERE id = 'dsa-w5-18';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-llq-19', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w5-19' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-llq-19' WHERE problem_id = 'dsa-w5-19' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-llq-19');
DELETE FROM dsa_problems WHERE id = 'dsa-w5-19';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-llq-20', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w5-20' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-llq-20' WHERE problem_id = 'dsa-w5-20' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-llq-20');
DELETE FROM dsa_problems WHERE id = 'dsa-w5-20';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-rec-01', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w6-01' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-rec-01' WHERE problem_id = 'dsa-w6-01' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-rec-01');
DELETE FROM dsa_problems WHERE id = 'dsa-w6-01';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-rec-02', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w6-02' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-rec-02' WHERE problem_id = 'dsa-w6-02' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-rec-02');
DELETE FROM dsa_problems WHERE id = 'dsa-w6-02';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-rec-03', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w6-03' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-rec-03' WHERE problem_id = 'dsa-w6-03' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-rec-03');
DELETE FROM dsa_problems WHERE id = 'dsa-w6-03';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-rec-04', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w6-04' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-rec-04' WHERE problem_id = 'dsa-w6-04' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-rec-04');
DELETE FROM dsa_problems WHERE id = 'dsa-w6-04';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-rec-05', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w6-05' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-rec-05' WHERE problem_id = 'dsa-w6-05' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-rec-05');
DELETE FROM dsa_problems WHERE id = 'dsa-w6-05';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-rec-06', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w6-06' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-rec-06' WHERE problem_id = 'dsa-w6-06' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-rec-06');
DELETE FROM dsa_problems WHERE id = 'dsa-w6-06';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-rec-07', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w6-07' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-rec-07' WHERE problem_id = 'dsa-w6-07' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-rec-07');
DELETE FROM dsa_problems WHERE id = 'dsa-w6-07';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-rec-08', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w6-08' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-rec-08' WHERE problem_id = 'dsa-w6-08' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-rec-08');
DELETE FROM dsa_problems WHERE id = 'dsa-w6-08';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-rec-09', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w6-09' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-rec-09' WHERE problem_id = 'dsa-w6-09' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-rec-09');
DELETE FROM dsa_problems WHERE id = 'dsa-w6-09';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-rec-10', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w6-10' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-rec-10' WHERE problem_id = 'dsa-w6-10' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-rec-10');
DELETE FROM dsa_problems WHERE id = 'dsa-w6-10';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-rec-11', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w6-11' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-rec-11' WHERE problem_id = 'dsa-w6-11' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-rec-11');
DELETE FROM dsa_problems WHERE id = 'dsa-w6-11';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-rec-12', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w6-12' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-rec-12' WHERE problem_id = 'dsa-w6-12' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-rec-12');
DELETE FROM dsa_problems WHERE id = 'dsa-w6-12';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-rec-13', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w6-13' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-rec-13' WHERE problem_id = 'dsa-w6-13' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-rec-13');
DELETE FROM dsa_problems WHERE id = 'dsa-w6-13';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-rec-14', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w6-14' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-rec-14' WHERE problem_id = 'dsa-w6-14' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-rec-14');
DELETE FROM dsa_problems WHERE id = 'dsa-w6-14';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-rec-15', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w6-15' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-rec-15' WHERE problem_id = 'dsa-w6-15' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-rec-15');
DELETE FROM dsa_problems WHERE id = 'dsa-w6-15';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-rec-16', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w6-16' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-rec-16' WHERE problem_id = 'dsa-w6-16' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-rec-16');
DELETE FROM dsa_problems WHERE id = 'dsa-w6-16';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-rec-17', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w6-17' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-rec-17' WHERE problem_id = 'dsa-w6-17' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-rec-17');
DELETE FROM dsa_problems WHERE id = 'dsa-w6-17';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-rec-18', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w6-18' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-rec-18' WHERE problem_id = 'dsa-w6-18' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-rec-18');
DELETE FROM dsa_problems WHERE id = 'dsa-w6-18';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-rec-19', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w6-19' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-rec-19' WHERE problem_id = 'dsa-w6-19' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-rec-19');
DELETE FROM dsa_problems WHERE id = 'dsa-w6-19';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-rec-20', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w6-20' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-rec-20' WHERE problem_id = 'dsa-w6-20' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-rec-20');
DELETE FROM dsa_problems WHERE id = 'dsa-w6-20';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-tree-01', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w7-01' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-tree-01' WHERE problem_id = 'dsa-w7-01' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-tree-01');
DELETE FROM dsa_problems WHERE id = 'dsa-w7-01';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-tree-02', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w7-02' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-tree-02' WHERE problem_id = 'dsa-w7-02' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-tree-02');
DELETE FROM dsa_problems WHERE id = 'dsa-w7-02';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-tree-03', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w7-03' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-tree-03' WHERE problem_id = 'dsa-w7-03' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-tree-03');
DELETE FROM dsa_problems WHERE id = 'dsa-w7-03';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-tree-04', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w7-04' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-tree-04' WHERE problem_id = 'dsa-w7-04' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-tree-04');
DELETE FROM dsa_problems WHERE id = 'dsa-w7-04';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-tree-05', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w7-05' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-tree-05' WHERE problem_id = 'dsa-w7-05' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-tree-05');
DELETE FROM dsa_problems WHERE id = 'dsa-w7-05';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-tree-06', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w7-06' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-tree-06' WHERE problem_id = 'dsa-w7-06' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-tree-06');
DELETE FROM dsa_problems WHERE id = 'dsa-w7-06';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-tree-07', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w7-07' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-tree-07' WHERE problem_id = 'dsa-w7-07' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-tree-07');
DELETE FROM dsa_problems WHERE id = 'dsa-w7-07';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-tree-08', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w7-08' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-tree-08' WHERE problem_id = 'dsa-w7-08' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-tree-08');
DELETE FROM dsa_problems WHERE id = 'dsa-w7-08';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-tree-09', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w7-09' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-tree-09' WHERE problem_id = 'dsa-w7-09' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-tree-09');
DELETE FROM dsa_problems WHERE id = 'dsa-w7-09';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-tree-10', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w7-10' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-tree-10' WHERE problem_id = 'dsa-w7-10' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-tree-10');
DELETE FROM dsa_problems WHERE id = 'dsa-w7-10';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-tree-11', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w7-11' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-tree-11' WHERE problem_id = 'dsa-w7-11' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-tree-11');
DELETE FROM dsa_problems WHERE id = 'dsa-w7-11';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-tree-12', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w7-12' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-tree-12' WHERE problem_id = 'dsa-w7-12' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-tree-12');
DELETE FROM dsa_problems WHERE id = 'dsa-w7-12';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-tree-13', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w7-13' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-tree-13' WHERE problem_id = 'dsa-w7-13' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-tree-13');
DELETE FROM dsa_problems WHERE id = 'dsa-w7-13';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-tree-14', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w7-14' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-tree-14' WHERE problem_id = 'dsa-w7-14' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-tree-14');
DELETE FROM dsa_problems WHERE id = 'dsa-w7-14';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-tree-15', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w7-15' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-tree-15' WHERE problem_id = 'dsa-w7-15' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-tree-15');
DELETE FROM dsa_problems WHERE id = 'dsa-w7-15';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-tree-16', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w7-16' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-tree-16' WHERE problem_id = 'dsa-w7-16' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-tree-16');
DELETE FROM dsa_problems WHERE id = 'dsa-w7-16';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-tree-17', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w7-17' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-tree-17' WHERE problem_id = 'dsa-w7-17' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-tree-17');
DELETE FROM dsa_problems WHERE id = 'dsa-w7-17';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-tree-18', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w7-18' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-tree-18' WHERE problem_id = 'dsa-w7-18' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-tree-18');
DELETE FROM dsa_problems WHERE id = 'dsa-w7-18';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-tree-19', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w7-19' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-tree-19' WHERE problem_id = 'dsa-w7-19' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-tree-19');
DELETE FROM dsa_problems WHERE id = 'dsa-w7-19';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-tree-20', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w7-20' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-tree-20' WHERE problem_id = 'dsa-w7-20' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-tree-20');
DELETE FROM dsa_problems WHERE id = 'dsa-w7-20';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-heap-01', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w8-01' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-heap-01' WHERE problem_id = 'dsa-w8-01' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-heap-01');
DELETE FROM dsa_problems WHERE id = 'dsa-w8-01';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-heap-02', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w8-02' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-heap-02' WHERE problem_id = 'dsa-w8-02' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-heap-02');
DELETE FROM dsa_problems WHERE id = 'dsa-w8-02';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-heap-03', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w8-03' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-heap-03' WHERE problem_id = 'dsa-w8-03' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-heap-03');
DELETE FROM dsa_problems WHERE id = 'dsa-w8-03';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-heap-04', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w8-04' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-heap-04' WHERE problem_id = 'dsa-w8-04' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-heap-04');
DELETE FROM dsa_problems WHERE id = 'dsa-w8-04';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-heap-05', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w8-05' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-heap-05' WHERE problem_id = 'dsa-w8-05' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-heap-05');
DELETE FROM dsa_problems WHERE id = 'dsa-w8-05';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-heap-06', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w8-06' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-heap-06' WHERE problem_id = 'dsa-w8-06' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-heap-06');
DELETE FROM dsa_problems WHERE id = 'dsa-w8-06';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-heap-07', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w8-07' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-heap-07' WHERE problem_id = 'dsa-w8-07' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-heap-07');
DELETE FROM dsa_problems WHERE id = 'dsa-w8-07';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-heap-08', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w8-08' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-heap-08' WHERE problem_id = 'dsa-w8-08' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-heap-08');
DELETE FROM dsa_problems WHERE id = 'dsa-w8-08';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-heap-09', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w8-09' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-heap-09' WHERE problem_id = 'dsa-w8-09' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-heap-09');
DELETE FROM dsa_problems WHERE id = 'dsa-w8-09';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-heap-10', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w8-10' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-heap-10' WHERE problem_id = 'dsa-w8-10' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-heap-10');
DELETE FROM dsa_problems WHERE id = 'dsa-w8-10';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-heap-11', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w8-11' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-heap-11' WHERE problem_id = 'dsa-w8-11' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-heap-11');
DELETE FROM dsa_problems WHERE id = 'dsa-w8-11';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-heap-12', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w8-12' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-heap-12' WHERE problem_id = 'dsa-w8-12' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-heap-12');
DELETE FROM dsa_problems WHERE id = 'dsa-w8-12';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-heap-13', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w8-13' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-heap-13' WHERE problem_id = 'dsa-w8-13' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-heap-13');
DELETE FROM dsa_problems WHERE id = 'dsa-w8-13';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-heap-14', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w8-14' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-heap-14' WHERE problem_id = 'dsa-w8-14' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-heap-14');
DELETE FROM dsa_problems WHERE id = 'dsa-w8-14';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-heap-15', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w8-15' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-heap-15' WHERE problem_id = 'dsa-w8-15' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-heap-15');
DELETE FROM dsa_problems WHERE id = 'dsa-w8-15';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-heap-16', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w8-16' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-heap-16' WHERE problem_id = 'dsa-w8-16' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-heap-16');
DELETE FROM dsa_problems WHERE id = 'dsa-w8-16';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-heap-17', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w8-17' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-heap-17' WHERE problem_id = 'dsa-w8-17' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-heap-17');
DELETE FROM dsa_problems WHERE id = 'dsa-w8-17';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-heap-18', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w8-18' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-heap-18' WHERE problem_id = 'dsa-w8-18' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-heap-18');
DELETE FROM dsa_problems WHERE id = 'dsa-w8-18';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-heap-19', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w8-19' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-heap-19' WHERE problem_id = 'dsa-w8-19' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-heap-19');
DELETE FROM dsa_problems WHERE id = 'dsa-w8-19';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-heap-20', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w8-20' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-heap-20' WHERE problem_id = 'dsa-w8-20' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-heap-20');
DELETE FROM dsa_problems WHERE id = 'dsa-w8-20';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-grp-01', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w9-01' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-grp-01' WHERE problem_id = 'dsa-w9-01' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-grp-01');
DELETE FROM dsa_problems WHERE id = 'dsa-w9-01';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-grp-02', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w9-02' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-grp-02' WHERE problem_id = 'dsa-w9-02' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-grp-02');
DELETE FROM dsa_problems WHERE id = 'dsa-w9-02';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-grp-03', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w9-03' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-grp-03' WHERE problem_id = 'dsa-w9-03' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-grp-03');
DELETE FROM dsa_problems WHERE id = 'dsa-w9-03';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-grp-04', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w9-04' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-grp-04' WHERE problem_id = 'dsa-w9-04' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-grp-04');
DELETE FROM dsa_problems WHERE id = 'dsa-w9-04';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-grp-05', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w9-05' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-grp-05' WHERE problem_id = 'dsa-w9-05' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-grp-05');
DELETE FROM dsa_problems WHERE id = 'dsa-w9-05';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-grp-06', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w9-06' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-grp-06' WHERE problem_id = 'dsa-w9-06' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-grp-06');
DELETE FROM dsa_problems WHERE id = 'dsa-w9-06';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-grp-07', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w9-07' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-grp-07' WHERE problem_id = 'dsa-w9-07' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-grp-07');
DELETE FROM dsa_problems WHERE id = 'dsa-w9-07';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-grp-08', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w9-08' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-grp-08' WHERE problem_id = 'dsa-w9-08' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-grp-08');
DELETE FROM dsa_problems WHERE id = 'dsa-w9-08';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-grp-09', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w9-09' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-grp-09' WHERE problem_id = 'dsa-w9-09' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-grp-09');
DELETE FROM dsa_problems WHERE id = 'dsa-w9-09';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-grp-10', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w9-10' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-grp-10' WHERE problem_id = 'dsa-w9-10' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-grp-10');
DELETE FROM dsa_problems WHERE id = 'dsa-w9-10';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-grp-11', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w9-11' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-grp-11' WHERE problem_id = 'dsa-w9-11' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-grp-11');
DELETE FROM dsa_problems WHERE id = 'dsa-w9-11';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-grp-12', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w9-12' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-grp-12' WHERE problem_id = 'dsa-w9-12' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-grp-12');
DELETE FROM dsa_problems WHERE id = 'dsa-w9-12';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-grp-13', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w9-13' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-grp-13' WHERE problem_id = 'dsa-w9-13' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-grp-13');
DELETE FROM dsa_problems WHERE id = 'dsa-w9-13';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-grp-14', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w9-14' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-grp-14' WHERE problem_id = 'dsa-w9-14' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-grp-14');
DELETE FROM dsa_problems WHERE id = 'dsa-w9-14';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-grp-15', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w9-15' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-grp-15' WHERE problem_id = 'dsa-w9-15' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-grp-15');
DELETE FROM dsa_problems WHERE id = 'dsa-w9-15';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-grp-16', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w9-16' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-grp-16' WHERE problem_id = 'dsa-w9-16' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-grp-16');
DELETE FROM dsa_problems WHERE id = 'dsa-w9-16';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-grp-17', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w9-17' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-grp-17' WHERE problem_id = 'dsa-w9-17' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-grp-17');
DELETE FROM dsa_problems WHERE id = 'dsa-w9-17';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-grp-18', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w9-18' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-grp-18' WHERE problem_id = 'dsa-w9-18' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-grp-18');
DELETE FROM dsa_problems WHERE id = 'dsa-w9-18';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-grp-19', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w9-19' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-grp-19' WHERE problem_id = 'dsa-w9-19' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-grp-19');
DELETE FROM dsa_problems WHERE id = 'dsa-w9-19';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-grp-20', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w9-20' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-grp-20' WHERE problem_id = 'dsa-w9-20' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-grp-20');
DELETE FROM dsa_problems WHERE id = 'dsa-w9-20';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dsu-01', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w10-01' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dsu-01' WHERE problem_id = 'dsa-w10-01' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dsu-01');
DELETE FROM dsa_problems WHERE id = 'dsa-w10-01';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dsu-02', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w10-02' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dsu-02' WHERE problem_id = 'dsa-w10-02' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dsu-02');
DELETE FROM dsa_problems WHERE id = 'dsa-w10-02';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dsu-03', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w10-03' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dsu-03' WHERE problem_id = 'dsa-w10-03' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dsu-03');
DELETE FROM dsa_problems WHERE id = 'dsa-w10-03';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dsu-04', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w10-04' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dsu-04' WHERE problem_id = 'dsa-w10-04' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dsu-04');
DELETE FROM dsa_problems WHERE id = 'dsa-w10-04';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dsu-05', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w10-05' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dsu-05' WHERE problem_id = 'dsa-w10-05' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dsu-05');
DELETE FROM dsa_problems WHERE id = 'dsa-w10-05';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dsu-06', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w10-06' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dsu-06' WHERE problem_id = 'dsa-w10-06' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dsu-06');
DELETE FROM dsa_problems WHERE id = 'dsa-w10-06';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dsu-07', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w10-07' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dsu-07' WHERE problem_id = 'dsa-w10-07' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dsu-07');
DELETE FROM dsa_problems WHERE id = 'dsa-w10-07';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dsu-08', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w10-08' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dsu-08' WHERE problem_id = 'dsa-w10-08' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dsu-08');
DELETE FROM dsa_problems WHERE id = 'dsa-w10-08';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dsu-09', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w10-09' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dsu-09' WHERE problem_id = 'dsa-w10-09' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dsu-09');
DELETE FROM dsa_problems WHERE id = 'dsa-w10-09';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dsu-10', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w10-10' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dsu-10' WHERE problem_id = 'dsa-w10-10' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dsu-10');
DELETE FROM dsa_problems WHERE id = 'dsa-w10-10';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dsu-11', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w10-11' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dsu-11' WHERE problem_id = 'dsa-w10-11' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dsu-11');
DELETE FROM dsa_problems WHERE id = 'dsa-w10-11';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dsu-12', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w10-12' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dsu-12' WHERE problem_id = 'dsa-w10-12' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dsu-12');
DELETE FROM dsa_problems WHERE id = 'dsa-w10-12';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dsu-13', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w10-13' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dsu-13' WHERE problem_id = 'dsa-w10-13' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dsu-13');
DELETE FROM dsa_problems WHERE id = 'dsa-w10-13';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dsu-14', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w10-14' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dsu-14' WHERE problem_id = 'dsa-w10-14' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dsu-14');
DELETE FROM dsa_problems WHERE id = 'dsa-w10-14';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dsu-15', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w10-15' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dsu-15' WHERE problem_id = 'dsa-w10-15' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dsu-15');
DELETE FROM dsa_problems WHERE id = 'dsa-w10-15';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dsu-16', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w10-16' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dsu-16' WHERE problem_id = 'dsa-w10-16' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dsu-16');
DELETE FROM dsa_problems WHERE id = 'dsa-w10-16';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dsu-17', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w10-17' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dsu-17' WHERE problem_id = 'dsa-w10-17' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dsu-17');
DELETE FROM dsa_problems WHERE id = 'dsa-w10-17';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dsu-18', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w10-18' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dsu-18' WHERE problem_id = 'dsa-w10-18' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dsu-18');
DELETE FROM dsa_problems WHERE id = 'dsa-w10-18';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dsu-19', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w10-19' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dsu-19' WHERE problem_id = 'dsa-w10-19' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dsu-19');
DELETE FROM dsa_problems WHERE id = 'dsa-w10-19';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dsu-20', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w10-20' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dsu-20' WHERE problem_id = 'dsa-w10-20' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dsu-20');
DELETE FROM dsa_problems WHERE id = 'dsa-w10-20';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dp-01', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w11-01' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dp-01' WHERE problem_id = 'dsa-w11-01' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dp-01');
DELETE FROM dsa_problems WHERE id = 'dsa-w11-01';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dp-02', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w11-02' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dp-02' WHERE problem_id = 'dsa-w11-02' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dp-02');
DELETE FROM dsa_problems WHERE id = 'dsa-w11-02';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dp-03', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w11-03' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dp-03' WHERE problem_id = 'dsa-w11-03' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dp-03');
DELETE FROM dsa_problems WHERE id = 'dsa-w11-03';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dp-04', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w11-04' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dp-04' WHERE problem_id = 'dsa-w11-04' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dp-04');
DELETE FROM dsa_problems WHERE id = 'dsa-w11-04';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dp-05', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w11-05' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dp-05' WHERE problem_id = 'dsa-w11-05' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dp-05');
DELETE FROM dsa_problems WHERE id = 'dsa-w11-05';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dp-06', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w11-06' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dp-06' WHERE problem_id = 'dsa-w11-06' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dp-06');
DELETE FROM dsa_problems WHERE id = 'dsa-w11-06';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dp-07', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w11-07' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dp-07' WHERE problem_id = 'dsa-w11-07' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dp-07');
DELETE FROM dsa_problems WHERE id = 'dsa-w11-07';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dp-08', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w11-08' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dp-08' WHERE problem_id = 'dsa-w11-08' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dp-08');
DELETE FROM dsa_problems WHERE id = 'dsa-w11-08';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dp-09', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w11-09' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dp-09' WHERE problem_id = 'dsa-w11-09' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dp-09');
DELETE FROM dsa_problems WHERE id = 'dsa-w11-09';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dp-10', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w11-10' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dp-10' WHERE problem_id = 'dsa-w11-10' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dp-10');
DELETE FROM dsa_problems WHERE id = 'dsa-w11-10';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dp-11', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w11-11' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dp-11' WHERE problem_id = 'dsa-w11-11' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dp-11');
DELETE FROM dsa_problems WHERE id = 'dsa-w11-11';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dp-12', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w11-12' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dp-12' WHERE problem_id = 'dsa-w11-12' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dp-12');
DELETE FROM dsa_problems WHERE id = 'dsa-w11-12';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dp-13', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w11-13' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dp-13' WHERE problem_id = 'dsa-w11-13' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dp-13');
DELETE FROM dsa_problems WHERE id = 'dsa-w11-13';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dp-14', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w11-14' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dp-14' WHERE problem_id = 'dsa-w11-14' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dp-14');
DELETE FROM dsa_problems WHERE id = 'dsa-w11-14';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dp-15', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w11-15' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dp-15' WHERE problem_id = 'dsa-w11-15' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dp-15');
DELETE FROM dsa_problems WHERE id = 'dsa-w11-15';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dp-16', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w11-16' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dp-16' WHERE problem_id = 'dsa-w11-16' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dp-16');
DELETE FROM dsa_problems WHERE id = 'dsa-w11-16';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dp-17', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w11-17' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dp-17' WHERE problem_id = 'dsa-w11-17' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dp-17');
DELETE FROM dsa_problems WHERE id = 'dsa-w11-17';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dp-18', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w11-18' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dp-18' WHERE problem_id = 'dsa-w11-18' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dp-18');
DELETE FROM dsa_problems WHERE id = 'dsa-w11-18';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dp-19', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w11-19' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dp-19' WHERE problem_id = 'dsa-w11-19' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dp-19');
DELETE FROM dsa_problems WHERE id = 'dsa-w11-19';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-dp-20', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w11-20' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-dp-20' WHERE problem_id = 'dsa-w11-20' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-dp-20');
DELETE FROM dsa_problems WHERE id = 'dsa-w11-20';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-adv-01', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w12-01' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-adv-01' WHERE problem_id = 'dsa-w12-01' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-adv-01');
DELETE FROM dsa_problems WHERE id = 'dsa-w12-01';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-adv-02', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w12-02' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-adv-02' WHERE problem_id = 'dsa-w12-02' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-adv-02');
DELETE FROM dsa_problems WHERE id = 'dsa-w12-02';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-adv-03', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w12-03' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-adv-03' WHERE problem_id = 'dsa-w12-03' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-adv-03');
DELETE FROM dsa_problems WHERE id = 'dsa-w12-03';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-adv-04', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w12-04' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-adv-04' WHERE problem_id = 'dsa-w12-04' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-adv-04');
DELETE FROM dsa_problems WHERE id = 'dsa-w12-04';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-adv-05', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w12-05' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-adv-05' WHERE problem_id = 'dsa-w12-05' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-adv-05');
DELETE FROM dsa_problems WHERE id = 'dsa-w12-05';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-adv-06', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w12-06' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-adv-06' WHERE problem_id = 'dsa-w12-06' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-adv-06');
DELETE FROM dsa_problems WHERE id = 'dsa-w12-06';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-adv-07', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w12-07' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-adv-07' WHERE problem_id = 'dsa-w12-07' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-adv-07');
DELETE FROM dsa_problems WHERE id = 'dsa-w12-07';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-adv-08', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w12-08' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-adv-08' WHERE problem_id = 'dsa-w12-08' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-adv-08');
DELETE FROM dsa_problems WHERE id = 'dsa-w12-08';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-adv-09', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w12-09' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-adv-09' WHERE problem_id = 'dsa-w12-09' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-adv-09');
DELETE FROM dsa_problems WHERE id = 'dsa-w12-09';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-adv-10', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w12-10' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-adv-10' WHERE problem_id = 'dsa-w12-10' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-adv-10');
DELETE FROM dsa_problems WHERE id = 'dsa-w12-10';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-adv-11', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w12-11' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-adv-11' WHERE problem_id = 'dsa-w12-11' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-adv-11');
DELETE FROM dsa_problems WHERE id = 'dsa-w12-11';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-adv-12', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w12-12' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-adv-12' WHERE problem_id = 'dsa-w12-12' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-adv-12');
DELETE FROM dsa_problems WHERE id = 'dsa-w12-12';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-adv-13', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w12-13' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-adv-13' WHERE problem_id = 'dsa-w12-13' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-adv-13');
DELETE FROM dsa_problems WHERE id = 'dsa-w12-13';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-adv-14', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w12-14' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-adv-14' WHERE problem_id = 'dsa-w12-14' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-adv-14');
DELETE FROM dsa_problems WHERE id = 'dsa-w12-14';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-adv-15', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w12-15' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-adv-15' WHERE problem_id = 'dsa-w12-15' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-adv-15');
DELETE FROM dsa_problems WHERE id = 'dsa-w12-15';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-adv-16', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w12-16' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-adv-16' WHERE problem_id = 'dsa-w12-16' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-adv-16');
DELETE FROM dsa_problems WHERE id = 'dsa-w12-16';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-adv-17', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w12-17' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-adv-17' WHERE problem_id = 'dsa-w12-17' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-adv-17');
DELETE FROM dsa_problems WHERE id = 'dsa-w12-17';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-adv-18', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w12-18' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-adv-18' WHERE problem_id = 'dsa-w12-18' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-adv-18');
DELETE FROM dsa_problems WHERE id = 'dsa-w12-18';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-adv-19', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w12-19' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-adv-19' WHERE problem_id = 'dsa-w12-19' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-adv-19');
DELETE FROM dsa_problems WHERE id = 'dsa-w12-19';
INSERT INTO dsa_problems (id, week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup)
  SELECT 'dsa-adv-20', week_number, topic_title, title, difficulty, is_core_120, is_top_100, pattern_tag, pattern_trigger, visualizer_type, statement_md, constraints_md, hints, approaches, test_cases, company_tags, interview_followup
  FROM dsa_problems WHERE id = 'dsa-w12-20' ON CONFLICT (id) DO NOTHING;
UPDATE user_dsa_progress up SET problem_id = 'dsa-adv-20' WHERE problem_id = 'dsa-w12-20' AND NOT EXISTS (SELECT 1 FROM user_dsa_progress u2 WHERE u2.user_id = up.user_id AND u2.problem_id = 'dsa-adv-20');
DELETE FROM dsa_problems WHERE id = 'dsa-w12-20';

COMMIT;

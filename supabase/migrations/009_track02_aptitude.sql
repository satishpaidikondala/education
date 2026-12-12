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

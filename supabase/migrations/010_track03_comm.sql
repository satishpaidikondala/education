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

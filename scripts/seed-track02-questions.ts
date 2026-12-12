import { z } from 'zod';
import { APTITUDE_QUESTIONS } from '../src/modules/aptitude/data/questions';
import { INTERVIEW_PUZZLES } from '../src/modules/aptitude/data/puzzles';

const QuestionSeedSchema = z.object({
  id: z.string().min(1),
  question_code: z.string().min(1),
  week_number: z.number().int().min(1).max(8),
  category: z.enum([
    'Quantitative Aptitude',
    'Logical Reasoning',
    'Data Interpretation',
    'Verbal',
    'Pseudocode',
  ]),
  topic: z.string().min(1),
  difficulty: z.enum(['Easy', 'Moderate', 'Difficult']),
  question_format: z.enum(['mcq', 'fub', 'di_set', 'essay']),
  target_time_sec: z.number().int().min(15).max(900),
  recognition_cue: z.string().min(5),
  shortcut_method_md: z.string().min(5),
  standard_method_md: z.string().min(5),
  question_text: z.string().min(10),
  correct_answer: z.string().min(1),
  company_tags: z.array(z.string()).min(1),
});

const PuzzleSeedSchema = z.object({
  puzzle_id: z.string().min(1),
  title: z.string().min(3),
  category: z.enum(['Lateral Thinking', 'Probability', 'Strategy']),
  difficulty: z.enum(['Easy', 'Moderate', 'Difficult']),
  problem_statement: z.string().min(10),
  hint_text: z.string().min(5),
  solution_md: z.string().min(5),
  company_tags: z.array(z.string()).min(1),
});

async function main() {
  const validQuestions = APTITUDE_QUESTIONS.map((q) => QuestionSeedSchema.parse(q));
  const validPuzzles = INTERVIEW_PUZZLES.map((p) => PuzzleSeedSchema.parse(p));

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    console.log(
      `Validated ${validQuestions.length} aptitude questions and ${validPuzzles.length} interview puzzles cleanly (Supabase env not set, dry-run only).`
    );
    return;
  }

  const { createClient } = await import('@supabase/supabase-js');
  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error: puzErr } = await supabase
    .from('interview_puzzles')
    .upsert(validPuzzles, { onConflict: 'puzzle_id' });
  if (puzErr) throw puzErr;

  const { error: qErr } = await supabase.from('aptitude_questions').upsert(
    APTITUDE_QUESTIONS.map((q) => ({
      question_code: q.question_code,
      week_number: q.week_number,
      category: q.category,
      topic: q.topic,
      difficulty: q.difficulty,
      question_format: q.question_format,
      target_time_sec: q.target_time_sec,
      recognition_cue: q.recognition_cue,
      formula_notes_md: q.formula_notes_md,
      di_passage_or_chart: q.di_passage_or_chart,
      question_text: q.question_text,
      options: q.options,
      correct_answer: q.correct_answer,
      numeric_tolerance: q.numeric_tolerance,
      standard_method_md: q.standard_method_md,
      shortcut_method_md: q.shortcut_method_md,
      company_tags: q.company_tags,
      related_interview_puzzle_id: q.related_interview_puzzle_id,
    })),
    { onConflict: 'question_code' }
  );
  if (qErr) throw qErr;

  console.log(
    `Seeded ${validQuestions.length} aptitude questions and ${validPuzzles.length} interview puzzles into Supabase.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

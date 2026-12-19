import { DsaWorkspace } from '@/components/tracks/dsa/DsaWorkspace';
import { getDsaCatalogProblems } from '@/lib/queries/dsa-problems';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';
import { CURRICULUM_WEEKS } from '@/modules/dsa/data/curriculum';
import { getAllProgress, getLessonProgress } from '@/modules/dsa/store';
import { getSupabaseUserProgressBundle } from '@/modules/dsa/supabaseStore';
import type { UserProblemProgress } from '@/shared/types';

export const dynamic = 'force-dynamic';

export default async function DsaTrackPage() {
  const problems = await getDsaCatalogProblems({ includeHidden: false });
  let progress: Record<string, UserProblemProgress> = {};
  let lessonProgress: Record<string, boolean> = {};
  let dbWarning: string | null = null;
  let userId = 'demo-local';

  if (!getSupabaseEnv().isConfigured) {
    progress = getAllProgress();
    lessonProgress = getLessonProgress();
  } else {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        userId = user.id;
        const bundle = await getSupabaseUserProgressBundle(supabase, user.id);
        progress = bundle.progress;
        lessonProgress = bundle.lesson_progress;
        dbWarning = bundle.db_warning ?? null;
      }
    } catch {
      // Allow workspace render with empty initial progress if session/db query transiently fails
    }
  }

  return (
    <DsaWorkspace
      userId={userId}
      initialWeeks={CURRICULUM_WEEKS}
      initialProblems={problems}
      initialProgress={progress}
      initialLessonProgress={lessonProgress}
      initialDbWarning={dbWarning}
    />
  );
}

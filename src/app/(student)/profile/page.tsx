import { redirect } from 'next/navigation';
import { UserCheck } from 'lucide-react';
import { ProfilePreferencesForm } from '@/components/student/ProfilePreferencesForm';
import { getDemoSessionFromCookies } from '@/lib/auth/demo-server';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';
import { resolveUserDisplayName } from '@/lib/queries/student-dashboard';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  let fullName = 'Student Profile';
  let email = 'student@demo.local';
  let collegeName = 'Demo Engineering College';
  let graduationYear = 2026;
  let targetRole = 'SDE-1 (Product / Core)';
  let weeklyHours = 15;
  let dailyTarget = 2;
  let skillLevel: 'beginner' | 'intermediate' | 'advanced' = 'intermediate';

  if (!getSupabaseEnv().isConfigured) {
    const demo = await getDemoSessionFromCookies();
    if (!demo) {
      redirect('/login?redirectTo=/profile');
    }
    fullName = demo.fullName;
    email = demo.email;
    collegeName = demo.collegeName;
    graduationYear = demo.graduationYear;
    targetRole = demo.targetRole;
    weeklyHours = demo.weeklyStudyHours;
    dailyTarget = demo.dailyProblemTarget;
    skillLevel =
      demo.skillLevel === 'beginner' ||
      demo.skillLevel === 'intermediate' ||
      demo.skillLevel === 'advanced'
        ? demo.skillLevel
        : 'intermediate';
  } else {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect('/login?redirectTo=/profile');
    }

    const [{ data: profileRow }, { data: studentRow }] = await Promise.all([
      supabase.from('profiles').select('full_name, email').eq('id', user.id).maybeSingle(),
      supabase
        .from('student_profiles')
        .select(
          'college_name, graduation_year, skill_level, target_role, weekly_study_hours, daily_problem_target'
        )
        .eq('user_id', user.id)
        .maybeSingle(),
    ]);

    fullName = resolveUserDisplayName(profileRow?.full_name, user);
    email = profileRow?.email ?? user.email ?? '';
    collegeName = studentRow?.college_name ?? 'Not specified';
    graduationYear = studentRow?.graduation_year ?? 2026;
    targetRole = studentRow?.target_role ?? 'SDE-1 (Product / Core)';
    weeklyHours = studentRow?.weekly_study_hours ?? 15;
    dailyTarget = studentRow?.daily_problem_target ?? 2;
    skillLevel =
      studentRow?.skill_level === 'beginner' ||
      studentRow?.skill_level === 'intermediate' ||
      studentRow?.skill_level === 'advanced'
        ? studentRow.skill_level
        : 'beginner';
  }

  return (
    <div className="px-5 py-8">
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-7 shadow-2xs">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">{fullName}</h1>
            <p className="text-xs text-slate-500">{email}</p>
          </div>
        </div>

        <dl className="mt-5 grid gap-4 text-xs sm:grid-cols-2">
          <div>
            <dt className="text-slate-400">College / University</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">{collegeName}</dd>
          </div>
          <div>
            <dt className="text-slate-400">Graduation Year</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">{graduationYear}</dd>
          </div>
        </dl>

        <ProfilePreferencesForm
          initialTargetRole={targetRole}
          initialWeeklyHours={weeklyHours}
          initialDailyTarget={dailyTarget}
          initialSkillLevel={skillLevel}
        />
      </div>
    </div>
  );
}

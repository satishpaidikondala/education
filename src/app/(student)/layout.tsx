import { StudentNavbar } from '@/components/student/StudentNavbar';
import { getStudentDashboardData } from '@/lib/queries/student-dashboard';

export const dynamic = 'force-dynamic';

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const summary = await getStudentDashboardData().catch(() => null);

  return (
    <StudentNavbar
      fullName={summary?.profile.full_name ?? 'Student'}
      email={summary?.profile.email ?? 'student@demo.local'}
      dailyStreak={summary?.profile.daily_streak ?? 0}
      solvedToday={summary?.profile.solved_today ?? 0}
      dailyTarget={summary?.profile.daily_problem_target ?? 2}
      jobBoardUnlocked={summary?.dsa_stats.job_board_unlocked ?? false}
    >
      {children}
    </StudentNavbar>
  );
}

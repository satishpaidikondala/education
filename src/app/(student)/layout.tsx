import type { Metadata } from 'next';
import { StudentNavbar } from '@/components/student/StudentNavbar';
import { getStudentNavbarSummary } from '@/lib/queries/student-dashboard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const summary = await getStudentNavbarSummary().catch(() => null);

  return (
    <StudentNavbar
      fullName={summary?.full_name ?? 'Student'}
      email={summary?.email ?? 'student@demo.local'}
      dailyStreak={summary?.daily_streak ?? 0}
      solvedToday={summary?.solved_today ?? 0}
      dailyTarget={summary?.daily_problem_target ?? 2}
      jobBoardUnlocked={summary?.job_board_unlocked ?? false}
    >
      {children}
    </StudentNavbar>
  );
}

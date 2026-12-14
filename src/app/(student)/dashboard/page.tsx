import { redirect } from 'next/navigation';
import { ConsistencyHeatmap } from '@/components/student/ConsistencyHeatmap';
import { DailyGoalBanner } from '@/components/student/DailyGoalBanner';
import { PlacementMilestoneCard } from '@/components/student/PlacementMilestoneCard';
import { Track01MasteryCard } from '@/components/student/Track01MasteryCard';
import {
  getFirstProblemFallback,
  getStudentDashboardData,
} from '@/lib/queries/student-dashboard';

export const dynamic = 'force-dynamic';

export default async function StudentDashboardPage() {
  const data = await getStudentDashboardData();
  if (!data) {
    redirect('/login?redirectTo=/dashboard');
  }

  const firstProblem = getFirstProblemFallback();

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-5 py-7">
      <DailyGoalBanner
        profile={data.profile}
        lastActiveProblem={data.last_active_problem}
        totalSolvedCount={data.dsa_stats.solved_independent + data.dsa_stats.solved_with_hint}
        firstProblemId={firstProblem.problem_id}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <Track01MasteryCard
          stats={data.dsa_stats}
          weakestPattern={data.weakest_pattern}
        />
        <ConsistencyHeatmap
          cells={data.heatmap}
          solvedLast30Days={data.solved_last_30_days}
        />
        <PlacementMilestoneCard
          stats={data.dsa_stats}
          capstonesVerified={data.capstones_verified}
        />
      </div>
    </div>
  );
}

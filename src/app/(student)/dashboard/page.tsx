import { redirect } from 'next/navigation';
import { ConsistencyHeatmap } from '@/components/student/ConsistencyHeatmap';
import { DailyGoalBanner } from '@/components/student/DailyGoalBanner';
import { PlacementMilestoneCard } from '@/components/student/PlacementMilestoneCard';
import { SpacedRepetitionCard } from '@/components/student/SpacedRepetitionCard';
import { Track01MasteryCard } from '@/components/student/Track01MasteryCard';
import { Track02SpeedReadinessCard } from '@/components/student/Track02SpeedReadinessCard';
import { Track03CommReadinessCard } from '@/components/student/Track03CommReadinessCard';
import { Track04CoreCsCard } from '@/components/student/Track04CoreCsCard';
import { Track05RoleReadinessCard } from '@/components/student/Track05RoleReadinessCard';
import { getAptitudeWorkspaceData } from '@/lib/queries/aptitude';
import { getCommWorkspaceData } from '@/lib/queries/comm';
import { getCoreCsWorkspaceData } from '@/lib/queries/core-cs';
import { getRoleTracksDashboardSummary } from '@/lib/queries/role-tracks';
import {
  getFirstProblemFallback,
  getStudentDashboardData,
} from '@/lib/queries/student-dashboard';

export const dynamic = 'force-dynamic';

export default async function StudentDashboardPage() {
  const [data, aptitude, comm, coreCs] = await Promise.all([
    getStudentDashboardData(),
    getAptitudeWorkspaceData().catch(() => null),
    getCommWorkspaceData().catch(() => null),
    getCoreCsWorkspaceData().catch(() => null),
  ]);
  if (!data) {
    redirect('/login?redirectTo=/dashboard');
  }

  const roleSummary = await getRoleTracksDashboardSummary(data.profile.target_role).catch(
    () => null
  );

  const firstProblem = getFirstProblemFallback();

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-5 py-7">
      <DailyGoalBanner
        profile={data.profile}
        dueRevisionsCount={data.dsa_stats.due_revisions_count}
        lastActiveProblem={data.last_active_problem}
        totalSolvedCount={data.dsa_stats.solved_independent + data.dsa_stats.solved_with_hint}
        firstProblemId={firstProblem.problem_id}
      />

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <SpacedRepetitionCard
            dueRevisions={data.due_revisions}
            dueCount={data.dsa_stats.due_revisions_count}
            nextUpcomingDue={data.dsa_stats.next_upcoming_due}
          />
          <ConsistencyHeatmap
            cells={data.heatmap}
            solvedLast30Days={data.solved_last_30_days}
          />
        </div>

        <div className="space-y-5 lg:col-span-4">
          <Track01MasteryCard
            stats={data.dsa_stats}
            weakestPattern={data.weakest_pattern}
          />
          {aptitude && <Track02SpeedReadinessCard stats={aptitude.summary} />}
          {comm && <Track03CommReadinessCard stats={comm.summary} />}
          {coreCs && <Track04CoreCsCard stats={coreCs.summary} />}
          {roleSummary && <Track05RoleReadinessCard summary={roleSummary} />}
          <PlacementMilestoneCard
            stats={data.dsa_stats}
            capstonesVerified={data.capstones_verified}
          />
        </div>
      </div>
    </div>
  );
}

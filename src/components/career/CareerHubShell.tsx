'use client';

import { useState } from 'react';
import { Briefcase, FileText, MessageSquare, Timer } from 'lucide-react';
import type { CareerHubData } from '@/lib/queries/career';
import { GatedJobBoardTab } from './GatedJobBoardTab';
import { HrStarPrepTab } from './HrStarPrepTab';
import { MockAssessmentsTab } from './MockAssessmentsTab';
import { ResumeToolkitTab } from './ResumeToolkitTab';

export function CareerHubShell({ data }: { data: CareerHubData }) {
  const [activeTab, setActiveTab] = useState<'resume' | 'mocks' | 'hr' | 'jobs'>('resume');

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-5 py-7">
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Career &amp; Job-Cracking Toolkit
              </h1>
              <p className="text-xs text-slate-500">
                ATS resume templates, timed 75-minute placement mocks, STAR behavioral prep, and
                milestone-gated referrals.
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 tabular-nums">
            Track 01 Mastery: {data.eligibility.current_completion_pct}% (
            {data.eligibility.solved_independent}/{data.eligibility.total_problems})
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {[
            { id: 'resume' as const, label: '1. ATS Resume & Profile Kit', icon: FileText },
            { id: 'mocks' as const, label: '2. Timed Placement Mocks', icon: Timer },
            { id: 'hr' as const, label: '3. HR STAR Prep Bank (25)', icon: MessageSquare },
            {
              id: 'jobs' as const,
              label: `4. Job & Referral Board (${data.jobs.length})`,
              icon: Briefcase,
            },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === id
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'resume' && <ResumeToolkitTab initialChecklist={data.checklistCompleted} />}
      {activeTab === 'mocks' && (
        <MockAssessmentsTab mockTests={data.mockTests} attempts={data.mockAttempts} />
      )}
      {activeTab === 'hr' && <HrStarPrepTab initialDrafts={data.hrStarDrafts} />}
      {activeTab === 'jobs' && (
        <GatedJobBoardTab
          eligibility={data.eligibility}
          jobs={data.jobs}
          initialApplications={data.jobApplications}
        />
      )}
    </div>
  );
}

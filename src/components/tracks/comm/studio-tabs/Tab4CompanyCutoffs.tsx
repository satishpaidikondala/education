'use client';

import Link from 'next/link';
import { Award, Briefcase, ExternalLink, ShieldCheck } from 'lucide-react';
import type { CommPrompt } from '@/modules/comm/types';

export function Tab4CompanyCutoffs({ prompt }: { prompt: CommPrompt }) {
  return (
    <div className="mx-auto max-w-4xl space-y-5 p-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
          <Briefcase className="h-4 w-4 text-blue-600" />
          Recruiter Communication Cutoffs
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {prompt.company_tags.map((tag) => (
            <span
              key={tag}
              className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {[
            {
              company: 'Accenture & Deloitte',
              target: 'CEFR B1+ / B2 (GSE 59-68)',
              detail: 'Eliminates automated communication rejection filters (65%+ clarity + <=2 fillers/100w).',
            },
            {
              company: 'Cognizant GenC, HCLTech & Capgemini',
              target: 'Versant 59+ • Email >= 12 WPM / 90%',
              detail: 'Zero re-record speaking windows; concise active-voice status updates.',
            },
          ].map((card) => (
            <div key={card.company} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                {card.company}
              </div>
              <p className="mt-1 text-xs font-semibold text-blue-700">{card.target}</p>
              <p className="mt-1 text-xs text-slate-600">{card.detail}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 p-5">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900">
            <Award className="h-4 w-4 text-blue-600" />
            Ready to test under zero-rerecord exam timing?
          </div>
          <p className="mt-1 text-xs text-blue-800">
            Run the 6-part Versant Placement Mock Simulator to measure Speaking, Listening, Reading &amp; Typing GSE.
          </p>
        </div>

        <Link
          href="/tracks/communication/versant/versant-mock-1"
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          Launch Versant Mock #1
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

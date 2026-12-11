import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { SignOutButton } from '@/components/auth/SignOutButton';

export default async function StudentDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-5 py-10">
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-7 shadow-2xs">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              Student Workspace
            </span>
            <h1 className="mt-1.5 text-xl font-bold text-slate-900">Student Dashboard</h1>
            <p className="mt-0.5 text-xs text-slate-500">Signed in as {user.email}</p>
          </div>
          <SignOutButton />
        </div>

        <p className="mt-4 text-xs leading-relaxed text-slate-600">
          Phase 1 auth &amp; onboarding guard passed. Phase 3 &amp; Phase 4 will populate the
          Spaced-Repetition Queue, Track 01 (DSA) live mastery, Capstones, and Career Toolkit here.
        </p>
      </div>
    </div>
  );
}

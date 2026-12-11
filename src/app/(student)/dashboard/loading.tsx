export default function StudentDashboardLoading() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse space-y-5 px-5 py-7">
      <div className="h-36 rounded-2xl border border-slate-200 bg-white" />
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <div className="h-64 rounded-2xl border border-slate-200 bg-white" />
          <div className="h-52 rounded-2xl border border-slate-200 bg-white" />
        </div>
        <div className="space-y-5 lg:col-span-4">
          <div className="h-64 rounded-2xl border border-slate-200 bg-white" />
          <div className="h-52 rounded-2xl border border-slate-200 bg-white" />
        </div>
      </div>
    </div>
  );
}

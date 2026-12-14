export default function StudentDashboardLoading() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse space-y-5 px-5 py-7">
      <div className="h-36 rounded-2xl border border-slate-200 bg-white" />
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="h-64 rounded-2xl border border-slate-200 bg-white" />
        <div className="h-64 rounded-2xl border border-slate-200 bg-white" />
        <div className="h-64 rounded-2xl border border-slate-200 bg-white" />
      </div>
    </div>
  );
}

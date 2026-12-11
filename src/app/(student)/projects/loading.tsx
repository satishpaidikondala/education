export default function ProjectsLoading() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse space-y-5 px-5 py-7">
      <div className="h-24 rounded-2xl border border-slate-200 bg-white" />
      <div className="h-14 rounded-2xl border border-slate-200 bg-white" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-56 rounded-2xl border border-slate-200 bg-white" />
        <div className="h-56 rounded-2xl border border-slate-200 bg-white" />
        <div className="h-56 rounded-2xl border border-slate-200 bg-white" />
        <div className="h-56 rounded-2xl border border-slate-200 bg-white" />
      </div>
    </div>
  );
}

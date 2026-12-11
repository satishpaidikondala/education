export default function CareerLoading() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse space-y-5 px-5 py-7">
      <div className="h-32 rounded-2xl border border-slate-200 bg-white" />
      <div className="grid gap-4 md:grid-cols-3">
        <div className="h-44 rounded-2xl border border-slate-200 bg-white" />
        <div className="h-44 rounded-2xl border border-slate-200 bg-white" />
        <div className="h-44 rounded-2xl border border-slate-200 bg-white" />
      </div>
      <div className="h-64 rounded-2xl border border-slate-200 bg-white" />
    </div>
  );
}

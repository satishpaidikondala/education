export default function AptitudeTrackLoading() {
  return (
    <div className="mx-auto max-w-[1560px] animate-pulse space-y-4 px-5 py-6">
      <div className="h-12 rounded-2xl bg-slate-200/70" />
      <div className="h-14 rounded-2xl bg-slate-200/70" />
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="h-96 rounded-2xl bg-slate-200/70 lg:col-span-3" />
        <div className="h-96 rounded-2xl bg-slate-200/70 lg:col-span-9" />
      </div>
    </div>
  );
}

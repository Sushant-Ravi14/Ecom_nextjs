export default function AdminLoading() {
  return (
    <div className="space-y-6">
      <div className="h-10 w-56 animate-pulse rounded-lg bg-slate-800" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="h-28 animate-pulse rounded-2xl bg-slate-800" />
        <div className="h-28 animate-pulse rounded-2xl bg-slate-800" />
        <div className="h-28 animate-pulse rounded-2xl bg-slate-800" />
      </div>
      <div className="h-64 animate-pulse rounded-2xl bg-slate-800" />
    </div>
  );
}

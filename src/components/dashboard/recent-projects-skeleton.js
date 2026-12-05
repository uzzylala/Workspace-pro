export default function RecentProjectsSkeleton() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-2">
      <div className="h-5 w-36 animate-pulse rounded bg-slate-200" />

      <div className="mt-2 h-4 w-56 animate-pulse rounded bg-slate-100" />

      <div className="mt-8 space-y-7">
        {[1, 2, 3].map((item) => (
          <div key={item}>
            <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />

            <div className="mt-2 h-3 w-56 animate-pulse rounded bg-slate-100" />

            <div className="mt-4 h-2 animate-pulse rounded-full bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

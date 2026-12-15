export default function RecentProjectsSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-2"
    >
      <div className="h-5 w-36 rounded bg-slate-200 dark:bg-slate-700" />

      <div className="mt-2 h-4 w-56 rounded bg-slate-100 dark:bg-slate-800" />

      <div className="mt-8 space-y-7">
        {[1, 2, 3].map((item) => (
          <div key={item}>
            <div className="h-4 w-40 rounded bg-slate-200 dark:bg-slate-700" />

            <div className="mt-2 h-3 w-56 rounded bg-slate-100 dark:bg-slate-800" />

            <div className="mt-4 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800" />
          </div>
        ))}
      </div>
    </div>
  );
}

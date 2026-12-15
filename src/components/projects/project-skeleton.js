export default function ProjectSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="rounded-xl border border-slate-200 bg-white p-5"
        >
          <div className="flex items-start justify-between">
            <div className="h-9 w-9 rounded-lg bg-slate-100" />
            <div className="h-5 w-5 rounded bg-slate-100" />
          </div>

          <div className="mt-5 h-5 w-3/4 rounded bg-slate-200" />

          <div className="mt-3 space-y-2">
            <div className="h-3 w-full rounded bg-slate-100" />
            <div className="h-3 w-2/3 rounded bg-slate-100" />
          </div>

          <div className="mt-5 flex items-center justify-between">
            <div className="h-3 w-16 rounded bg-slate-100" />
            <div className="h-3 w-24 rounded bg-slate-100" />
          </div>

          <div className="mt-3 h-2 rounded-full bg-slate-100" />

          <div className="mt-4 h-6 w-24 rounded-full bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

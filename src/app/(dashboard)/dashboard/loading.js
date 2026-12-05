export default function Loading() {
    console.log("Loading dashboard loaded")
  return (
    <div className="mx-auto max-w-7xl animate-pulse space-y-8">
      <div>
        <div className="h-4 w-32 rounded bg-slate-200" />
        <div className="mt-3 h-8 w-64 rounded bg-slate-200" />
        <div className="mt-3 h-4 w-80 rounded bg-slate-100" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-36 rounded-xl border border-slate-200 bg-white"
          />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="h-80 rounded-xl border border-slate-200 bg-white lg:col-span-2" />
        <div className="h-80 rounded-xl border border-slate-200 bg-white" />
      </div>
    </div>
  );
}


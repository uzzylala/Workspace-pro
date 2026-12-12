export default function TaskTimeline({ createdAt, dueDate }) {
  const created = new Date(createdAt);

  const isOverdue =
    dueDate &&
    new Date(dueDate).getTime() < new Date().setHours(0, 0, 0, 0);

  const formattedCreated = created.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const formattedDue = dueDate
    ? new Date(dueDate).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "No deadline set";

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-sm font-semibold text-slate-900">
        Task Timeline
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <rect x="3" y="4" width="18" height="17" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">
              Created on
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {formattedCreated}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
              isOverdue
                ? "bg-red-50 text-red-600"
                : "bg-emerald-50 text-emerald-600"
            }`}
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">
              Due date
            </p>

            <p
              className={`mt-1 text-sm font-semibold ${
                isOverdue ? "text-red-600" : "text-slate-900"
              }`}
            >
              {formattedDue}
            </p>

            {isOverdue && (
              <p className="mt-1 text-xs font-medium text-red-600">
                Overdue
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
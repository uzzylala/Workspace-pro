"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";

import { loadMoreActivities } from "@/app/(dashboard)/activity/actions";
import { formatRelativeTime } from "@/lib/activity/format-relative-time";

export default function ActivityList(props) {
  return (
    <ActivityListContent
      key={`${JSON.stringify(props.initialActivities)}:${props.initialHasMore}`}
      {...props}
    />
  );
}

function ActivityListContent({
  initialActivities,
  initialHasMore,
  compact = false,
}) {
  const [activities, setActivities] = useState(initialActivities);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const displayedActivities = compact
    ? activities.slice(0, 5)
    : activities;

  function handleLoadMore() {
    setError("");

    startTransition(async () => {
      const nextPage = page + 1;

      const result = await loadMoreActivities(nextPage);

      if (!result.success) {
        setError(result.message || "Could not load more activities.");
        return;
      }

      setActivities((current) => [
        ...current,
        ...result.activities,
      ]);

      setPage(nextPage);
      setHasMore(result.hasMore);
    });
  }

  return (
    <>
      {displayedActivities.length === 0 ? (
        <div className="flex min-h-40 flex-col items-center justify-center text-center">
          <p className="font-medium text-slate-700 dark:text-slate-200">
            No activity yet
          </p>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Workspace activities will appear here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {displayedActivities.map((activity) => (
            <div
              key={activity.id}
              className={`flex flex-col gap-2 py-4 transition-colors hover:bg-slate-50/60 dark:hover:bg-slate-800/50 sm:flex-row sm:items-start sm:justify-between ${
                compact ? "py-3 sm:gap-3" : ""
              }`}
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {activity.description}
                </p>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {activity.actor_role
                    ? `${activity.actor_role.charAt(0).toUpperCase()}${activity.actor_role.slice(1)} • ${activity.actor_name || "Former user"}`
                    : activity.actor_name || "Former user"}
                </p>
              </div>

              <time
                dateTime={new Date(activity.created_at).toISOString()}
                className="shrink-0 text-xs text-slate-400 dark:text-slate-500"
                suppressHydrationWarning
              >
                {formatRelativeTime(activity.created_at)}
              </time>
            </div>
          ))}
        </div>
      )}

      {error && !compact && (
        <p className="mt-4 text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}

      {!compact && hasMore && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={isPending}
            aria-busy={isPending}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition duration-150 hover:bg-slate-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {isPending && (
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin text-slate-500 dark:text-slate-400" />
            )}
            <span>{isPending ? "Loading" : "Load more"}</span>
          </button>
        </div>
      )}
    </>
  );
}

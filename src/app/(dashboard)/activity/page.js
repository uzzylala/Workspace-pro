import { connection } from "next/server";

import { requireWorkspace } from "@/lib/auth/require-workspace";
import { getWorkspaceActivities } from "@/lib/activity/get-workspace-activities";
import { formatRelativeTime } from "@/lib/activity/format-relative-time";
import ActivityList from "@/components/activity/activity-list";

export default async function ActivityPage() {
  await connection();

  const workspace = await requireWorkspace();

  const { activities, total, hasMore } = await getWorkspaceActivities(
    workspace.id,
  );

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Activity
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Keep track of everything happening in your workspace.
        </p>
      </div>

      {/* Activity summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm text-slate-500">Total activities</p>

        <p className="mt-2 text-3xl font-bold text-slate-900">{total}</p>
      </div>

      {/* Activity timeline */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="border-b border-slate-100 pb-5">
          <h2 className="font-semibold text-slate-900">Workspace history</h2>

          <p className="mt-1 text-sm text-slate-500">
            Recent actions performed by workspace members.
          </p>
        </div>

        {activities.length === 0 ? (
          <div className="flex min-h-60 flex-col items-center justify-center text-center">
            <p className="font-medium text-slate-700">No activity yet</p>

            <p className="mt-2 text-sm text-slate-500">
              Workspace activities will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {/* {activities.map((activity) => (
              <div
                key={activity.id}
                className="flex flex-col gap-2 py-5 sm:flex-row sm:items-start sm:justify-between"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {activity.description}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {activity.actor_role
                      ? `${activity.actor_role.charAt(0).toUpperCase()}${activity.actor_role.slice(1)} • ${activity.actor_name || "Former user"}`
                      : activity.actor_name || "Former user"}
                  </p>
                </div>

                <time
                  dateTime={new Date(activity.created_at).toISOString()}
                  className="shrink-0 text-xs text-slate-400"
                >
                  {formatRelativeTime(activity.created_at)}
                </time>
              </div>
            ))} */}
            <ActivityList
              key={workspace.id}
              initialActivities={activities}
              initialHasMore={hasMore}
            />
          </div>
        )}
      </section>
    </div>
  );
}

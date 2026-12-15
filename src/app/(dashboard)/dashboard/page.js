import { connection } from "next/server";
import DashboardGreeting from "@/components/dashboard/dashboard-greeting";

import { Suspense } from "react";
import RecentProjects from "@/components/dashboard/recent-projects";
import RecentProjectsSkeleton from "@/components/dashboard/recent-projects-skeleton";
import { getDashboardStats } from "@/lib/data";

import Link from "next/link";

import { requireWorkspace } from "@/lib/auth/require-workspace";
import { getWorkspaceActivities } from "@/lib/activity/get-workspace-activities";
import ActivityList from "@/components/activity/activity-list";

export default async function DashboardPage() {
  await connection();

  const workspace = await requireWorkspace();

  const { activities } = await getWorkspaceActivities(workspace.id, 1, 5);
  const stats = await getDashboardStats();

  
const statistics = [
  {
    title: "Projects",
    value: stats.total_projects,
    description: `${stats.pending_projects} pending`,
  },
  {
    title: "Tasks",
    value: stats.total_tasks,
    description: `${stats.pending_tasks} pending`,
  },
  {
    title: "Workspace members",
    value: stats.total_members,
  },
];


  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-8">
      {/* Page heading */}
      <DashboardGreeting />

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statistics.map((stat) => (
          <div
            key={stat.title}
            className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {stat.title}
            </p>

            <div className="mt-3 flex items-baseline justify-between gap-4">
              <p className="text-3xl font-medium tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
                {stat.value}
              </p>

              {stat.description && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {stat.description}
                </p>
              )}
            </div>
          </div>
        ))}
      </section>

      {/* Main dashboard content/Recent Projects */}
      <section className="grid gap-6 lg:grid-cols-3">
        <Suspense fallback={<RecentProjectsSkeleton />}>
          <RecentProjects />
        </Suspense>

        {/* This is the recent activity component */}

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-slate-100">Recent Activity</h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Latest workspace updates.
              </p>
            </div>

            <Link
              href="/activity"
              className="text-sm font-medium text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              View all
            </Link>
          </div>

          <div className="mt-4">
            <ActivityList
              key={workspace.id}
              initialActivities={activities}
              initialHasMore={false}
              compact
            />
          </div>
        </div>
      </section>
    </div>
  );
}

import { connection } from "next/server";
import {
  FolderKanban,
  CheckCircle2,
  Clock3,
  Users,
  ArrowUpRight,
} from "lucide-react";

import DashboardGreeting from "@/components/dashboard/dashboard-greeting";

import { Suspense } from "react";
import RecentProjects from "@/components/dashboard/recent-projects";
import RecentProjectsSkeleton from "@/components/dashboard/recent-projects-skeleton";
import { getDashboardStats } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth/get-current-user";

import Link from "next/link";

import { requireWorkspace } from "@/lib/auth/require-workspace";
import { getWorkspaceActivities } from "@/lib/activity/get-workspace-activities";
import ActivityList from "@/components/activity/activity-list";

export default async function DashboardPage() {
  await connection();
  const user = await getCurrentUser();

  const workspace = await requireWorkspace();

  const { activities } = await getWorkspaceActivities(workspace.id, 1, 5);
  const stats = await getDashboardStats();

  const statistics = [
    {
      title: "Total Projects",
      value: stats.total_projects,
      description: "Across your workspace",
      icon: FolderKanban,
      color: "bg-indigo-100 text-indigo-600",
    },
    {
      title: "Completed Tasks",
      value: stats.completed_tasks,
      description: "Tasks completed",
      icon: CheckCircle2,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      title: "Pending Tasks",
      value: stats.pending_tasks,
      description: "Tasks awaiting completion",
      icon: Clock3,
      color: "bg-amber-100 text-amber-600",
    },
    {
      title: "Team Members",
      value: "8",
      description: "Active workspace members",
      icon: Users,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Page heading */}
      <DashboardGreeting name={user?.name?.trim().split(/\s+/)[0] || "there"} />

      {/* Statistics */}
      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <div className={`rounded-lg p-2 ${stat.color}`}>
                  <Icon size={20} />
                </div>
              </div>

              <h2 className="mt-5 text-3xl font-bold text-slate-900">
                {stat.value}
              </h2>

              <p className="mt-2 text-xs text-slate-500">{stat.description}</p>
            </div>
          );
        })}
      </section>

      {/* Main dashboard content/Recent Projects */}
      <section className="grid gap-6 lg:grid-cols-3">
        <Suspense fallback={<RecentProjectsSkeleton />}>
          <RecentProjects />
        </Suspense>

        {/* This is the recent activity component */}

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">Recent Activity</h2>

              <p className="mt-1 text-sm text-slate-500">
                Latest workspace updates.
              </p>
            </div>

            <Link
              href="/activity"
              className="text-sm font-medium text-indigo-600 transition hover:text-indigo-700"
            >
              View all
            </Link>
          </div>

          <div className="mt-4">
            <ActivityList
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

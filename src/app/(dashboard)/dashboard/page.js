import {
  FolderKanban,
  CheckCircle2,
  Clock3,
  Users,
  ArrowUpRight,
} from "lucide-react";

import { Suspense } from "react";
import RecentProjects from "@/components/dashboard/recent-projects";
import RecentProjectsSkeleton from "@/components/dashboard/recent-projects-skeleton";

const statistics = [
  {
    title: "Total Projects",
    value: "12",
    description: "Across your workspace",
    icon: FolderKanban,
    color: "bg-indigo-100 text-indigo-600",
  },
  {
    title: "Completed Tasks",
    value: "48",
    description: "Tasks completed this month",
    icon: CheckCircle2,
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    title: "Pending Tasks",
    value: "16",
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

export default function DashboardPage() {
  console.log("dashboard loaded")
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Page heading */}
      <div>
        <p className="text-sm text-slate-500">
          Friday, December 4, 2026
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          Welcome back!
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Here's what's happening in your workspace today.
        </p>
      </div>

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

              <p className="mt-2 text-xs text-slate-500">
                {stat.description}
              </p>
            </div>
          );
        })}
      </section>

      {/* Main dashboard content/Recent Projects */}
      <section className="grid gap-6 lg:grid-cols-3">
        <Suspense fallback={<RecentProjectsSkeleton />}>
          <RecentProjects />
        </Suspense>
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">
                Recent Projects
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Keep track of your ongoing work.
              </p>
            </div>

            <ArrowUpRight size={20} className="text-slate-400" />
          </div>

          <div className="mt-8 flex min-h-40 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 text-center">
            <FolderKanban size={28} className="text-slate-300" />

            <p className="mt-3 text-sm font-medium text-slate-700">
              No projects yet
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Your projects will appear here.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-semibold text-slate-900">
            Recent Activity
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Latest workspace updates.
          </p>

          <div className="mt-8 flex min-h-40 flex-col items-center justify-center text-center">
            <Clock3 size={28} className="text-slate-300" />

            <p className="mt-3 text-sm font-medium text-slate-700">
              No recent activity
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Activity will appear here.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

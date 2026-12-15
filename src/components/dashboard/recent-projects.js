import Link from "next/link";
import { getRecentProjects } from "@/lib/data";
import { ArrowUpRight, FolderKanban } from "lucide-react";

export default async function RecentProjects() {
  const projects = await getRecentProjects();
  const recentProjects = projects.slice(0, 3);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Recent Projects
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Keep track of your ongoing work.
          </p>
        </div>

        <Link
          href="/projects"
          className="flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
        >
          View all
          <ArrowUpRight size={16} />
        </Link>
      </div>

      {recentProjects.length === 0 ? (
        <div className="mt-8 flex min-h-40 flex-col items-center justify-center text-center">
          <FolderKanban size={28} className="text-slate-300 dark:text-slate-600" />

          <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">
            No projects yet
          </p>

          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            Your projects will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {recentProjects.map((project) => (
            <div key={project.id}>
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {project.name}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {project.description}
                  </p>
                </div>

                <span className="inline-flex shrink-0 items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      project.status === "Completed"
                        ? "bg-emerald-600"
                        : "bg-indigo-600"
                    }`}
                  />
                  {project.status}
                </span>
              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500"
                  style={{ width: `${project.progress}%` }}
                />
              </div>

              <p className="mt-1 text-right text-xs text-slate-500 dark:text-slate-400">
                {project.progress}% complete
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

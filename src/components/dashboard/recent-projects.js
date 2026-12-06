
import Link from "next/link";
import { getRecentProjects } from "@/lib/data";
import { ArrowUpRight, FolderKanban } from "lucide-react";

export default async function RecentProjects() {
  const projects = await getRecentProjects();

  return (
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

      {projects.length === 0 ? (
        <div className="mt-8 flex min-h-40 flex-col items-center justify-center text-center">
          <FolderKanban size={28} className="text-slate-300" />

          <p className="mt-3 text-sm font-medium text-slate-700">
            No projects yet
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Your projects will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {projects.map((project) => (
            <div key={project.id}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <Link
                    href={`/projects/${project.id}`}
                    className="text-sm font-semibold text-slate-800 hover:text-indigo-600"
                  >
                    {project.name}
                  </Link>

                  <p className="mt-1 text-xs text-slate-500">
                    {project.description}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                    project.status === "Completed"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-indigo-50 text-indigo-700"
                  }`}
                >
                  {project.status}
                </span>
              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-indigo-600"
                  style={{ width: `${project.progress}%` }}
                />
              </div>

              <p className="mt-1 text-right text-xs text-slate-500">
                {project.progress}% complete
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

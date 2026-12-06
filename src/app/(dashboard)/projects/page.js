import Link from "next/link";
import { ArrowUpRight, FolderKanban } from "lucide-react";
import { getRecentProjects } from "@/lib/data";
import CreateProjectButton from "@/components/projects/create-project-button";

export default async function ProjectsPage() {
  const projects = await getRecentProjects();

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Projects
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage and track all your workspace projects.
          </p>
        </div>

        <CreateProjectButton />
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => (
          <Link
            key={project.id}
            href={`/projects/${project.id}`}
            className="group rounded-xl border border-slate-200 bg-white p-6 transition hover:border-indigo-300 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
                <FolderKanban size={22} />
              </div>

              <ArrowUpRight
                size={19}
                className="text-slate-400 transition group-hover:text-indigo-600"
              />
            </div>

            <h2 className="mt-5 font-semibold text-slate-900">
              {project.name}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {project.description}
            </p>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                {project.status}
              </span>

              <span className="text-xs font-semibold text-indigo-600">
                {project.progress}% complete
              </span>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-600"
                style={{ width: `${project.progress}%` }}
              />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
import { Suspense } from "react";

import { getProjects } from "@/lib/data";
import { requireWorkspaceRole } from "@/lib/auth/require-workspace-role";

import CreateProjectButton from "@/components/projects/create-project-button";
import ProjectSearch from "@/components/projects/project-search";
import ProjectStatusFilter from "@/components/projects/project-status-filter";
import ProjectResults from "@/components/projects/project-results";

export default function ProjectsPage({ searchParams }) {
  return (
    <Suspense fallback={<p className="p-6">Loading projects...</p>}>
      <ProjectsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ProjectsContent({ searchParams }) {
  const params = await searchParams;

  const workspace = await requireWorkspaceRole([
    "owner",
    "admin",
    "member",
  ]);

  const canManageProjects = ["owner", "admin"].includes(workspace.role);

  const search = params.search || "";
  const status = params.status || "";
  const page = params.page || "1";

  const initialData = await getProjects({
    search,
    status,
    page,
    limit: 6,
  });

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Projects
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage and track all your workspace projects.
            </p>
          </div>

          {canManageProjects && <CreateProjectButton />}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Suspense
            fallback={
              <div className="h-11 w-full max-w-md rounded-lg bg-slate-100" />
            }
          >
            <ProjectSearch />
          </Suspense>

          <Suspense
            fallback={
              <div className="h-11 w-full rounded-lg bg-slate-100 sm:w-48" />
            }
          >
            <ProjectStatusFilter />
          </Suspense>
        </div>
      </div>

      <Suspense fallback={<p>Loading projects...</p>}>
        <ProjectResults initialData={initialData} />
      </Suspense>
    </div>
  );
}

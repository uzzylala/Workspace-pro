import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FolderKanban,
  Users
} from "lucide-react";

import { getCurrentUser } from "@/lib/auth/get-current-user";
import { requireWorkspaceRole } from "@/lib/auth/require-workspace-role";
import CreateTaskForm from "@/components/projects/create-task-form";
import {
  getProjectById,
  getTasksByProjectId,
  getFilteredTasks,
} from "@/lib/data";
import EditProjectButton from "@/components/projects/edit-project-button";
import DeleteProjectButton from "@/components/projects/delete-project-button";
import TaskSearch from "@/components/projects/task-search";
import TaskFilters from "@/components/projects/task-filters";
import TaskResults from "@/components/projects/task-results";

function ProjectLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-8 w-48 rounded bg-slate-200" />
      <div className="h-40 rounded-xl bg-white" />
    </div>
  );
}

async function ProjectContent({ params, searchParams }) {
  const { projectId } = await params;
  const queryParams = await searchParams;

  const workspace = await requireWorkspaceRole([
    "owner",
    "admin",
    "member",
  ]);
  const currentUser = await getCurrentUser();

  const canManageProjects = ["owner", "admin"].includes(
    workspace.role
  );

  const search = queryParams.search || "";
  const status = queryParams.status || "";
  const priority = queryParams.priority || "";
  const page = queryParams.page || "1";

  const project = await getProjectById(projectId);

  if (!project) {
    notFound();
  }

  const [tasks, filteredData] = await Promise.all([
    getTasksByProjectId(projectId),
    getFilteredTasks({
      projectId,
      search,
      status,
      priority,
      page,
      limit: 6,
    }),
  ]);

  // Calculate task statistics
  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const totalTasks = tasks.length;

  const assignedMembersCount = new Set(
  tasks.flatMap((task) =>
    task.assigned_members.map((member) => member.user_id)
  )
).size;

  const progress =
    totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Back navigation */}
      <Link
        href="/projects"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft size={17} />
        Back to projects
      </Link>

      {/* Project heading */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <FolderKanban size={17} />
            Projects
          </div>

          <h1 className="mt-3 text-2xl font-bold text-slate-900">
            {project.name}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {project.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="w-fit rounded-full bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700">
            {totalTasks === 0
              ? "Not Started"
              : completedTasks === totalTasks
                ? "Completed"
                : "In Progress"}
          </span>

          {canManageProjects && (
            <>
              <EditProjectButton projectId={projectId} />
              <DeleteProjectButton projectId={project.id} />
            </>
          )}
        </div>
      </div>

      {/* Project statistics */}
      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
              <FolderKanban size={20} />
            </div>

            <p className="text-sm text-slate-500">
              Project progress
            </p>
          </div>

          <p className="mt-5 text-3xl font-bold text-slate-900">
            {progress}%
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
              <CheckCircle2 size={20} />
            </div>

            <p className="text-sm text-slate-500">
              Completed tasks
            </p>
          </div>

          <p className="mt-5 text-3xl font-bold text-slate-900">
            {completedTasks}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
              <Clock3 size={20} />
            </div>

            <p className="text-sm text-slate-500">
              Pending tasks
            </p>
          </div>

          <p className="mt-5 text-3xl font-bold text-slate-900">
            {pendingTasks}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
  <div className="flex items-center gap-3">
    <div className="rounded-lg bg-violet-50 p-2 text-violet-600">
      <Users size={20} />
    </div>

    <p className="text-sm text-slate-500">
      Assigned Members
    </p>
  </div>

  <p className="mt-5 text-3xl font-bold text-slate-900">
    {assignedMembersCount}
  </p>
</div>
      </section>

      {/* Project overview */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-semibold text-slate-900">
          Project overview
        </h2>

        <div className="mt-5 flex items-center justify-between text-sm">
          <span className="text-slate-500">
            Overall completion
          </span>

          <span className="font-semibold text-slate-900">
            {progress}%
          </span>
        </div>

        <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Project tasks */}
        <div className="mt-8 border-t border-slate-100 pt-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">
              Project Tasks
            </h2>

            <Link
              href={`/projects/${projectId}/board`}
              className="ml-auto mr-4 text-sm font-medium text-indigo-600"
            >
              Board view
            </Link>

            <span className="text-sm text-slate-500">
              {totalTasks} {totalTasks === 1 ? "task" : "tasks"}
            </span>
          </div>

          <div className="mt-5 space-y-3">
            <Suspense fallback={<p>Loading search...</p>}>
              <TaskSearch />
            </Suspense>

            <Suspense fallback={<p>Loading filters...</p>}>
              <TaskFilters />
            </Suspense>
          </div>

          <Suspense fallback={<p className="mt-5">Loading tasks...</p>}>
            <TaskResults
  projectId={projectId}
  initialData={filteredData}
  currentUserId={currentUser.id}
  currentUserRole={workspace.role}
/>
          </Suspense>
        </div>

        <div className="mt-8 flex items-center gap-2 text-sm text-slate-500">
          <CalendarDays size={17} />
          Project ID: {project.id}
        </div>
      </section>

      {/* Create new task - owners and admins only */}
      {canManageProjects && (
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-semibold text-slate-900">
            Create a new task
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Add a task to this project.
          </p>

          <div className="mt-6">
            <CreateTaskForm projectId={projectId} />
          </div>
        </section>
      )}
    </div>
  );
}

export async function generateMetadata({ params }) {
  const { projectId } = await params;

  const project = await getProjectById(projectId);

  if (!project) {
    return {
      title: "Project Not Found",
    };
  }

  return {
    title: project.name,
    description: project.description,
  };
}

export default function ProjectDetailsPage({ params, searchParams }) {
  return (
    <Suspense fallback={<ProjectLoading />}>
      <ProjectContent
        params={params}
        searchParams={searchParams}
      />
    </Suspense>
  );
}

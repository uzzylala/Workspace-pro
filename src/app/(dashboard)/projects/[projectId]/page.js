import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FolderKanban,
} from "lucide-react";

import CreateTaskForm from "@/components/projects/create-task-form";
import { getProjectById } from "@/lib/data";

function ProjectLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-8 w-48 rounded bg-slate-200" />
      <div className="h-40 rounded-xl bg-white" />
    </div>
  );
}

async function ProjectContent({ params }) {
  const { projectId } = await params;

  const project = await getProjectById(projectId);

  if (!project) {
    notFound();
  }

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
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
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

        <span className="w-fit rounded-full bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700">
          {project.status}
        </span>
      </div>

      {/* Project statistics */}
      <section className="grid gap-5 sm:grid-cols-3">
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
            {project.progress}%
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
            8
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
            4
          </p>
        </div>
      </section>

      {/* Project progress */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-semibold text-slate-900">
          Project overview
        </h2>

        <div className="mt-5 flex items-center justify-between text-sm">
          <span className="text-slate-500">
            Overall completion
          </span>

          <span className="font-semibold text-slate-900">
            {project.progress}%
          </span>
        </div>

        <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-600"
            style={{ width: `${project.progress}%` }}
          />
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6">
            <h2 className="font-semibold text-slate-900">
                Project Tasks
            </h2>

            <Link
                href={`/projects/${projectId}/tasks/task-1`}
                className="mt-4 block rounded-lg border border-slate-200 p-4 transition hover:border-indigo-300 hover:bg-indigo-50/50"
            >
                <p className="text-sm font-semibold text-slate-800">
                    Create homepage design
                </p>

                <p className="mt-1 text-xs text-slate-500">
                    High priority · In Progress
                </p>
            </Link>
        </div>
       

        <div className="mt-8 flex items-center gap-2 text-sm text-slate-500">
          <CalendarDays size={17} />
          Project ID: {project.id}
        </div>
      </section>

       {/* create new task */}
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

export default function ProjectDetailsPage({ params }) {
  return (
    <Suspense fallback={<ProjectLoading />}>
      <ProjectContent params={params} />
    </Suspense>
  );
}

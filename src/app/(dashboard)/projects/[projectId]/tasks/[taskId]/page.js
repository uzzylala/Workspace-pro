import { notFound } from "next/navigation";
import Link from "next/link";
import { getTaskById } from "@/lib/data";
import TaskStatusForm from "@/components/projects/task-status-form";

export default async function TaskDetailsPage({ params }) {
  const { taskId, projectId } = await params;

  const task = await getTaskById(taskId);

  if (!task || String(task.project_id) !== projectId) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href={`/projects/${projectId}`}
        className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
      >
        ← Back to project
      </Link>

      <div className="rounded-xl border border-slate-200 bg-white p-8">
        <h1 className="text-2xl font-bold text-slate-900">
          {task.title}
        </h1>

        <p className="mt-4 leading-7 text-slate-600">
          {task.description}
        </p>

        <div className="mt-6 flex gap-3">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs text-indigo-700">
            {task.status}
          </span>

          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs text-amber-700">
            {task.priority} Priority
          </span>
        </div>

        <TaskStatusForm
          taskId={String(task.id)}
          projectId={projectId}
          currentStatus={task.status}
        />
      </div>
    </div>
  );
}

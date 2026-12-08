import { Suspense } from "react";
import TaskModal from "@/components/projects/task-modal";
import { getTaskById } from "@/lib/data";
import { notFound } from "next/navigation";

export default function InterceptedTaskPage({ params }) {
  return (
    <Suspense fallback={null}>
      <TaskContent params={params} />
    </Suspense>
  );
}

async function TaskContent({ params }) {
  const { projectId, taskId } = await params;

  const task = await getTaskById(taskId);

  if (!task) {
    notFound();
  }

  return (
    <TaskModal projectId={projectId} taskId={taskId}>
      <div>
        <h3 className="text-xl font-bold text-slate-900">
          {task.title}
        </h3>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          {task.description}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
            {task.status}
          </span>

          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
            {task.priority} Priority
          </span>
        </div>
      </div>
    </TaskModal>
  );
}
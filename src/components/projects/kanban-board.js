"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";

import { updateTaskStatus } from "@/app/(dashboard)/projects/[projectId]/tasks/actions";

const COLUMNS = ["Pending", "In Progress", "Completed"];

export default function KanbanBoard({ projectId, tasks }) {
  const router = useRouter();
  const [optimisticTasks, setOptimisticTasks] = useState(tasks);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setOptimisticTasks(tasks);
  }, [tasks]);

  // Picks up teammates' changes while the tab is visible.
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 15000);
    return () => clearInterval(timer);
  }, [router]);

  function move(taskId, status) {
    const task = optimisticTasks.find(
      (item) => String(item.id) === String(taskId)
    );
    if (!task || task.status === status) return;

    const previousTasks = optimisticTasks;
    const data = new FormData();
    data.set("taskId", task.id);
    data.set("projectId", projectId);
    data.set("status", status);
    setError("");

    setOptimisticTasks((current) =>
      current.map((item) =>
        String(item.id) === String(task.id) ? { ...item, status } : item
      )
    );

    startTransition(async () => {
      const result = await updateTaskStatus(null, data);
      if (result?.success === false) {
        setOptimisticTasks(previousTasks);
        setError(result.message);
      }
    });
  }

  return (
    <div aria-busy={isPending} className="relative">
      {isPending && (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-white/70 backdrop-blur-[1px]"
        >
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm">
            <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
            <span>Updating board...</span>
          </div>
        </div>
      )}
      {error && <p role="alert" className="mb-3 text-sm text-red-600">{error}</p>}
      <div className="grid gap-4 md:grid-cols-3">
        {COLUMNS.map((column) => (
          <section
            key={column}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              move(event.dataTransfer.getData("text/plain"), column);
            }}
            className="min-h-64 rounded-xl bg-slate-100 p-3"
          >
            <h2 className="mb-3 text-sm font-semibold text-slate-700">
              {column} ({optimisticTasks.filter((task) => task.status === column).length})
            </h2>
            <div className="space-y-3">
              {optimisticTasks
                .filter((task) => task.status === column)
                .map((task) => (
                  <article
                    key={task.id}
                    draggable
                    onDragStart={(event) =>
                      event.dataTransfer.setData("text/plain", String(task.id))
                    }
                    className="motion-fade-up cursor-grab rounded-lg border border-slate-200 bg-white p-3 transition duration-150 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-sm active:cursor-grabbing"
                  >
                    <Link
                      href={`/projects/${projectId}/tasks/${task.id}`}
                      className="text-sm font-medium text-slate-900 hover:text-indigo-600"
                    >
                      {task.title}
                    </Link>
                    <p className="mt-1 text-xs text-slate-500">{task.priority} priority</p>
                    <select
                      aria-label={`Status of ${task.title}`}
                      value={task.status}
                      disabled={isPending}
                      onChange={(event) => move(task.id, event.target.value)}
                      className="mt-2 w-full rounded border border-slate-200 p-1 text-xs"
                    >
                      {COLUMNS.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                  </article>
                ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

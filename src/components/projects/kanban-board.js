"use client";

import { useEffect, useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { LayoutGroup, motion } from "motion/react";

import { updateTaskStatus } from "@/app/(dashboard)/projects/[projectId]/tasks/actions";

const COLUMNS = ["Pending", "In Progress", "Completed"];

export default function KanbanBoard({ projectId, tasks }) {
  const router = useRouter();
  const [optimisticTasks, setOptimisticTasks] = useOptimistic(
    tasks,
    (currentTasks, update) =>
      currentTasks.map((item) =>
        String(item.id) === String(update.taskId)
          ? { ...item, status: update.status }
          : item
      )
  );
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  // Picks up teammates' changes while the tab is visible.
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 15000);
    return () => clearInterval(timer);
  }, [router]);

  function move(taskId, status) {
    if (isPending) return;

    const task = optimisticTasks.find(
      (item) => String(item.id) === String(taskId)
    );
    if (!task || task.status === status) return;

    const data = new FormData();
    data.set("taskId", task.id);
    data.set("projectId", projectId);
    data.set("status", status);
    setError("");

    startTransition(async () => {
      setOptimisticTasks({
        taskId: task.id,
        status,
      });

      const result = await updateTaskStatus(null, data);

      if (result?.success === false) {
        setError(result.message);
        return;
      }

      // Read the committed status from the refreshed Server Component data.
      router.refresh();
    });
  }

  return (
    <div aria-busy={isPending} className="relative">
      {isPending && (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-white/70 backdrop-blur-[1px] dark:bg-slate-950/70"
        >
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            <Loader2 className="h-4 w-4 animate-spin text-indigo-600 dark:text-indigo-400" />
            <span>Updating board...</span>
          </div>
        </div>
      )}
      {error && (
        <p role="alert" className="mb-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      <LayoutGroup id={`kanban-${projectId}`}>
        <div className="grid gap-4 md:grid-cols-3">
          {COLUMNS.map((column) => (
            <section
              key={column}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                move(event.dataTransfer.getData("text/plain"), column);
              }}
              className="min-h-64 rounded-xl bg-slate-100 p-3 dark:bg-slate-900/70 dark:ring-1 dark:ring-slate-800"
            >
              <h2 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                {column} ({optimisticTasks.filter((task) => task.status === column).length})
              </h2>
              <div className="space-y-3">
                {optimisticTasks
                  .filter((task) => task.status === column)
                  .map((task) => (
                    <motion.article
                      key={task.id}
                      layout="position"
                      layoutId={`task-${task.id}`}
                      transition={{ layout: { duration: 0.22, ease: [0.22, 1, 0.36, 1] } }}
                      draggable
                      onDragStart={(event) =>
                        event.dataTransfer.setData("text/plain", String(task.id))
                      }
                      whileTap={{ scale: 0.99 }}
                      className="cursor-grab rounded-lg border border-slate-200 bg-white p-3 transition-colors hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-sm active:cursor-grabbing dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/40"
                    >
                      <Link
                        href={`/projects/${projectId}/tasks/${task.id}`}
                        className="text-sm font-medium text-slate-900 hover:text-indigo-600 dark:text-slate-100 dark:hover:text-indigo-400"
                      >
                        {task.title}
                      </Link>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {task.priority} priority
                      </p>
                      <select
                        aria-label={`Status of ${task.title}`}
                        value={task.status}
                        disabled={isPending}
                        onChange={(event) => move(task.id, event.target.value)}
                        className="mt-2 w-full rounded border border-slate-200 bg-white p-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {COLUMNS.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                    </motion.article>
                  ))}
              </div>
            </section>
          ))}
        </div>
      </LayoutGroup>
    </div>
  );
}

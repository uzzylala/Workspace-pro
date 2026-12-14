"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";

import TaskSkeleton from "./task-skeleton";

export default function TaskResults(props) {
  return (
    <TaskResultsContent
      key={JSON.stringify(props.initialData)}
      {...props}
    />
  );
}

function TaskResultsContent({
  projectId,
  initialData,
  currentUserId,
  currentUserRole,
}) {
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  const [data, setData] = useState(initialData);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const isFirstRender = useRef(true);

  const isMember = currentUserRole === "member";

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const controller = new AbortController();

    async function fetchTasks() {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch(
          `/api/projects/${projectId}/tasks${
            queryString ? `?${queryString}` : ""
          }`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Unable to load tasks.");
        }

        const result = await response.json();

        setData(result);
      } catch (error) {
        if (error.name !== "AbortError") {
          setError("Something went wrong while loading tasks.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchTasks();

    return () => controller.abort();
  }, [projectId, queryString]);

  function changePage(page) {
    const params = new URLSearchParams(searchParams.toString());

    params.set("page", String(page));

    window.history.replaceState(
      null,
      "",
      `?${params.toString()}`
    );
  }

  const {
    tasks,
    totalTasks,
    totalPages,
    currentPage,
    pageSize,
  } = data;

  const start =
    totalTasks === 0
      ? 0
      : (currentPage - 1) * pageSize + 1;

  const end = Math.min(currentPage * pageSize, totalTasks);

  return (
    <div aria-busy={isLoading}>
      {error && (
        <p role="alert" className="mb-4 text-sm text-red-600">
          {error}
        </p>
      )}

      {isLoading ? (
        <TaskSkeleton />
      ) : tasks.length === 0 ? (
        <p className="mt-5 text-sm text-slate-500">
          No matching tasks found.
        </p>
      ) : (
        <div className="mt-5 space-y-3">
          {tasks.map((task) => {
            const isAssigned = task.assigned_members?.some(
              (member) =>
                member.user_id?.toLowerCase() ===
                currentUserId?.toLowerCase()
            );

            const hasAccess = !isMember || isAssigned;

            const taskContent = (
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="break-words text-sm font-semibold text-slate-800 [overflow-wrap:anywhere]">
                      {task.title}
                    </h3>

                    {isMember && (
                      hasAccess ? (
                        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                          Assigned to you
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                          <Lock size={12} />
                          No access
                        </span>
                      )
                    )}
                  </div>

                  <p className="mt-1 line-clamp-2 text-xs text-slate-500 [overflow-wrap:anywhere]">
                    {task.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                    {task.priority}
                  </span>

                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                    {task.status}
                  </span>
                </div>
              </div>
            );

            return hasAccess ? (
              <Link
                key={task.id}
                href={`/projects/${projectId}/tasks/${task.id}`}
                className="block rounded-lg border border-slate-200 p-4 transition hover:border-indigo-300 hover:bg-indigo-50/50"
              >
                {taskContent}
              </Link>
            ) : (
              <div
                key={task.id}
                aria-disabled="true"
                className="cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 p-4 opacity-75"
              >
                {taskContent}
              </div>
            );
          })}
        </div>
      )}

      {totalPages > 0 && (
        <div className="mt-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-slate-500">
            Showing {start}–{end} of {totalTasks} tasks
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => changePage(currentPage - 1)}
              disabled={currentPage <= 1 || isLoading}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-slate-600">
              Page {currentPage} of {totalPages}
            </span>

            <button
              type="button"
              onClick={() => changePage(currentPage + 1)}
              disabled={currentPage >= totalPages || isLoading}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

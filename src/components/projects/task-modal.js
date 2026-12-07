"use client";

import { useRouter } from "next/navigation";
import { X } from "lucide-react";

export default function TaskModal({
  children,
  projectId,
  taskId,
}) {
  const router = useRouter();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
      onClick={() => router.back()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        className="flex min-w-0 max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Fixed modal header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2
            id="task-modal-title"
            className="text-lg font-semibold text-slate-900"
          >
            Task Details
          </h2>

          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Close task details"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Vertically scrollable content */}
        <div className="min-h-0 min-w-0 w-full flex-1 overflow-y-auto overflow-x-hidden p-5">
          <div className="min-w-0 max-w-full [overflow-wrap:anywhere]">
            {children}
          </div>
        </div>

        {/* Fixed modal footer */}
        <div className="shrink-0 border-t border-slate-100 px-6 py-4">
          <a
            href={`/projects/${projectId}/tasks/${taskId}`}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            Open Task →
          </a>
        </div>
      </div>
    </div>
  );
}

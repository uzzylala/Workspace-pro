"use client";

import { useRouter } from "next/navigation";
// import Link from "next/link";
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
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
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

        {children}

        <div className="mt-6 border-t border-slate-100 pt-4">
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

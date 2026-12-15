"use client";

import InlineSpinner from "@/components/ui/inline-spinner";

import { useActionState, useEffect } from "react";

import { useToast } from "@/components/providers/toast-provider";
import { updateTaskStatus } from "@/app/(dashboard)/projects/[projectId]/tasks/actions";

const initialState = {
  success: false,
  message: "",
};

export default function TaskStatusForm({
  taskId,
  projectId,
  currentStatus,
}) {
  const { showToast } = useToast();

  const [state, formAction, isPending] = useActionState(
    updateTaskStatus,
    initialState
  );

  useEffect(() => {
    if (state.success) {
      showToast("Task status updated successfully");
    }
  }, [state.success, showToast]);

  return (
    <form action={formAction} className="mt-8 border-t border-slate-100 pt-6">
      <input type="hidden" name="taskId" value={taskId} />
      <input type="hidden" name="projectId" value={projectId} />

      <label
        htmlFor="status"
        className="block text-sm font-medium text-slate-700"
      >
        Update task status
      </label>

      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <select
          id="status"
          name="status"
          defaultValue={currentStatus}
          disabled={isPending}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 sm:flex-1"
        >
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="inline-flex items-center justify-center gap-2">{isPending && <InlineSpinner />}{isPending ? "Updating" : "Update Status"}</span>
        </button>
      </div>

      {state.message && !state.success && (
        <p className="mt-3 text-sm text-red-600" aria-live="polite">
          {state.message}
        </p>
      )}
    </form>
  );
}

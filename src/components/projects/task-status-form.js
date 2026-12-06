"use client";

import { useActionState } from "react";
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
  const [state, formAction, isPending] = useActionState(
    updateTaskStatus,
    initialState
  );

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
          {isPending ? "Updating..." : "Update Status"}
        </button>
      </div>

      {state.message && (
        <p
          className={`mt-3 text-sm ${
            state.success ? "text-emerald-600" : "text-red-600"
          }`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}

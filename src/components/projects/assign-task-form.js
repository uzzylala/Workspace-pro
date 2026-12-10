"use client";

import { useActionState, useEffect } from "react";

import { useToast } from "@/components/providers/toast-provider";
import { assignTask } from "@/app/(dashboard)/projects/[projectId]/tasks/actions";

const initialState = {
  success: false,
  message: "",
};

export default function AssignTaskForm({
  taskId,
  projectId,
  assignableMembers,
  currentAssigneeId,
}) {
  const { showToast } = useToast();

  const [state, formAction, isPending] = useActionState(
    assignTask,
    initialState
  );

  useEffect(() => {
    if (state.success) {
      showToast("Task assignment updated successfully");
    }
  }, [state.success, showToast]);

  return (
    <form action={formAction} className="border-t border-slate-100 pt-6">
      <input type="hidden" name="taskId" value={taskId} />
      <input type="hidden" name="projectId" value={projectId} />

      <label
        htmlFor="assigneeId"
        className="block text-sm font-medium text-slate-700"
      >
        Assign task to
      </label>

      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <select
          id="assigneeId"
          name="assigneeId"
          defaultValue={currentAssigneeId || ""}
          disabled={isPending || assignableMembers.length === 0}
          required
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 sm:flex-1"
        >
          <option value="" disabled>
            Select a workspace member
          </option>

          {assignableMembers.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name || member.email} ({member.role})
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={isPending || assignableMembers.length === 0}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? "Assigning..." : "Assign Task"}
        </button>
      </div>

      {assignableMembers.length === 0 && (
        <p className="mt-2 text-sm text-slate-500">
          No eligible workspace members are available.
        </p>
      )}

      {state.message && !state.success && (
        <p className="mt-3 text-sm text-red-600" aria-live="polite">
          {state.message}
        </p>
      )}
    </form>
  );
}

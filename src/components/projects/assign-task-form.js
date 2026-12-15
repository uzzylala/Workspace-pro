"use client";

import InlineSpinner from "@/components/ui/inline-spinner";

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
  currentAssigneeIds = [],
}) {
  const { showToast } = useToast();

  const [state, formAction, isPending] = useActionState(
    assignTask,
    initialState
  );

  useEffect(() => {
    if (state.success) {
      showToast(state.message);
    }
  }, [state.success, state.message, showToast]);

  return (
    <form action={formAction} className="border-t border-slate-100 pt-6">
      <input type="hidden" name="taskId" value={taskId} />
      <input type="hidden" name="projectId" value={projectId} />

      <div>
        <p className="text-sm font-medium text-slate-700">
          Assign task to
        </p>

        <p className="mt-1 text-xs text-slate-500">
          Select one or more workspace members.
        </p>
      </div>

      {assignableMembers.length > 0 ? (
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {assignableMembers.map((member) => (
            <label
              key={member.id}
              className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 p-3 transition hover:bg-slate-50"
            >
              <input
  type="checkbox"
  name="assigneeIds"
  value={member.id}
  defaultChecked={currentAssigneeIds.includes(member.id)}
  disabled={isPending}
  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
/>

              <span className="text-sm text-slate-700">
                {member.name || member.email}
                <span className="ml-1 text-xs text-slate-400">
                  ({member.role})
                </span>
              </span>
            </label>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-sm text-slate-500">
          No eligible workspace members are available.
        </p>
      )}

      <button
        type="submit"
        disabled={isPending || assignableMembers.length === 0}
        className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className="inline-flex items-center justify-center gap-2">{isPending && <InlineSpinner />}{isPending ? "Assigning" : "Assign Selected Members"}</span>
      </button>

      {state.message && !state.success && (
        <p className="mt-3 text-sm text-red-600" aria-live="polite">
          {state.message}
        </p>
      )}
    </form>
  );
}

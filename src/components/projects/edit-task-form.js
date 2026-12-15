"use client";

import InlineSpinner from "@/components/ui/inline-spinner";

import { useActionState, useEffect, useState } from "react";

import { useToast } from "@/components/providers/toast-provider";
import { updateTask } from "@/app/(dashboard)/projects/[projectId]/tasks/actions";

const initialState = {
  success: false,
  message: "",
};

export default function EditTaskForm({
  task,
  projectId,
  onCancel,
}) {
  const { showToast } = useToast();

  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(
    task.description || ""
  );
  const [priority, setPriority] = useState(task.priority);
  const [dueDate, setDueDate] = useState(
  task.due_date
    ? new Date(task.due_date).toISOString().slice(0, 10)
    : ""
);

  const [state, formAction, isPending] = useActionState(
    updateTask,
    initialState
  );

  useEffect(
    function () {
      if (state.success) {
        showToast("Task updated successfully");
        onCancel();
      }
    },
    [state.success, onCancel, showToast]
  );

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="taskId" value={String(task.id)} />
      <input type="hidden" name="projectId" value={projectId} />

      <div>
        <label
          htmlFor="title"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Task Title
        </label>

        <input
          id="title"
          name="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          disabled={isPending}
          className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm outline-none focus:border-indigo-500 disabled:opacity-60"
        />
      </div>

      <div>
        <label
          htmlFor="description"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Description
        </label>

        <textarea
          id="description"
          name="description"
          rows={4}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          disabled={isPending}
          className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm outline-none focus:border-indigo-500 disabled:opacity-60"
        />
      </div>

      <div>
        <label
          htmlFor="priority"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Priority
        </label>

        <select
          id="priority"
          name="priority"
          value={priority}
          onChange={(event) => setPriority(event.target.value)}
          disabled={isPending}
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm outline-none focus:border-indigo-500 disabled:opacity-60"
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>

        <div>
  <label
    htmlFor="dueDate"
    className="mb-2 block text-sm font-medium text-slate-700"
  >
    Due Date (Optional)
  </label>

  <input
    id="dueDate"
    name="dueDate"
    type="date"
    value={dueDate}
    onChange={(event) => setDueDate(event.target.value)}
    disabled={isPending}
    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm outline-none focus:border-indigo-500 disabled:opacity-60"
  />

  <p className="mt-1 text-xs text-slate-500">
    Leave empty to remove the existing deadline.
  </p>
</div>
      </div>

      {state.message && !state.success && (
        <p className="text-sm text-red-600" aria-live="polite">
          {state.message}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition duration-150 hover:bg-indigo-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100"
        >
          <span className="inline-flex items-center justify-center gap-2">{isPending && <InlineSpinner />}{isPending ? "Saving" : "Save Changes"}</span>
        </button>

        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="rounded-lg border border-slate-300 px-5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

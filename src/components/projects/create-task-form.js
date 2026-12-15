"use client";

import InlineSpinner from "@/components/ui/inline-spinner";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { useToast } from "@/components/providers/toast-provider";
import { createTask } from "@/app/(dashboard)/projects/[projectId]/tasks/actions";

const initialState = {
  success: false,
  message: "",
};

export default function CreateTaskForm({ projectId }) {
  const router = useRouter();
  const { showToast } = useToast();

  const [state, formAction, isPending] = useActionState(
    createTask,
    initialState
  );

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");

  useEffect(() => {
    if (state.success) {
      setTitle("");
      setDescription("");
      setPriority("Medium");
      setDueDate("");

      showToast("Task created successfully");
      router.refresh();
    }
  }, [state, router, showToast]);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="projectId" value={projectId} />

      <div>
        <label htmlFor="title">Task title</label>
        <input
          id="title"
          name="title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Design the login page"
          className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm"
          disabled={isPending}
        />
      </div>

      <div>
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          rows={4}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Describe what needs to be done..."
          className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm"
          disabled={isPending}
        />
      </div>

      <div>
        <label htmlFor="priority">Priority</label>
        <select
          id="priority"
          name="priority"
          value={priority}
          onChange={(event) => setPriority(event.target.value)}
          className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm"
          disabled={isPending}
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>

      </div>
      <div>
  <label htmlFor="dueDate">Due date (optional)</label>
  <input
    id="dueDate"
    name="dueDate"
    type="date"
    value={dueDate}
    onChange={(event) => setDueDate(event.target.value)}
    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm"
    disabled={isPending}
  />
  <p className="mt-1 text-xs text-slate-500">
    Set a deadline for completing this task.
  </p>
</div>

      {state.message && !state.success && (
        <p aria-live="polite" className="text-sm text-red-600">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition duration-150 hover:bg-indigo-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
      >
        <span className="inline-flex items-center justify-center gap-2">{isPending && <InlineSpinner />}{isPending ? "Creating task" : "Create task"}</span>
      </button>
    </form>
  );
}

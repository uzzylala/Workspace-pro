
"use client";

import { useActionState, useEffect, useState } from "react";
import { createTask } from "@/app/(dashboard)/projects/[projectId]/tasks/actions";

const initialState = {
  success: false,
  message: "",
};

export default function CreateTaskForm({ projectId }) {
  const [state, formAction, isPending] = useActionState(
    createTask,
    initialState
  );

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");

  useEffect(() => {
    if (state.success) {
      setTitle("");
      setDescription("");
      setPriority("Medium");
    }
  }, [state]);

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
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
      </div>

      {state.message && (
        <p
          aria-live="polite"
          className={
            state.success
              ? "text-sm text-emerald-600"
              : "text-sm text-red-600"
          }
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-medium text-white disabled:opacity-60"
      >
        {isPending ? "Creating task..." : "Create task"}
      </button>
    </form>
  );
}

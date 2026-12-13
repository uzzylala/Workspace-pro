"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { createProject } from "../actions";

const initialState = {
  success: false,
  message: "",
};

export default function NewProjectPage() {
  const [state, formAction, isPending] = useActionState(
    createProject,
    initialState
  );

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (state.success) {
      setName("");
      setDescription("");
    }
  }, [state.success]);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Create Project
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Add a new project to your workspace.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <form action={formAction} className="space-y-6">
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Project Name
            </label>

            <input
              id="name"
              name="name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Website Redesign"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Description (Optional)
            </label>

            <textarea
              id="description"
              name="description"
              rows={4}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe what this project is about..."
              className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {state.message && (
            <p
              role="alert"
              className="text-sm text-red-600"
            >
              {state.message}
            </p>
          )}

          <div className="flex justify-end gap-3">
            <Link
              href="/projects"
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition duration-150 hover:bg-indigo-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
            >
              {isPending ? "Creating..." : "Create Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

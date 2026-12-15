"use client";

import InlineSpinner from "@/components/ui/inline-spinner";

import { useActionState } from "react";
import { createWorkspace } from "@/app/welcome/actions";

const initialState = {
  success: false,
  message: "",
};

export default function WelcomeForm() {
  const [state, formAction, isPending] = useActionState(
    createWorkspace,
    initialState
  );

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <div>
        <label
          htmlFor="name"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Workspace name
        </label>

        <input
          id="name"
          name="name"
          type="text"
          placeholder="e.g. Acme Studio"
          maxLength={50}
          required
          disabled={isPending}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
        />

        <p className="mt-2 text-xs text-slate-500">
          You can change this name later in workspace settings.
        </p>
      </div>

      {state.message && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600"
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="inline-flex items-center justify-center gap-2">{isPending && <InlineSpinner />}{isPending ? "Creating workspace" : "Create workspace"}</span>
      </button>
    </form>
  );
}

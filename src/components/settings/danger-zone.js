"use client";

import { useActionState, useState } from "react";
import InlineSpinner from "@/components/ui/inline-spinner";

import {
  deleteWorkspace,
  leaveWorkspace,
} from "@/app/(dashboard)/settings/danger-actions";

export default function DangerZone({ workspaceId, workspaceName, role }) {
  const isOwner = role === "owner";

  const [state, formAction, isPending] = useActionState(
    isOwner ? deleteWorkspace : leaveWorkspace,
    { message: "" }
  );
  const [confirmation, setConfirmation] = useState("");
  const [isConfirming, setIsConfirming] = useState(false);

  return (
    <section className="rounded-xl border border-red-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-red-700">
        {isOwner ? "Delete workspace" : "Leave workspace"}
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        {isOwner
          ? "This permanently deletes all projects, tasks, comments and files for every member."
          : "You will lose access and be removed from your assigned tasks."}
      </p>

      {!isConfirming ? (
        <button
          type="button"
          onClick={() => setIsConfirming(true)}
          className="mt-4 rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
        >
          {isOwner ? "Delete workspace" : "Leave workspace"}
        </button>
      ) : (
        <form action={formAction} className="mt-4 space-y-3">
          <input type="hidden" name="workspaceId" value={workspaceId} />

          {isOwner && (
            <label className="block text-sm text-slate-700">
              Type <strong>{workspaceName}</strong> to confirm
              <input
                name="confirmation"
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                autoComplete="off"
                className="mt-2 block w-full max-w-sm rounded-lg border border-slate-300 px-4 py-2 text-sm outline-none focus:border-red-500"
              />
            </label>
          )}

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={
                isPending || (isOwner && confirmation !== workspaceName)
              }
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? (
                <span className="inline-flex items-center gap-2">
                  <InlineSpinner />
                  Processing
                </span>
              ) : isOwner ? (
                "Permanently delete"
              ) : (
                "Confirm leave"
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsConfirming(false)}
              disabled={isPending}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {state.message && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {state.message}
        </p>
      )}
    </section>
  );
}

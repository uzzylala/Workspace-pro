"use client";

import { useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { removeWorkspaceMember } from "@/app/actions/team-actions";

export default function RemoveMemberButton({ member }) {
  const router = useRouter();

  const [showConfirmation, setShowConfirmation] = useState(false);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleRemove() {
    startTransition(async function () {
      const formData = new FormData();
      formData.set("userId", member.user_id);

      const result = await removeWorkspaceMember(null, formData);

      if (!result.success) {
        setMessage(result.message);
        return;
      }

      setShowConfirmation(false);
      setMessage("");
      router.refresh();
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setMessage("");
          setShowConfirmation(true);
        }}
        aria-label={`Remove ${member.name} from workspace`}
        title={`Remove ${member.name} from workspace`}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 active:scale-[0.97]"
      >
        <Trash2 size={16} strokeWidth={1.9} aria-hidden="true" />
      </button>

      {showConfirmation && typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="remove-member-title"
              className="motion-pop-in max-h-[calc(100dvh-2rem)] w-full min-w-0 max-w-md overflow-y-auto rounded-xl bg-white p-6 shadow-lg"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2
                    id="remove-member-title"
                    className="text-lg font-semibold text-slate-900"
                  >
                    Remove team member
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Are you sure you want to remove{" "}
                    <span className="font-medium text-slate-800">
                      {member.name}
                    </span>{" "}
                    from this workspace?
                  </p>
                </div>
              </div>

              <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                This person will lose access to this workspace.
              </p>

              {message && (
                <p className="mt-3 text-sm text-red-600">
                  {message}
                </p>
              )}

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowConfirmation(false)}
                  disabled={isPending}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition duration-150 hover:bg-slate-50 active:scale-[0.98] disabled:opacity-60 disabled:active:scale-100"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleRemove}
                  disabled={isPending}
                  aria-busy={isPending}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition duration-150 hover:bg-red-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
                >
                  {isPending && (
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                  )}
                  <span>{isPending ? "Deleting" : "Delete member"}</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

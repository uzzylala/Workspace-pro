"use client";

import { useActionState, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import InlineSpinner from "@/components/ui/inline-spinner";

import { useToast } from "@/components/providers/toast-provider";
import { revokeInvitation } from "@/app/actions/invitation-actions";

const initialState = {
  success: false,
  message: "",
};

export default function RevokeInvitationButton({ invitationId }) {
  const [isOpen, setIsOpen] = useState(false);

  const [state, formAction, isPending] = useActionState(
    revokeInvitation,
    initialState
  );

  const { showToast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (!state.message) return;

    showToast(
      state.message,
      state.success ? "success" : "error"
    );

    if (state.success) {
      router.refresh();
    }
  }, [state, showToast, router]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="font-medium text-red-600 transition hover:text-red-800"
      >
        Revoke
      </button>

      {isOpen && !state.success && typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isPending) {
              setIsOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="revoke-title"
            className="w-full min-w-0 max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-xl bg-white p-6 shadow-lg"
          >
            <h2
              id="revoke-title"
              className="text-lg font-semibold text-gray-900"
            >
              Revoke invitation?
            </h2>

            <p className="mt-2 w-full min-w-0 whitespace-normal break-all text-sm leading-6 text-gray-600">
  Are you sure you want to revoke this invitation? The invitee will no
  longer be able to use this invitation link.
</p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setIsOpen(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <form action={formAction}>
                <input
                  type="hidden"
                  name="invitationId"
                  value={invitationId}
                />

                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                >
                  <span className="inline-flex items-center gap-2">
                    {isPending && <InlineSpinner />}
                    {isPending ? "Revoking" : "Revoke invitation"}
                  </span>
                </button>
              </form>
            </div>
          </div>
          </div>,
          document.body
        )}
    </>
  );
}

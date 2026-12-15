"use client";

import InlineSpinner from "@/components/ui/inline-spinner";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { deleteTaskAttachment } from "@/app/(dashboard)/projects/[projectId]/tasks/[taskId]/actions";

const initialState = {
  success: false,
  message: "",
};

export default function DeleteTaskAttachmentButton({
  attachmentId,
  taskId,
}) {
  const [state, formAction, isPending] = useActionState(
    deleteTaskAttachment,
    initialState
  );

  const [confirming, setConfirming] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      router.refresh();
    }
  }, [state, router]);

  return (
    <>
      {!confirming ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          title="Delete attachment"
          aria-label="Delete attachment"
          className="shrink-0 rounded p-1 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 6h18" />
            <path d="M8 6V4h8v2" />
            <path d="m19 6-1 14H6L5 6" />
          </svg>
        </button>
      ) : (
        <form action={formAction} className="flex shrink-0 items-center gap-1">
          <input
            type="hidden"
            name="attachmentId"
            value={attachmentId}
          />
          <input type="hidden" name="taskId" value={taskId} />

          <button
            type="submit"
            disabled={isPending}
            className="text-[10px] font-semibold text-red-600 hover:text-red-700 disabled:opacity-50"
          >
            <span className="inline-flex items-center justify-center gap-2">{isPending && <InlineSpinner />}{isPending ? "Deleting" : "Confirm"}</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirming(false)}
            disabled={isPending}
            className="text-[10px] font-medium text-slate-500 hover:text-slate-700"
          >
            Cancel
          </button>
        </form>
      )}

      {state.message && !state.success && (
        <p className="w-full text-[10px] text-red-600">
          {state.message}
        </p>
      )}
    </>
  );
}

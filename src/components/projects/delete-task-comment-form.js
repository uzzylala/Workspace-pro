"use client";

import InlineSpinner from "@/components/ui/inline-spinner";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";

import { deleteTaskComment } from "@/app/(dashboard)/projects/[projectId]/tasks/[taskId]/actions";

const initialState = {
  success: false,
  message: "",
};

export default function DeleteTaskCommentForm({
  commentId,
  taskId,
  onCancel,
}) {
  const [state, formAction, isPending] = useActionState(
    deleteTaskComment,
    initialState
  );

  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      router.refresh();
    }
  }, [state, router]);

  return (
    <form action={formAction} className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3">
      <input type="hidden" name="commentId" value={commentId} />
      <input type="hidden" name="taskId" value={taskId} />

      <p className="text-sm text-red-700">
        Are you sure you want to permanently delete this comment and its attachments?
      </p>

      {state.message && !state.success && (
        <p className="mt-2 text-sm text-red-600">{state.message}</p>
      )}

      <div className="mt-3 flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="inline-flex items-center justify-center gap-2">{isPending && <InlineSpinner />}{isPending ? "Deleting" : "Delete permanently"}</span>
        </button>
      </div>
    </form>
  );
}
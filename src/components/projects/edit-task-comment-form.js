"use client";

import InlineSpinner from "@/components/ui/inline-spinner";

import { useActionState, useEffect, useRef } from "react";

import { updateTaskComment } from "@/app/(dashboard)/projects/[projectId]/tasks/[taskId]/actions";

const initialState = {
  success: false,
  message: "",
};

export default function EditTaskCommentForm({
  comment,
  taskId,
  onCancel,
  onSuccess,
}) {
  const [state, formAction, isPending] = useActionState(
    updateTaskComment,
    initialState
  );

  const formRef = useRef(null);

  useEffect(() => {
    if (state.success) {
      onSuccess();
    }
  }, [state, onSuccess]);

  return (
    <form ref={formRef} action={formAction} className="mt-4 space-y-3">
      <input type="hidden" name="commentId" value={comment.id} />
      <input type="hidden" name="taskId" value={taskId} />

      <textarea
        name="content"
        rows={4}
        maxLength={5000}
        defaultValue={comment.content}
        required
        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
      />

      {state.message && !state.success && (
        <p className="text-sm text-red-600">{state.message}</p>
      )}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="inline-flex items-center justify-center gap-2">{isPending && <InlineSpinner />}{isPending ? "Saving" : "Save Changes"}</span>
        </button>
      </div>
    </form>
  );
}
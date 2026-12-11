"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { createTaskComment } from "@/app/(dashboard)/projects/[projectId]/tasks/[taskId]/actions";

const initialState = {
  success: false,
  message: "",
};

export default function AddTaskCommentForm({ taskId }) {
  const [showMessage, setShowMessage] = useState(true);
  const [state, formAction, isPending] = useActionState(
    createTaskComment,
    initialState
  );

  const router = useRouter();
const formRef = useRef(null);

useEffect(() => {
  if (state.success) {
    formRef.current?.reset();
    router.refresh();
    setShowMessage(true);

    const timeout = setTimeout(() => {
      setShowMessage(false);
    }, 3000);

    return () => clearTimeout(timeout);
  }

  setShowMessage(true);
}, [state, router]);

  return (
    <form action={formAction} ref={formRef} className="space-y-4">
      <input type="hidden" name="taskId" value={taskId} />

      <div>
        <label
          htmlFor="content"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Write a comment
        </label>

        <textarea
          id="content"
          name="content"
          rows={4}
          maxLength={5000}
          placeholder="Share an update or ask a question..."
          disabled={isPending}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
      </div>
      <div>
  <label
    htmlFor="attachment"
    className="mb-2 block text-sm font-medium text-slate-700"
  >
    Attach a file (optional)
  </label>

  <input
    disabled={isPending}
    id="attachment"
    name="attachment"
    type="file"
    accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.png,.jpg,.jpeg,.webp"
    className="block w-full rounded-lg border border-slate-300 p-2 text-sm text-slate-600 file:mr-4 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
  />

  <p className="mt-1 text-xs text-slate-500">
    PDF, Word, Excel, CSV, TXT, PNG, JPG or WEBP. Maximum size: 15 MB.
  </p>
</div>

      {state.message && showMessage && (
        <p
          className={`text-sm ${
            state.success ? "text-green-600" : "text-red-600"
          }`}
        >
          {state.message}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Posting..." : "Post Comment"}
        </button>
      </div>
    </form>
  );
}
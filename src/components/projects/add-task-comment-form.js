"use client";

import InlineSpinner from "@/components/ui/inline-spinner";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { createTaskComment } from "@/app/(dashboard)/projects/[projectId]/tasks/[taskId]/actions";
import { validateFile } from "@/lib/storage/file-validation";

const initialState = {
  success: false,
  message: "",
};

const FILE_GUIDANCE =
  "PDF, Word, Excel, CSV, TXT, PNG, JPG or WEBP. Maximum size: 15 MB.";

export default function AddTaskCommentForm({ taskId }) {
  const [showMessage, setShowMessage] = useState(true);
  const [fileError, setFileError] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  const [state, formAction, isPending] = useActionState(
    createTaskComment,
    initialState
  );

  const router = useRouter();
  const formRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      setSelectedFile(null);
      setFileError("");
      router.refresh();
      setShowMessage(true);

      const timeout = setTimeout(() => {
        setShowMessage(false);
      }, 3000);

      return () => clearTimeout(timeout);
    }

    setShowMessage(true);
  }, [state, router]);

  function handleFileChange(event) {
    const file = event.target.files?.[0];

    setFileError("");
    setSelectedFile(null);

    if (!file) return;

    const validation = validateFile(file);

    if (!validation.valid) {
      setFileError(FILE_GUIDANCE);
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  }

  return (
    <form
      action={formAction}
      ref={formRef}
      className="space-y-3"
    >
      <input type="hidden" name="taskId" value={taskId} />

      <div>
        <label
          htmlFor="content"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Write a comment
        </label>

        <div className="rounded-lg border border-slate-300 transition focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
          <textarea
            id="content"
            name="content"
            rows={4}
            maxLength={5000}
            placeholder="Share an update or ask a question..."
            disabled={isPending}
            className="w-full resize-y rounded-t-lg px-4 py-3 text-sm outline-none"
          />

          <div className="flex items-center justify-between border-t border-slate-200 px-3 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <input
                ref={fileInputRef}
                disabled={isPending}
                id="attachment"
                name="attachment"
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.png,.jpg,.jpeg,.webp"
                onChange={handleFileChange}
                className="hidden"
              />

              <button
                type="button"
                disabled={isPending}
                onClick={() => fileInputRef.current?.click()}
                title="Attach a file"
                aria-label="Attach a file"
                className="shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                </svg>
              </button>

              {selectedFile && (
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate text-xs text-slate-600">
                    {selectedFile.name}
                  </span>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => {
                      fileInputRef.current.value = "";
                      setSelectedFile(null);
                      setFileError("");
                    }}
                    title="Remove selected file"
                    aria-label="Remove selected file"
                    className="shrink-0 text-slate-400 hover:text-red-600"
                  >
                    &times;
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {fileError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {fileError}
        </p>
      )}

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
          <span className="inline-flex items-center justify-center gap-2">{isPending && <InlineSpinner />}{isPending ? "Posting" : "Post Comment"}</span>
        </button>
      </div>
    </form>
  );
}

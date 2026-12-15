"use client";

import InlineSpinner from "@/components/ui/inline-spinner";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteTask } from "@/app/(dashboard)/projects/[projectId]/tasks/actions";
import { Trash2, X, AlertTriangle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

const initialState = {
  success: false,
  message: "",
};

export default function DeleteTaskButton({ taskId, projectId }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const [state, formAction, isPending] = useActionState(
    deleteTask,
    initialState
  );

  useEffect(
    function () {
      if (state.success) {
        router.push(`/projects/${projectId}`);
      }
    },
    [state.success, projectId, router]
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
      >
        <Trash2 size={16} />
        Delete Task
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="delete-task-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
            onClick={() => !isPending && setIsOpen(false)}
          >
            <motion.div
              key="delete-task-dialog"
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="delete-title"
              aria-describedby="delete-description"
              initial={{ opacity: 0, scale: 0.97, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                  <AlertTriangle size={24} />
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={isPending}
                  aria-label="Close confirmation dialog"
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
                >
                  <X size={20} />
                </button>
              </div>

              <h2
                id="delete-title"
                className="mt-5 text-lg font-semibold text-slate-900"
              >
                Delete this task?
              </h2>

              <p
                id="delete-description"
                className="mt-2 text-sm leading-6 text-slate-600"
              >
                Are you sure you want to delete this task? This action
                cannot be undone.
              </p>

              {state.message && !state.success && (
                <p className="mt-3 text-sm text-red-600">
                  {state.message}
                </p>
              )}

              <form action={formAction} className="mt-6 flex justify-end gap-3">
                <input type="hidden" name="taskId" value={taskId} />
                <input type="hidden" name="projectId" value={projectId} />

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={isPending}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isPending}
                  className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition duration-150 hover:bg-red-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100"
                >
                  <Trash2 size={16} />
                  <span className="inline-flex items-center justify-center gap-2">{isPending && <InlineSpinner />}{isPending ? "Deleting" : "Delete Task"}</span>
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

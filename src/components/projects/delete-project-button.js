"use client";

import InlineSpinner from "@/components/ui/inline-spinner";

import { useActionState, useState } from "react";
import { Trash2, X, AlertTriangle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { deleteProject } from "@/app/(dashboard)/projects/actions";

const initialState = {
  success: false,
  message: "",
};

export default function DeleteProjectButton({ projectId }) {
  const [state, formAction, isPending] = useActionState(
    deleteProject,
    initialState
  );

  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition duration-150 hover:bg-red-50 active:scale-[0.98]"
      >
        <Trash2 size={16} />
        Delete Project
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="delete-project-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => !isPending && setIsOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          >
            <motion.div
              key="delete-project-dialog"
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="delete-project-title"
              aria-describedby="delete-project-description"
              initial={{ opacity: 0, scale: 0.97, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg"
            >
              <div className="mb-5 flex items-start justify-between">
                <div className="flex size-12 items-center justify-center rounded-full bg-red-100 text-red-600">
                  <AlertTriangle size={24} />
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={isPending}
                  aria-label="Close confirmation"
                  className="text-gray-400 hover:text-gray-700"
                >
                  <X size={20} />
                </button>
              </div>

              <h2
                id="delete-project-title"
                className="text-lg font-semibold text-gray-900"
              >
                Delete this project?
              </h2>

              <p
                id="delete-project-description"
                className="mt-2 text-sm leading-6 text-gray-500"
              >
                This action cannot be undone. The project and all its associated
                tasks will be permanently deleted.
              </p>

              {state.message && (
                <p role="alert" className="mt-4 text-sm text-red-600">
                  {state.message}
                </p>
              )}

              <form action={formAction} className="mt-6 flex justify-end gap-3">
                <input
                  type="hidden"
                  name="projectId"
                  value={projectId}
                />

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={isPending}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition duration-150 hover:bg-red-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100"
                >
                  <span className="inline-flex items-center justify-center gap-2">{isPending && <InlineSpinner />}{isPending ? "Deleting" : "Delete Project"}</span>
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

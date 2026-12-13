"use client";

import { useState } from "react";
import EditTaskCommentForm from "./edit-task-comment-form";
import DeleteTaskCommentForm from "./delete-task-comment-form";
import AddTaskCommentForm from "./add-task-comment-form";
import { formatFileSize } from "@/lib/storage/format-file-size";
import DeleteTaskAttachmentButton from "./delete-task-attachment-button";

export default function TaskComments({
  comments,
  currentUserId,
  taskId,
  projectId,
}) {
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [deletingCommentId, setDeletingCommentId] = useState(null);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-8">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">
          Comments & Discussions
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Share updates, ask questions, and attach files to this task.
        </p>
      </div>

      <div className="mb-6">
        <AddTaskCommentForm taskId={taskId} />
      </div>

      {comments.length === 0 ? (
        <p className="rounded-lg bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
          No comments yet. Start the discussion.
        </p>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="rounded-lg border border-slate-200 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-slate-900">
                    {comment.author_name || "Workspace member"}
                  </p>

                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                      comment.author_role === "owner"
                        ? "bg-violet-100 text-violet-700"
                        : comment.author_role === "admin"
                          ? "bg-indigo-100 text-indigo-700"
                          : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {comment.author_role || "member"}
                  </span>

                  {new Date(comment.updated_at).getTime() >
                    new Date(comment.created_at).getTime() + 1000 && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700">
                      Edited
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-500">
                  {new Date(comment.created_at).toLocaleString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                  })}
                </p>
              </div>

              {editingCommentId === String(comment.id) ? (
                <EditTaskCommentForm
                  comment={comment}
                  taskId={taskId}
                  onCancel={() => setEditingCommentId(null)}
                  onSuccess={() => {
                    setEditingCommentId(null);
                  }}
                />
              ) : (
                <>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                    {comment.content}
                  </p>

                  {String(comment.user_id) === String(currentUserId) && (
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingCommentId(String(comment.id))}
                        title="Edit comment"
                        aria-label="Edit comment"
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 20h9" />
                          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
                        </svg>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingCommentId(null);
                          setDeletingCommentId(String(comment.id));
                        }}
                        title="Delete comment"
                        aria-label="Delete comment"
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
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
                          <path d="M10 11v5" />
                          <path d="M14 11v5" />
                        </svg>
                      </button>
                    </div>
                  )}
                </>
              )}

              {deletingCommentId === String(comment.id) && (
                <DeleteTaskCommentForm
                  commentId={comment.id}
                  taskId={taskId}
                  onCancel={() => setDeletingCommentId(null)}
                />
              )}

              {comment.attachments.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {comment.attachments.map((attachment) => (
                    <div
                      key={attachment.id}
                      className="inline-flex max-w-full items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="shrink-0 text-slate-500"
                      >
                        <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                      </svg>

                      <div className="min-w-0">
  <a
    href={`/api/task-attachments/${attachment.id}`}
    className="block truncate text-xs font-medium text-indigo-700 hover:text-indigo-800 hover:underline"
  >
    {attachment.original_name}
  </a>

  <p className="text-[10px] text-slate-500">
    {formatFileSize(Number(attachment.size_bytes))}
  </p>
</div>

{String(comment.user_id) === String(currentUserId) && (
  <DeleteTaskAttachmentButton
    attachmentId={attachment.id}
    taskId={taskId}
  />
)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

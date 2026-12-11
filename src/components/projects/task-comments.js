"use client";

import AddTaskCommentForm from "./add-task-comment-form";

export default function TaskComments({
  comments,
  currentUserId,
  taskId,
  projectId,
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-8">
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

              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                {comment.content}
              </p>

              {comment.attachments.length > 0 && (
                <div className="mt-4 space-y-2">
                  {comment.attachments.map((attachment) => (
                    <div
                      key={attachment.id}
                      className="rounded-lg bg-slate-50 px-3 py-2 text-sm"
                    >
                      {attachment.original_name}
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

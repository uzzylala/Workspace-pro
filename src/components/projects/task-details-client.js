"use client";

import { useState } from "react";

import EditTaskForm from "./edit-task-form";
import TaskStatusForm from "./task-status-form";
import DeleteTaskButton from "./delete-task-button";
import AssignTaskForm from "./assign-task-form";

export default function TaskDetailsClient({
  task,
  projectId,
  currentUserRole,
  assignableMembers,
}) {
  const [isEditing, setIsEditing] = useState(false);

  const canManageTask = ["owner", "admin"].includes(currentUserRole);

  if (isEditing && canManageTask) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-8">
        <h2 className="mb-6 text-xl font-bold text-slate-900">
          Edit Task
        </h2>

        <EditTaskForm
          task={task}
          projectId={projectId}
          onCancel={() => setIsEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="min-w-0 flex-1 text-2xl font-bold text-slate-900 [overflow-wrap:anywhere]">
          {task.title}
        </h1>

        {canManageTask && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Edit Task
            </button>

            <DeleteTaskButton
              taskId={String(task.id)}
              projectId={projectId}
            />
          </div>
        )}
      </div>

      <p className="mt-4 whitespace-pre-wrap leading-7 text-slate-600 [overflow-wrap:anywhere]">
        {task.description}
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs text-indigo-700">
          {task.status}
        </span>

        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs text-amber-700">
          {task.priority} Priority
        </span>
      </div>

      {canManageTask && (
        <div className="mt-8">
          <AssignTaskForm
  taskId={String(task.id)}
  projectId={projectId}
  assignableMembers={assignableMembers}
  currentAssigneeIds={task.assigned_members.map(
    (member) => member.user_id
  )}
/>
        </div>
      )}

      <TaskStatusForm
        taskId={String(task.id)}
        projectId={projectId}
        currentStatus={task.status}
      />
    </div>
  );
}

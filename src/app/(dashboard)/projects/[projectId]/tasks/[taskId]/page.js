import { connection } from "next/server";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";

import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getTaskComments } from "@/lib/comments/get-task-comments";
import { getTaskById } from "@/lib/data";
import { requireWorkspaceRole } from "@/lib/auth/require-workspace-role";
import { getAssignableMembers } from "@/lib/auth/get-assignable-members";
import TaskDetailsClient from "@/components/projects/task-details-client";
import TaskComments from "@/components/projects/task-comments";
import TaskExtras from "@/components/projects/task-extras";
import TaskTimeline from "@/components/projects/task-timeline";
import UnauthorizedTaskPage from "./unauthorized";
import LoadingSpinner from "@/components/ui/loading-spinner";

export default function TaskDetailsPage({ params }) {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading task" />}>
      <TaskDetailsContent params={params} />
    </Suspense>
  );
}

async function TaskDetailsContent({ params }) {
  await connection();

  const { taskId, projectId } = await params;

  const workspace = await requireWorkspaceRole([
    "owner",
    "admin",
    "member",
  ]);

  const currentUser = await getCurrentUser();

  if (!currentUser) {
    notFound();
  }

  const task = await getTaskById(taskId);

  if (!task || String(task.project_id) !== projectId) {
    notFound();
  }

  if (workspace.role === "member") {
    const isAssigned = task.assigned_members.some(
      (member) =>
        member.user_id.toLowerCase() === currentUser.id.toLowerCase()
    );

    if (!isAssigned) {
      return <UnauthorizedTaskPage />;
    }
  }

  const comments = await getTaskComments(taskId, workspace.id);

  const assignableMembers = ["owner", "admin"].includes(workspace.role)
    ? await getAssignableMembers()
    : [];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href={`/projects/${projectId}`}
        className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
      >
        ← Back to project
      </Link>

      <TaskDetailsClient
        task={task}
        projectId={projectId}
        currentUserRole={workspace.role}
        assignableMembers={assignableMembers}
      />

      <TaskTimeline createdAt={task.created_at} dueDate={task.due_date} />

      <Suspense fallback={null}>
        <TaskExtras taskId={taskId} />
      </Suspense>

      <TaskComments
        comments={comments}
        currentUserId={currentUser.id}
        taskId={taskId}
        projectId={projectId}
      />
    </div>
  );
}

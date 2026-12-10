import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";

import { getTaskById } from "@/lib/data";
import { requireWorkspaceRole } from "@/lib/auth/require-workspace-role";
import { getAssignableMembers } from "@/lib/auth/get-assignable-members";
import TaskDetailsClient from "@/components/projects/task-details-client";

export default function TaskDetailsPage({ params }) {
  return (
    <Suspense fallback={<p className="p-6">Loading task...</p>}>
      <TaskDetailsContent params={params} />
    </Suspense>
  );
}

async function TaskDetailsContent({ params }) {
  const { taskId, projectId } = await params;

  const workspace = await requireWorkspaceRole([
    "owner",
    "admin",
    "member",
  ]);

  const task = await getTaskById(taskId);

  if (!task || String(task.project_id) !== projectId) {
    notFound();
  }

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
    </div>
  );
}

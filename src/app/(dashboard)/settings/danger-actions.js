"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";

import { withTransaction } from "@/lib/db";
import { createActivity } from "@/lib/activity/create-activity";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { requireWorkspace } from "@/lib/auth/require-workspace";
import { deleteFile } from "@/lib/storage/delete-file";
import { deleteWorkspaceLogo } from "@/lib/storage/delete-workspace-logo";

function expireWorkspaceCache(workspaceId) {
  updateTag("workspaces");
  updateTag("workspace-members");
  updateTag("projects");
  updateTag("tasks");
  updateTag(`workspace-${workspaceId}`);
  updateTag(`workspace-${workspaceId}-projects`);
  updateTag(`workspace-${workspaceId}-tasks`);
  updateTag(`workspace-${workspaceId}-stats`);
}

export async function leaveWorkspace(previousState, formData) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/sign-in");
  }

  const workspace = await requireWorkspace();

  // Guards against a stale tab acting on a different workspace.
  if (formData.get("workspaceId") !== String(workspace.id)) {
    return { message: "Your active workspace changed. Refresh and try again." };
  }

  if (workspace.role === "owner") {
    return { message: "Owners cannot leave their own workspace." };
  }

  try {
    await withTransaction(async (client) => {
      await client.query(
        `
          DELETE FROM task_assignees ta
          USING tasks t, projects p
          WHERE ta.task_id = t.id
            AND t.project_id = p.id
            AND p.workspace_id = $1
            AND ta.user_id = $2
        `,
        [workspace.id, user.id]
      );

      await client.query(
        `
          DELETE FROM workspace_members
          WHERE workspace_id = $1
            AND user_id = $2
            AND role <> 'owner'
        `,
        [workspace.id, user.id]
      );
    });
  } catch (error) {
    console.error("Leave workspace error:", error);
    return { message: "Unable to leave the workspace. Please try again." };
  }

  try {
    await createActivity({
      workspaceId: workspace.id,
      actorId: user.id,
      activityType: "member.left",
      entityType: "member",
      entityId: user.id,
      description: "Left the workspace",
      metadata: {},
    });
  } catch (error) {
    console.error("Leave workspace activity logging error:", error);
  }

  (await cookies()).delete("active-workspace-id");
  expireWorkspaceCache(workspace.id);
  redirect("/workspace-entry");
}

export async function deleteWorkspace(previousState, formData) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/sign-in");
  }

  const workspace = await requireWorkspace();

  if (formData.get("workspaceId") !== String(workspace.id)) {
    return { message: "Your active workspace changed. Refresh and try again." };
  }

  if (workspace.role !== "owner") {
    return { message: "Only the owner can delete this workspace." };
  }

  if (formData.get("confirmation") !== workspace.name) {
    return { message: "The name you typed does not match." };
  }

  let storageKeys = [];

  try {
    await withTransaction(async (client) => {
      const attachments = await client.query(
        `
          SELECT a.storage_key
          FROM task_attachments a
          JOIN task_comments c ON c.id = a.comment_id
          JOIN tasks t ON t.id = c.task_id
          JOIN projects p ON p.id = t.project_id
          WHERE p.workspace_id = $1
        `,
        [workspace.id]
      );

      storageKeys = attachments.rows.map((row) => row.storage_key);

      const projectTasks = `
        SELECT t.id
        FROM tasks t
        JOIN projects p ON p.id = t.project_id
        WHERE p.workspace_id = $1
      `;

      // Children first, so this works with or without ON DELETE CASCADE.
      const statements = [
        `DELETE FROM task_attachments WHERE comment_id IN (
           SELECT id FROM task_comments WHERE task_id IN (${projectTasks})
         )`,
        `DELETE FROM task_comments WHERE task_id IN (${projectTasks})`,
        `DELETE FROM task_assignees WHERE task_id IN (${projectTasks})`,
        `DELETE FROM tasks WHERE project_id IN (
           SELECT id FROM projects WHERE workspace_id = $1
         )`,
        `DELETE FROM projects WHERE workspace_id = $1`,
        `DELETE FROM notifications WHERE workspace_id = $1`,
        `DELETE FROM workspace_activity WHERE workspace_id = $1`,
        `DELETE FROM workspace_invitations WHERE workspace_id = $1`,
        `DELETE FROM workspace_members WHERE workspace_id = $1`,
        `DELETE FROM workspaces WHERE id = $1`,
      ];

      for (const statement of statements) {
        await client.query(statement, [workspace.id]);
      }
    });
  } catch (error) {
    console.error("Delete workspace error:", error);
    return { message: "Unable to delete the workspace. Nothing was removed." };
  }

  // Files are removed only after the database delete has committed.
  const cleanup = storageKeys.map((key) => deleteFile(key));

  if (workspace.logo_storage_key) {
    cleanup.push(deleteWorkspaceLogo(workspace.logo_storage_key));
  }

  for (const result of await Promise.allSettled(cleanup)) {
    if (result.status === "rejected") {
      console.error("Workspace file cleanup error:", result.reason);
    }
  }

  (await cookies()).delete("active-workspace-id");
  expireWorkspaceCache(workspace.id);
  redirect("/workspace-entry");
}

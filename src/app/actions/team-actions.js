"use server";

import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { requireWorkspaceRole } from "@/lib/auth/require-workspace-role";

export async function updateMemberRole(previousState, formData) {
  const workspace = await requireWorkspaceRole(["owner"]);

  const currentUser = await getCurrentUser();
  const userId = formData.get("userId");
  const newRole = formData.get("role");

  if (currentUser.id === userId) {
  return {
    success: false,
    message: "You cannot change your own role.",
  };
 }

  if (!userId || !["admin", "member"].includes(newRole)) {
    return {
      success: false,
      message: "Invalid member or role.",
    };
  }

  if (workspace.role === "admin" && newRole === "admin") {
    // Admins cannot promote other members to admin.
    return {
      success: false,
      message: "Only the workspace owner can assign admin roles.",
    };
  }

  const result = await query(
    `
      UPDATE workspace_members
      SET role = $1
      WHERE workspace_id = $2
        AND user_id = $3
        AND role != 'owner'
      RETURNING user_id
    `,
    [newRole, workspace.id, userId]
  );

  if (result.rowCount === 0) {
    return {
      success: false,
      message: "Member not found or cannot be updated.",
    };
  }

  return {
    success: true,
    message: "Member role updated successfully.",
  };
}


export async function removeWorkspaceMember(previousState, formData) {
  const workspace = await requireWorkspaceRole(["owner", "admin"]);

  const currentUser = await getCurrentUser();
  const userId = formData.get("userId");

  if (!currentUser) {
    return {
      success: false,
      message: "You must be signed in.",
    };
  }

  if (!userId) {
    return {
      success: false,
      message: "Invalid member.",
    };
  }

  if (currentUser.id === userId) {
    return {
      success: false,
      message: "You cannot remove yourself from the workspace.",
    };
  }

  const result = await query(
    `
      DELETE FROM workspace_members
      WHERE workspace_id = $1
        AND user_id = $2
        AND user_id != $3
        AND role != 'owner'
        AND (
          role = 'member'
          OR ($4 = 'owner' AND role = 'admin')
        )
      RETURNING user_id
    `,
    [workspace.id, userId, currentUser.id, workspace.role]
  );

  if (result.rowCount === 0) {
    return {
      success: false,
      message: "Member not found or you do not have permission to remove them.",
    };
  }

  return {
    success: true,
    message: "Member removed successfully.",
  };
}

"use server";

import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { requireWorkspaceRole } from "@/lib/auth/require-workspace-role";
import { createActivity } from "@/lib/activity/create-activity";
import { updateTag } from "next/cache";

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

  const memberResult = await query(
  `
    SELECT role
    FROM workspace_members
    WHERE workspace_id = $1
      AND user_id = $2
      AND role != 'owner'
    LIMIT 1
  `,
  [workspace.id, userId]
);

if (memberResult.rows.length === 0) {
  return {
    success: false,
    message: "Member not found or cannot be updated.",
  };
}

const previousRole = memberResult.rows[0].role;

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

  try {
  await createActivity({
    workspaceId: workspace.id,
    actorId: currentUser.id,
    activityType: "member.role_updated",
    entityType: "member",
    entityId: userId,
    description: `Changed a member's role from ${previousRole} to ${newRole}`,
    metadata: {
      previousRole,
      newRole,
      memberId: userId,
    },
  });
} catch (error) {
  console.error("Member activity logging error:", error);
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
    DELETE FROM workspace_members wm
    USING neon_auth."user" u
    WHERE wm.workspace_id = $1
      AND wm.user_id = $2
      AND wm.user_id != $3
      AND wm.role != 'owner'
      AND u.id = wm.user_id
      AND (
        wm.role = 'member'
        OR ($4 = 'owner' AND wm.role = 'admin')
      )
    RETURNING wm.user_id, wm.role, u.email
  `,
  [workspace.id, userId, currentUser.id, workspace.role]
);

  if (result.rowCount === 0) {
    return {
      success: false,
      message: "Member not found or you do not have permission to remove them.",
    };
  }

  updateTag("workspace-members");
updateTag("workspaces");
updateTag(`workspace-${workspace.id}`);

  try {
  await createActivity({
    workspaceId: workspace.id,
    actorId: currentUser.id,
    activityType: "member.removed",
    entityType: "member",
    entityId: result.rows[0].user_id,
    description: `Removed ${result.rows[0].email} from the workspace`,
    metadata: {
      email: result.rows[0].email,
      role: result.rows[0].role,
    },
  });
} catch (error) {
  console.error("Member activity logging error:", error);
}

  return {
    success: true,
    message: "Member removed successfully.",
  };
}

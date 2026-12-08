"use server";

import { query } from "@/lib/db";
import { requireWorkspaceRole } from "@/lib/auth/require-workspace-role";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { generateInvitationToken } from "@/lib/invitations";

export async function createInvitation(previousState, formData) {
  const email = formData.get("email");
  const role = formData.get("role");

  if (
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return {
      success: false,
      message: "Please enter a valid email address.",
    };
  }

  if (!["admin", "member"].includes(role)) {
    return {
      success: false,
      message: "Please select a valid workspace role.",
    };
  }

  const workspace = await requireWorkspaceRole(["owner", "admin"]);
  const user = await getCurrentUser();

  if (!user) {
    return {
      success: false,
      message: "You must be signed in.",
    };
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    const existingMember = await query(
      `
        SELECT 1
        FROM workspace_members wm
        JOIN neon_auth."user" u
          ON u.id = wm.user_id
        WHERE wm.workspace_id = $1
          AND LOWER(u.email) = $2
        LIMIT 1
      `,
      [workspace.id, normalizedEmail]
    );

    if (existingMember.rows.length > 0) {
      return {
        success: false,
        message: "This person is already a workspace member.",
      };
    }

    const existingInvitation = await query(
      `
        SELECT id
        FROM workspace_invitations
        WHERE workspace_id = $1
          AND LOWER(email) = $2
          AND accepted_at IS NULL
          AND revoked_at IS NULL
          AND expires_at > NOW()
        LIMIT 1
      `,
      [workspace.id, normalizedEmail]
    );

    if (existingInvitation.rows.length > 0) {
      return {
        success: false,
        message: "An active invitation already exists for this email.",
      };
    }

    const token = generateInvitationToken();

    const result = await query(
      `
        INSERT INTO workspace_invitations (
          workspace_id,
          email,
          role,
          token,
          invited_by,
          expires_at
        )
        VALUES (
          $1, $2, $3, $4, $5,
          NOW() + INTERVAL '3 days'
        )
        RETURNING id, email, role, token, expires_at
      `,
      [workspace.id, normalizedEmail, role, token, user.id]
    );

    return {
      success: true,
      message: "Invitation created successfully!",
      invitation: result.rows[0],
    };
  } catch (error) {
    console.error("Create invitation error:", error);

    return {
      success: false,
      message: "Something went wrong while creating the invitation.",
    };
  }
}

export async function revokeInvitation(previousState, formData) {
  const invitationId = formData.get("invitationId");

  if (
    typeof invitationId !== "string" ||
    !/^[1-9]\d*$/.test(invitationId)
  ) {
    return {
      success: false,
      message: "Invalid invitation.",
    };
  }

  const workspace = await requireWorkspaceRole(["owner", "admin"]);

  try {
    const result = await query(
      `
        UPDATE workspace_invitations
        SET revoked_at = NOW()
        WHERE id = $1
          AND workspace_id = $2
          AND accepted_at IS NULL
          AND revoked_at IS NULL
          AND expires_at > NOW()
        RETURNING id
      `,
      [invitationId, workspace.id]
    );

    if (result.rows.length === 0) {
      return {
        success: false,
        message: "Invitation not found or is no longer active.",
      };
    }

    return {
      success: true,
      message: "Invitation revoked successfully!",
    };
  } catch (error) {
    console.error("Revoke invitation error:", error);

    return {
      success: false,
      message: "Something went wrong while revoking the invitation.",
    };
  }
}
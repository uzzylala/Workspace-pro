"use server";

import { sendEmail } from "@/lib/email";
import { query, withTransaction } from "@/lib/db";
import { requireWorkspaceRole } from "@/lib/auth/require-workspace-role";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { generateInvitationToken } from "@/lib/invitations";
import { createActivity } from "@/lib/activity/create-activity";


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
  
  if (workspace.role === "admin" && role === "admin") {
    return {
      success: false,
      message: "Only the workspace owner can invite admins.",
    };
  }
  const user = await getCurrentUser();

  if (!user) {
    return {
      success: false,
      message: "You must be signed in.",
    };
  }

  const appUrl = process.env.APP_URL;

  if (!appUrl) {
    return {
      success: false,
      message: "Application URL is not configured.",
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
          NOW() + INTERVAL '5 days'
        )
        RETURNING id, email, role, expires_at
      `,
      [workspace.id, normalizedEmail, role, token, user.id]
    );

    const invitation = result.rows[0];

    const invitationUrl =
      `${appUrl.replace(/\/$/, "")}/invitations/${token}`;

    try {
      await sendEmail({
        to: normalizedEmail,
        subject: "You're invited to join a workspace on WorkSpace Pro",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; line-height: 1.6;">
            <h2>You're invited to WorkSpace Pro!</h2>

            <p>
              You have been invited to join a workspace as a
              <strong>${role}</strong>.
            </p>

            <p>
              Click the button below to view and accept your invitation.
            </p>

            <p style="margin: 30px 0;">
              <a
                href="${invitationUrl}"
                style="background: #2563eb; color: white; padding: 12px 20px; text-decoration: none; border-radius: 6px;"
              >
                Accept Invitation
              </a>
            </p>

            <p>This invitation expires in 5 days.</p>

            <p>
              If you weren't expecting this invitation, you can ignore
              this email.
            </p>

            <p>WorkSpace Pro</p>
          </div>
        `,
      });
    } catch (emailError) {
      console.error("Invitation email error:", emailError);

      await query(
        `
          UPDATE workspace_invitations
          SET revoked_at = NOW()
          WHERE id = $1
            AND accepted_at IS NULL
            AND revoked_at IS NULL
        `,
        [invitation.id]
      );

      try {
  await createActivity({
    workspaceId: workspace.id,
    actorId: user.id,
    activityType: "invitation.created",
    entityType: "invitation",
    entityId: String(invitation.id),
    description: `Invited ${normalizedEmail} as ${role}`,
    metadata: {
      email: normalizedEmail,
      role,
    },
  });
} catch (error) {
  console.error("Invitation activity logging error:", error);
}

      return {
        success: false,
        message: "Invitation email could not be sent. Please try again.",
      };
    }

    return {
      success: true,
      message: "Invitation created and email sent successfully!",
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
  const user = await getCurrentUser();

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
        RETURNING id, email, role
      `,
      [invitationId, workspace.id]
    );

    if (result.rows.length === 0) {
      return {
        success: false,
        message: "Invitation not found or is no longer active.",
      };
    }

    try {
  await createActivity({
    workspaceId: workspace.id,
    actorId: user.id,
    activityType: "invitation.revoked",
    entityType: "invitation",
    entityId: String(result.rows[0].id),
    description: `Revoked invitation for ${result.rows[0].email}`,
    metadata: {
      email: result.rows[0].email,
      role: result.rows[0].role,
    },
  });
} catch (error) {
  console.error("Invitation activity logging error:", error);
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

export async function acceptInvitation(token, previousState, formData) {
  const user = await getCurrentUser();

  if (!user) {
    return {
      success: false,
      message: "You must sign in before accepting this invitation.",
    };
  }

  if (!/^[a-f0-9]{64}$/i.test(token)) {
    return {
      success: false,
      message: "This invitation link is invalid.",
    };
  }

  if (!user.email) {
    return {
      success: false,
      message: "Your account email could not be verified.",
    };
  }

  try {
    const result = await withTransaction(async (client) => {
      // Find and lock the invitation so it cannot be accepted twice.
      const invitationResult = await client.query(
        `
          SELECT
            id,
            workspace_id,
            email,
            role,
            expires_at,
            accepted_at,
            revoked_at
          FROM workspace_invitations
          WHERE token = $1
          FOR UPDATE
        `,
        [token]
      );

      if (invitationResult.rows.length === 0) {
        return {
          success: false,
          message: "This invitation could not be found.",
        };
      }

      const invitation = invitationResult.rows[0];

      if (invitation.accepted_at) {
        return {
          success: false,
          message: "This invitation has already been accepted.",
        };
      }

      if (invitation.revoked_at) {
        return {
          success: false,
          message: "This invitation has been revoked.",
        };
      }

      if (new Date(invitation.expires_at) <= new Date()) {
        return {
          success: false,
          message: "This invitation has expired.",
        };
      }

      // Verify that the signed-in account matches the invited email.
      const userEmail = user.email.trim().toLowerCase();
      const invitedEmail = invitation.email.trim().toLowerCase();

      if (userEmail !== invitedEmail) {
        return {
          success: false,
          message: `This invitation was sent to ${invitation.email}. Sign in with that email address.`,
        };
      }

      // Prevent adding the same user to the workspace twice.
      const membershipResult = await client.query(
        `
          SELECT 1
          FROM workspace_members
          WHERE workspace_id = $1
            AND user_id = $2
          LIMIT 1
        `,
        [invitation.workspace_id, user.id]
      );

      if (membershipResult.rows.length > 0) {
        return {
          success: false,
          message: "You are already a member of this workspace.",
        };
      }

      // Add the invited user with the role selected by the inviter.
      await client.query(
        `
          INSERT INTO workspace_members (
            workspace_id,
            user_id,
            role
          )
          VALUES ($1, $2, $3)
        `,
        [invitation.workspace_id, user.id, invitation.role]
      );

      // Mark the invitation as accepted.
      await client.query(
        `
          UPDATE workspace_invitations
          SET accepted_at = NOW()
          WHERE id = $1
        `,
        [invitation.id]
      );

      // Record the invitation acceptance.
await client.query(
  `
    INSERT INTO workspace_activity (
      workspace_id,
      actor_id,
      activity_type,
      entity_type,
      entity_id,
      description,
      metadata
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
  `,
  [
    invitation.workspace_id,
    user.id,
    "invitation.accepted",
    "invitation",
    String(invitation.id),
    `Joined the workspace as ${invitation.role}`,
    JSON.stringify({
      email: invitation.email,
      role: invitation.role,
    }),
  ]
);

      return {
        success: true,
        message: "Invitation accepted successfully!",
      };
    });

    return result;
  } catch (error) {
    if (error.code === "23505") {
      return {
        success: false,
        message: "You are already a member of this workspace.",
      };
    }

    console.error("Accept invitation error:", error);

    return {
      success: false,
      message: "Something went wrong while accepting this invitation.",
    };
  }
}
"use server";

import { cookies } from "next/headers";
import { sendEmail } from "@/lib/email";
import { query, withTransaction } from "@/lib/db";
import { requireWorkspaceRole } from "@/lib/auth/require-workspace-role";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { generateInvitationToken } from "@/lib/invitations";
import { createActivity } from "@/lib/activity/create-activity";


/**
 * Claims and sends an invitation email outside the database transaction.
 * A stale "sending" claim can be recovered after five minutes if the process
 * crashes while contacting the SMTP provider.
 */
async function deliverInvitationEmail({
  invitationId,
  workspaceId,
  actorId,
  appUrl,
}) {
  let invitation = null;
  let emailAccepted = false;

  try {
    const claim = await withTransaction(async (client) => {
      const result = await client.query(
        "SELECT id, email, role, token, expires_at, accepted_at, revoked_at, email_status, email_attempted_at " +
          "FROM workspace_invitations WHERE id = $1 AND workspace_id = $2 FOR UPDATE",
        [invitationId, workspaceId]
      );

      const current = result.rows[0];

      if (!current) return { error: "Invitation not found." };
      if (current.accepted_at || current.revoked_at) {
        return { error: "This invitation is no longer active." };
      }
      if (new Date(current.expires_at) <= new Date()) {
        return { error: "This invitation has expired." };
      }
      if (current.email_status === "sent") {
        return { error: "This invitation email has already been sent." };
      }

      const attemptIsRecent =
        current.email_status === "sending" &&
        current.email_attempted_at &&
        Date.now() - new Date(current.email_attempted_at).getTime() < 5 * 60 * 1000;

      if (attemptIsRecent) {
        return {
          error: "An email delivery attempt is already in progress. Please try again shortly.",
        };
      }

      if (!["pending", "failed", "sending"].includes(current.email_status)) {
        return {
          error: "This invitation cannot be sent in its current state.",
        };
      }

      await client.query(
        "UPDATE workspace_invitations " +
          "SET email_status = 'sending', " +
          "email_attempts = COALESCE(email_attempts, 0) + 1, " +
          "email_attempted_at = NOW(), email_last_error = NULL " +
          "WHERE id = $1 AND workspace_id = $2",
        [invitationId, workspaceId]
      );

      return { invitation: current };
    });

    if (claim.error) {
      return { success: false, message: claim.error };
    }

    invitation = claim.invitation;

    const invitationUrl =
      appUrl.replace(/\/+$/, "") + "/invitations/" + invitation.token;

    const html = [
      '<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; line-height: 1.6;">',
      "<h2>You're invited to WorkSpace Pro!</h2>",
      "<p>You have been invited to join a workspace as <strong>",
      invitation.role,
      "</strong>.</p>",
      "<p>Click the button below to view and accept your invitation.</p>",
      '<p style="margin: 30px 0;">',
      '<a href="' + invitationUrl + '" style="background: #2563eb; color: white; padding: 12px 20px; text-decoration: none; border-radius: 6px;">',
      "Accept Invitation</a></p>",
      "<p>This invitation expires in 5 days.</p>",
      "<p>If you weren't expecting this invitation, you can ignore this email.</p>",
      "<p>WorkSpace Pro</p></div>",
    ].join("");

    const delivery = await sendEmail({
      to: invitation.email,
      subject: "You're invited to join a workspace on WorkSpace Pro",
      html,
    });

    const acceptedRecipients = Array.isArray(delivery?.accepted)
      ? delivery.accepted
      : [];
    const rejectedRecipients = Array.isArray(delivery?.rejected)
      ? delivery.rejected
      : [];

    const normalizeRecipient = (recipient) =>
      String(
        typeof recipient === "string" ? recipient : recipient?.address ?? ""
      ).trim().toLowerCase();

    const recipientWasAccepted = acceptedRecipients.some(
      (recipient) =>
        normalizeRecipient(recipient) === invitation.email.toLowerCase()
    );
    const recipientWasRejected = rejectedRecipients.some(
      (recipient) =>
        normalizeRecipient(recipient) === invitation.email.toLowerCase()
    );

    if (!recipientWasAccepted || recipientWasRejected) {
      throw new Error("The email provider did not accept the invitation recipient.");
    }

    emailAccepted = true;

    const statusResult = await query(
      "UPDATE workspace_invitations " +
        "SET email_status = 'sent', email_sent_at = NOW(), email_last_error = NULL " +
        "WHERE id = $1 AND workspace_id = $2 AND email_status = 'sending' " +
        "RETURNING id",
      [invitationId, workspaceId]
    );

    if (statusResult.rowCount === 0) {
      console.error(
        "Invitation email was accepted but its delivery status was not updated:",
        invitationId
      );

      return {
        success: true,
        message:
          "The email provider accepted the invitation, but its delivery status could not be saved. Refresh the page before retrying.",
      };
    }

    try {
      await createActivity({
        workspaceId,
        actorId,
        activityType: "invitation.email_sent",
        entityType: "invitation",
        entityId: String(invitationId),
        description: "Sent an invitation email to " + invitation.email,
        metadata: { email: invitation.email },
      });
    } catch (activityError) {
      console.error("Invitation email activity logging error:", activityError);
    }

    return {
      success: true,
      message: "Invitation created and email sent successfully!",
    };
  } catch (error) {
    console.error("Invitation email delivery error:", error);

    // SMTP accepted the message: don't mark it failed and offer an immediate
    // retry, which could send a duplicate email.
    if (emailAccepted) {
      return {
        success: true,
        message:
          "The email provider accepted the invitation, but its delivery status could not be saved. Refresh the page before retrying.",
      };
    }

    if (invitation) {
      const safeError =
        error instanceof Error
          ? error.message.slice(0, 500)
          : "Email delivery failed.";

      try {
        await query(
          "UPDATE workspace_invitations " +
            "SET email_status = 'failed', email_last_error = $3 " +
            "WHERE id = $1 AND workspace_id = $2 AND email_status = 'sending'",
          [invitationId, workspaceId, safeError]
        );
      } catch (statusError) {
        console.error("Unable to record invitation email failure:", statusError);
      }

      try {
        await createActivity({
          workspaceId,
          actorId,
          activityType: "invitation.email_failed",
          entityType: "invitation",
          entityId: String(invitationId),
          description: "Failed to send an invitation email to " + invitation.email,
          metadata: { email: invitation.email },
        });
      } catch (activityError) {
        console.error("Invitation email failure activity logging error:", activityError);
      }
    }

    return {
      success: false,
      message:
        "The invitation was created, but its email could not be sent. You can retry email delivery from the invitations list.",
    };
  }
}

export async function createInvitation(previousState, formData) {
  const email = formData.get("email");
  const role = formData.get("role");

  if (
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return {
      success: false,
      created: false,
      message: "Please enter a valid email address.",
    };
  }

  if (!["admin", "member"].includes(role)) {
    return {
      success: false,
      created: false,
      message: "Please select a valid workspace role.",
    };
  }

  const workspace = await requireWorkspaceRole(["owner", "admin"]);

  if (workspace.role === "admin" && role === "admin") {
    return {
      success: false,
      created: false,
      message: "Only the workspace owner can invite admins.",
    };
  }

  const user = await getCurrentUser();

  if (!user) {
    return {
      success: false,
      created: false,
      message: "You must be signed in.",
    };
  }

  const appUrl = process.env.APP_URL;

  if (!appUrl) {
    return {
      success: false,
      created: false,
      message: "Application URL is not configured.",
    };
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    const creation = await withTransaction(async (client) => {
      // Serialize invitations for the same workspace/email pair to prevent
      // parallel requests from creating duplicate active invitations.
      await client.query(
        "SELECT pg_advisory_xact_lock(hashtext($1), hashtext($2))",
        [String(workspace.id), normalizedEmail]
      );

      const existingMember = await client.query(
        "SELECT 1 FROM workspace_members wm " +
          'JOIN neon_auth."user" u ON u.id = wm.user_id ' +
          "WHERE wm.workspace_id = $1 AND LOWER(u.email) = $2 LIMIT 1",
        [workspace.id, normalizedEmail]
      );

      if (existingMember.rows.length > 0) {
        return { error: "This person is already a workspace member." };
      }

      const existingInvitation = await client.query(
        "SELECT id FROM workspace_invitations " +
          "WHERE workspace_id = $1 AND LOWER(email) = $2 " +
          "AND accepted_at IS NULL AND revoked_at IS NULL " +
          "AND expires_at > NOW() LIMIT 1",
        [workspace.id, normalizedEmail]
      );

      if (existingInvitation.rows.length > 0) {
        return {
          error: "An active invitation already exists for this email.",
        };
      }

      const token = generateInvitationToken();

      const result = await client.query(
        "INSERT INTO workspace_invitations (" +
          "workspace_id, email, role, token, invited_by, expires_at, " +
          "email_status, email_attempts" +
          ") VALUES ($1, $2, $3, $4, $5, NOW() + INTERVAL '5 days', 'pending', 0) " +
          "RETURNING id",
        [workspace.id, normalizedEmail, role, token, user.id]
      );

      const invitation = result.rows[0];

      // Keep invitation creation and its audit record in the same transaction.
      await client.query(
        "INSERT INTO workspace_activity (" +
          "workspace_id, actor_id, activity_type, entity_type, entity_id, description, metadata" +
          ") VALUES ($1, $2, $3, $4, $5, $6, $7)",
        [
          workspace.id,
          user.id,
          "invitation.created",
          "invitation",
          String(invitation.id),
          "Invited " + normalizedEmail + " as " + role,
          JSON.stringify({ email: normalizedEmail, role }),
        ]
      );

      return { invitationId: invitation.id };
    });

    if (creation.error) {
      return {
        success: false,
        created: false,
        message: creation.error,
      };
    }

    const delivery = await deliverInvitationEmail({
      invitationId: creation.invitationId,
      workspaceId: workspace.id,
      actorId: user.id,
      appUrl,
    });

    return {
      ...delivery,
      created: true,
    };
  } catch (error) {
    console.error("Create invitation error:", error);

    return {
      success: false,
      created: false,
      message: "Something went wrong while creating the invitation.",
    };
  }
}

export async function retryInvitationEmail(previousState, formData) {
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

  try {
    return await deliverInvitationEmail({
      invitationId,
      workspaceId: workspace.id,
      actorId: user.id,
      appUrl,
    });
  } catch (error) {
    console.error("Retry invitation email error:", error);

    return {
      success: false,
      message: "Unable to retry the invitation email. Please try again.",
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
        const existingMembership = await client.query(
          `
            SELECT 1
            FROM workspace_members
            WHERE workspace_id = $1
              AND user_id = $2
            LIMIT 1
          `,
          [invitation.workspace_id, user.id]
        );

        if (
          user.email.trim().toLowerCase() === invitation.email.trim().toLowerCase() &&
          existingMembership.rows.length > 0
        ) {
          return {
            success: true,
            message: "Invitation already accepted. Opening your workspace.",
            workspaceId: invitation.workspace_id,
          };
        }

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
        workspaceId: invitation.workspace_id,
      };
    });

    if (result.success && result.workspaceId) {
      const cookieStore = await cookies();

      cookieStore.set("active-workspace-id", String(result.workspaceId), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }

    return {
      success: result.success,
      message: result.message,
      workspaceId: result.workspaceId,
    };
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
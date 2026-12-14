import { query } from "@/lib/db";
import { requireWorkspaceRole } from "./require-workspace-role";

const EMAIL_ATTEMPT_TIMEOUT_MS = 5 * 60 * 1000;

export async function getWorkspaceInvitations(page = 1) {
  const workspace = await requireWorkspaceRole(["owner", "admin"]);

  const countResult = await query(
    `
      SELECT COUNT(*) AS total
      FROM workspace_invitations
      WHERE workspace_id = $1
    `,
    [workspace.id]
  );

  const totalInvitations = Number(countResult.rows[0].total);
  const limit = 10;
  const totalPages = Math.ceil(totalInvitations / limit);

  const currentPage = Math.min(
    Math.max(Number.isInteger(page) ? page : 1, 1),
    Math.max(totalPages, 1)
  );

  const offset = (currentPage - 1) * limit;

  const result = await query(
    `
      SELECT
        wi.id,
        wi.email,
        wi.role,
        wi.expires_at,
        wi.accepted_at,
        wi.revoked_at,
        wi.created_at,
        wi.email_status,
        wi.email_attempts,
        wi.email_attempted_at,
        wi.email_sent_at,
        wi.email_last_error,
        inviter.role AS invited_by_role
      FROM workspace_invitations wi
      LEFT JOIN workspace_members inviter
        ON inviter.user_id = wi.invited_by
        AND inviter.workspace_id = wi.workspace_id
      WHERE wi.workspace_id = $1
      ORDER BY wi.created_at DESC, wi.id DESC
      LIMIT $2 OFFSET $3
    `,
    [workspace.id, limit, offset]
  );

  const invitations = result.rows.map((invitation) => {
    let status = "Pending";

    if (invitation.accepted_at) {
      status = "Accepted";
    } else if (invitation.revoked_at) {
      status = "Revoked";
    } else if (new Date(invitation.expires_at) <= new Date()) {
      status = "Expired";
    }

    const deliveryAttemptIsStale =
      invitation.email_status === "sending" &&
      invitation.email_attempted_at &&
      Date.now() -
        new Date(invitation.email_attempted_at).getTime() >=
        EMAIL_ATTEMPT_TIMEOUT_MS;

    // Make interrupted delivery attempts recoverable from the invitations UI.
    const emailStatus = deliveryAttemptIsStale
      ? "failed"
      : invitation.email_status ?? "sent";

    return {
      ...invitation,
      email_status: emailStatus,
      email_attempts: Number(invitation.email_attempts ?? 0),
      email_last_error: deliveryAttemptIsStale
        ? "The previous delivery attempt timed out. You can retry it."
        : invitation.email_last_error,
      status,
      invited_by_label: invitation.invited_by_role
        ? invitation.invited_by_role === "owner"
          ? "Owner"
          : "Admin"
        : "Former member",
    };
  });

  return {
    invitations,
    currentPage,
    totalPages,
    totalInvitations,
  };
}

import { query } from "@/lib/db";
import { requireWorkspaceRole } from "./require-workspace-role";

export async function getWorkspaceInvitations() {
  const workspace = await requireWorkspaceRole(["owner", "admin"]);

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
        u.email AS invited_by_email
      FROM workspace_invitations wi
      JOIN neon_auth."user" u
        ON u.id = wi.invited_by
      WHERE wi.workspace_id = $1
      ORDER BY wi.created_at DESC
    `,
    [workspace.id]
  );

  return result.rows.map((invitation) => {
    let status = "Pending";

    if (invitation.accepted_at) {
      status = "Accepted";
    } else if (invitation.revoked_at) {
      status = "Revoked";
    } else if (new Date(invitation.expires_at) <= new Date()) {
      status = "Expired";
    }

    return {
      ...invitation,
      status,
    };
  });
}
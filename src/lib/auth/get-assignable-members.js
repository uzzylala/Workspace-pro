import { query } from "@/lib/db";
import { requireWorkspaceRole } from "./require-workspace-role";

export async function getAssignableMembers() {
  const workspace = await requireWorkspaceRole(["owner", "admin"]);

  const result = await query(
    `
      SELECT
        u.id,
        u.name,
        u.email,
        wm.role
      FROM workspace_members wm
      JOIN neon_auth."user" u
        ON u.id = wm.user_id
      WHERE wm.workspace_id = $1
        AND wm.role IN ('admin', 'member')
      ORDER BY u.name ASC
    `,
    [workspace.id]
  );

  return result.rows;
}
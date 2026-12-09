import { query } from "@/lib/db";
import { requireWorkspaceRole } from "./require-workspace-role";

export async function getWorkspaceMembers(page = 1) {
  const workspace = await requireWorkspaceRole(["owner", "admin"]);

  const countResult = await query(
    `
      SELECT COUNT(*) AS total
      FROM workspace_members
      WHERE workspace_id = $1
    `,
    [workspace.id]
  );

  const totalMembers = Number(countResult.rows[0].total);

  const limit = 20;
  const totalPages = Math.ceil(totalMembers / limit);

  const currentPage = Math.min(
    Math.max(Number.isInteger(page) ? page : 1, 1),
    Math.max(totalPages, 1)
  );

  const offset = (currentPage - 1) * limit;

  const result = await query(
    `
      SELECT
        wm.user_id,
        u.name,
        u.email,
        wm.role,
        wm.joined_at
      FROM workspace_members wm
      JOIN neon_auth."user" u
        ON u.id = wm.user_id
      WHERE wm.workspace_id = $1
      ORDER BY
        CASE wm.role
          WHEN 'owner' THEN 1
          WHEN 'admin' THEN 2
          WHEN 'member' THEN 3
        END,
        wm.joined_at ASC
      LIMIT $2 OFFSET $3
    `,
    [workspace.id, limit, offset]
  );

  return {
  members: result.rows,
  currentPage,
  totalPages,
  totalMembers,
  currentUserRole: workspace.role,
};
}

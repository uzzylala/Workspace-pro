import { query } from "@/lib/db";
import { getCurrentUser } from "./get-current-user";

export async function getUserWorkspaces() {
  const user = await getCurrentUser();

  if (!user) {
    return [];
  }

  const result = await query(
  `
    SELECT
      w.id,
w.name,
w.created_at,
w.logo_storage_key,
wm.role,
wm.joined_at,
      (
        SELECT COUNT(*)::int
        FROM workspace_members member_count
        WHERE member_count.workspace_id = w.id
      ) AS member_count
    FROM workspace_members wm
    JOIN workspaces w
      ON w.id = wm.workspace_id
    WHERE wm.user_id = $1
    ORDER BY w.created_at ASC
  `,
  [user.id]
);

  return result.rows;
}

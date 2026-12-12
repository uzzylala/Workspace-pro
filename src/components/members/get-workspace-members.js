import { query } from "@/lib/db";

export async function getWorkspaceMembers(workspaceId) {
  const result = await query(
    `
      SELECT
        u.id,
        u.name,
        u.email,
        u.image,
        u."createdAt" AS account_created_at,
        wm.role,
        wm.joined_at,
        mp.bio,
        mp.avatar_storage_key
      FROM workspace_members wm
      JOIN neon_auth."user" u
        ON u.id = wm.user_id
      LEFT JOIN member_profiles mp
        ON mp.user_id = u.id
      WHERE wm.workspace_id = $1
      ORDER BY wm.joined_at ASC
    `,
    [workspaceId]
  );

  return result.rows;
}

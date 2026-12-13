import { query } from "@/lib/db";
import { requireWorkspace } from "./require-workspace";

export async function getWorkspaceMemberProfile(userId) {
  const workspace = await requireWorkspace();

  const result = await query(
    `
      SELECT
        wm.user_id,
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
      LEFT JOIN public.member_profiles mp
        ON mp.user_id = wm.user_id
      WHERE wm.workspace_id = $1
        AND wm.user_id = $2
      LIMIT 1
    `,
    [workspace.id, userId]
  );

  return result.rows[0] ?? null;
}

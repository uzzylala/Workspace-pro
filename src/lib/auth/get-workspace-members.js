import { query } from "@/lib/db";
import { requireWorkspaceRole } from "./require-workspace-role";

export async function getWorkspaceMembers(
  page = 1,
  search = "",
  role = "all"
) {
  const workspace = await requireWorkspaceRole([
  "owner",
  "admin",
  "member",
]);

  const searchTerm = search.trim();

  const validRoles = ["all", "owner", "admin", "member"];

  const roleFilter = validRoles.includes(role) ? role : "all";

  const countResult = await query(
    `
      SELECT COUNT(*) AS total
      FROM workspace_members wm
      JOIN neon_auth."user" u
        ON u.id = wm.user_id
      WHERE wm.workspace_id = $1
        AND (
          $2 = ''
          OR u.name ILIKE '%' || $2 || '%'
          OR u.email ILIKE '%' || $2 || '%'
        )
        AND ($3 = 'all' OR wm.role = $3)
    `,
    [workspace.id, searchTerm, roleFilter]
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
        AND (
          $2 = ''
          OR u.name ILIKE '%' || $2 || '%'
          OR u.email ILIKE '%' || $2 || '%'
        )
        AND ($3 = 'all' OR wm.role = $3)
      ORDER BY
        CASE wm.role
          WHEN 'owner' THEN 1
          WHEN 'admin' THEN 2
          WHEN 'member' THEN 3
        END,
        wm.joined_at ASC
      LIMIT $4 OFFSET $5
    `,
    [workspace.id, searchTerm, roleFilter, limit, offset]
  );

  return {
    members: result.rows,
    currentPage,
    totalPages,
    totalMembers,
    currentUserRole: workspace.role,
    searchTerm,
    roleFilter,
  };
}

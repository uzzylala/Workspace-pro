import { query } from "@/lib/db";

export async function getWorkspaceActivities(
  workspaceId,
  page = 1,
  activityType = "all"
) {
  const limit = 15;
  const offset = (page - 1) * limit;

  const validActivityTypes = [
    "project.created",
    "project.updated",
    "project.deleted",
    "task.created",
    "task.updated",
    "task.deleted",
    "task.status_updated",
    "invitation.created",
    "invitation.revoked",
    "invitation.accepted",
    "member.role_updated",
    "member.removed",
  ];

  const selectedType = validActivityTypes.includes(activityType)
    ? activityType
    : "all";

  const values = [workspaceId];
  let typeCondition = "";

  if (selectedType !== "all") {
    values.push(selectedType);
    typeCondition = "AND wa.activity_type = $2";
  }

  const countResult = await query(
    `
      SELECT COUNT(*)::int AS total
      FROM workspace_activity wa
      WHERE wa.workspace_id = $1
      ${typeCondition}
    `,
    values
  );

  const total = countResult.rows[0].total;
  const totalPages = Math.ceil(total / limit);

  values.push(limit);
  values.push(offset);

  const activitiesResult = await query(
    `
      SELECT
        wa.id,
        wa.activity_type,
        wa.entity_type,
        wa.entity_id,
        wa.description,
        wa.metadata,
        wa.created_at,
        u.name AS actor_name,
        wm.role AS actor_role
      FROM workspace_activity wa
      LEFT JOIN neon_auth."user" u
      ON u.id = wa.actor_id
      LEFT JOIN workspace_members wm
      ON wm.workspace_id = wa.workspace_id
      AND wm.user_id = wa.actor_id
      WHERE wa.workspace_id = $1
      ${typeCondition}
      ORDER BY wa.created_at DESC, wa.id DESC
      LIMIT $${values.length - 1}
      OFFSET $${values.length}
    `,
    values
  );

  return {
  activities: activitiesResult.rows,
  currentPage: page,
  totalPages,
  total,
  hasMore: page < totalPages,
};
}

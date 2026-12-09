import { query } from "@/lib/db";

export async function createActivity({
  workspaceId,
  actorId,
  activityType,
  entityType = null,
  entityId = null,
  description,
  metadata = {},
}) {
  await query(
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
      workspaceId,
      actorId,
      activityType,
      entityType,
      entityId,
      description,
      JSON.stringify(metadata),
    ]
  );
}
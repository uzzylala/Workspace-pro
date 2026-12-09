import { query } from "@/lib/db";

export async function createNotification({
  userId,
  workspaceId,
  actorId = null,
  notificationType,
  title,
  message,
  entityType = null,
  entityId = null,
  link = null,
  metadata = {},
}) {
  await query(
    `
      INSERT INTO notifications (
        user_id,
        workspace_id,
        actor_id,
        notification_type,
        title,
        message,
        entity_type,
        entity_id,
        link,
        metadata
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    `,
    [
      userId,
      workspaceId,
      actorId,
      notificationType,
      title,
      message,
      entityType,
      entityId,
      link,
      JSON.stringify(metadata),
    ]
  );
}
import { query } from "@/lib/db";

export async function getNotifications(userId, workspaceId) {
  const notificationsResult = await query(
    `
      SELECT
        n.id,
        n.notification_type,
        n.title,
        n.message,
        n.entity_type,
        n.entity_id,
        n.link,
        n.metadata,
        n.read_at,
        n.created_at,
        u.name AS actor_name
      FROM notifications n
      LEFT JOIN neon_auth."user" u
        ON u.id = n.actor_id
      WHERE n.user_id = $1
        AND n.workspace_id = $2
      ORDER BY n.created_at DESC, n.id DESC
      LIMIT 20
    `,
    [userId, workspaceId]
  );

  const unreadResult = await query(
    `
      SELECT COUNT(*)::int AS unread_count
      FROM notifications
      WHERE user_id = $1
        AND workspace_id = $2
        AND read_at IS NULL
    `,
    [userId, workspaceId]
  );

  return {
    notifications: notificationsResult.rows,
    unreadCount: unreadResult.rows[0].unread_count,
  };
}
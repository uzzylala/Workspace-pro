import { query } from "@/lib/db";

export async function getTaskCommentRecipients(taskId, workspaceId, actorId) {
  const result = await query(
    `
      SELECT DISTINCT recipients.user_id
      FROM (
        SELECT t.created_by AS user_id
        FROM tasks t
        WHERE t.id = $1

        UNION

        SELECT t.assigned_to AS user_id
        FROM tasks t
        WHERE t.id = $1

        UNION

        SELECT c.user_id
        FROM task_comments c
        WHERE c.task_id = $1
      ) AS recipients
      WHERE recipients.user_id IS NOT NULL
        AND recipients.user_id <> $2
        AND EXISTS (
          SELECT 1
          FROM workspace_members wm
          WHERE wm.user_id = recipients.user_id
            AND wm.workspace_id = $3
        )
    `,
    [taskId, actorId, workspaceId]
  );

  return result.rows.map((row) => row.user_id);
}
import { query } from "@/lib/db";

export async function getTaskComments(taskId, workspaceId) {
  const result = await query(
    `
      SELECT
        c.id,
        c.task_id,
        c.user_id,
        c.content,
        c.created_at,
        c.updated_at,
        u.name AS author_name,
        wm.role AS author_role,
        COALESCE(
          JSON_AGG(
            JSON_BUILD_OBJECT(
              'id', a.id,
              'original_name', a.original_name,
              'mime_type', a.mime_type,
              'size_bytes', a.size_bytes,
              'created_at', a.created_at
            )
            ORDER BY a.created_at
          ) FILTER (WHERE a.id IS NOT NULL),
          '[]'::json
        ) AS attachments
      FROM task_comments c
      JOIN tasks t ON t.id = c.task_id
      JOIN projects p ON p.id = t.project_id
      LEFT JOIN neon_auth."user" u ON u.id = c.user_id
      LEFT JOIN workspace_members wm
      ON wm.user_id = c.user_id
      AND wm.workspace_id = p.workspace_id
      LEFT JOIN task_attachments a ON a.comment_id = c.id
      WHERE c.task_id = $1
        AND p.workspace_id = $2
      GROUP BY c.id, u.name, wm.role
      ORDER BY c.created_at DESC, c.id DESC
    `,
    [taskId, workspaceId]
  );

  return result.rows;
}

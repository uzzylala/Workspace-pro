import { query } from "@/lib/db";
import { requireWorkspace } from "./require-workspace";

export async function getMemberTaskStats(userId) {
  const workspace = await requireWorkspace();

  const result = await query(
    `
      SELECT
        COUNT(t.id)::int AS total_tasks,

        COUNT(t.id) FILTER (
          WHERE t.status = 'Pending'
        )::int AS pending_tasks,

        COUNT(t.id) FILTER (
          WHERE t.status = 'In Progress'
        )::int AS in_progress_tasks,

        COUNT(t.id) FILTER (
          WHERE t.status = 'Completed'
        )::int AS completed_tasks

      FROM tasks t
      JOIN projects p
        ON p.id = t.project_id

      WHERE p.workspace_id = $1
        AND EXISTS (
  SELECT 1
  FROM task_assignees ta
  WHERE ta.task_id = t.id
    AND ta.user_id = $2
)
    `,
    [workspace.id, userId]
  );

  return result.rows[0];
}

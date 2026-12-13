"use server";

import { refresh } from "next/cache";

import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { requireWorkspace } from "@/lib/auth/require-workspace";

// Owners and admins, or an assignee of the task.
async function canEdit(taskId) {
  const user = await getCurrentUser();
  if (!user || !/^\d+$/.test(taskId)) return false;
  const workspace = await requireWorkspace();
  const { rows } = await query(
    `SELECT 1 FROM tasks t JOIN projects p ON p.id = t.project_id
     WHERE t.id = $1 AND p.workspace_id = $2
       AND ($3 OR EXISTS (SELECT 1 FROM task_assignees a WHERE a.task_id = t.id AND a.user_id = $4))`,
    [taskId, workspace.id, ["owner", "admin"].includes(workspace.role), user.id]
  );
  return rows.length > 0;
}

export async function changeExtras(formData) {
  const taskId = String(formData.get("taskId"));
  if (!(await canEdit(taskId))) return;

  const intent = formData.get("intent");
  const id = String(formData.get("id") ?? "");
  const text = String(formData.get("text") ?? "").trim();

  if (intent === "add-label" && text) {
    await query(
      "INSERT INTO task_labels (task_id, name) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [taskId, text.slice(0, 30)]
    );
  } else if (intent === "add-subtask" && text) {
    await query("INSERT INTO subtasks (task_id, title) VALUES ($1, $2)", [taskId, text.slice(0, 200)]);
  } else if (intent === "remove-label" && /^\d+$/.test(id)) {
    await query("DELETE FROM task_labels WHERE id = $1 AND task_id = $2", [id, taskId]);
  } else if (intent === "toggle-subtask" && /^\d+$/.test(id)) {
    await query("UPDATE subtasks SET is_done = NOT is_done, updated_at = NOW() WHERE id = $1 AND task_id = $2", [id, taskId]);
  } else if (intent === "remove-subtask" && /^\d+$/.test(id)) {
    await query("DELETE FROM subtasks WHERE id = $1 AND task_id = $2", [id, taskId]);
  }

  refresh();
}

import Link from "next/link";
import { connection } from "next/server";

import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { requireWorkspace } from "@/lib/auth/require-workspace";

export default async function DueReminders() {
  await connection();
  const user = await getCurrentUser();
  if (!user) return null;
  const workspace = await requireWorkspace();

  const { rows } = await query(
    `SELECT t.id::text, t.project_id::text, t.title, t.due_date < NOW() AS overdue
     FROM tasks t
     JOIN projects p ON p.id = t.project_id
     JOIN task_assignees a ON a.task_id = t.id
     WHERE p.workspace_id = $1 AND a.user_id = $2 AND t.status <> 'Completed'
       AND t.due_date < NOW() + INTERVAL '48 hours'
     ORDER BY t.due_date
     LIMIT 5`,
    [workspace.id, user.id]
  );

  if (rows.length === 0) return null;

  return (
    <aside className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
      <p className="font-semibold text-amber-800">Due reminders</p>
      <ul className="mt-2 space-y-1">
        {rows.map((task) => (
          <li key={task.id}>
            <Link href={`/projects/${task.project_id}/tasks/${task.id}`} className="text-slate-800 underline">
              {task.title}
            </Link>{" "}
            <span className="text-amber-700">{task.overdue ? "(overdue)" : "(due within 48 hours)"}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

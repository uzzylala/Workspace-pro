import { connection } from "next/server";
import { query } from "@/lib/db";
import { changeExtras } from "@/app/actions/task-extra-actions";

const input = "rounded-lg border border-slate-300 px-3 py-1 text-sm";

function Action({ taskId, intent, id, children, label }) {
  return (
    <form action={changeExtras} className="inline">
      <input type="hidden" name="taskId" value={taskId} />
      <input type="hidden" name="intent" value={intent} />
      <input type="hidden" name="id" value={id} />
      <button type="submit" aria-label={label} className="text-sm text-slate-600">
        {children}
      </button>
    </form>
  );
}

function Add({ taskId, intent, placeholder, maxLength }) {
  return (
    <form action={changeExtras} className="mt-3 flex gap-2">
      <input type="hidden" name="taskId" value={taskId} />
      <input type="hidden" name="intent" value={intent} />
      <input name="text" required maxLength={maxLength} aria-label={placeholder} placeholder={placeholder} className={input} />
      <button type="submit" className="text-sm font-semibold text-indigo-600">Add</button>
    </form>
  );
}

// Render only for a task already checked against the active workspace.
export default async function TaskExtras({ taskId }) {
  await connection();
  const [labels, subtasks] = await Promise.all([
    query("SELECT id::text, name FROM task_labels WHERE task_id = $1 ORDER BY name", [taskId]),
    query("SELECT id::text, title, is_done FROM subtasks WHERE task_id = $1 ORDER BY id", [taskId]),
  ]);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="font-semibold text-slate-900">Labels</h2>
      <div className="mt-2 flex flex-wrap gap-2">
        {labels.rows.map((label) => (
          <span key={label.id} className="rounded-full bg-indigo-50 px-3 py-1 text-xs text-indigo-700">
            {label.name}{" "}
            <Action taskId={taskId} intent="remove-label" id={label.id} label={`Remove ${label.name}`}>×</Action>
          </span>
        ))}
      </div>
      <Add taskId={taskId} intent="add-label" placeholder="New label" maxLength={30} />

      <h2 className="mt-6 font-semibold text-slate-900">
        Subtasks ({subtasks.rows.filter((item) => item.is_done).length}/{subtasks.rows.length})
      </h2>
      <ul className="mt-2 space-y-2">
        {subtasks.rows.map((item) => (
          <li key={item.id} className="flex items-center gap-3">
            <Action taskId={taskId} intent="toggle-subtask" id={item.id} label={`Toggle ${item.title}`}>
              {item.is_done ? "☑" : "☐"}
            </Action>
            <span className={`flex-1 text-sm ${item.is_done ? "text-slate-400 line-through" : "text-slate-700"}`}>
              {item.title}
            </span>
            <Action taskId={taskId} intent="remove-subtask" id={item.id} label={`Remove ${item.title}`}>×</Action>
          </li>
        ))}
      </ul>
      <Add taskId={taskId} intent="add-subtask" placeholder="New subtask" maxLength={200} />
    </section>
  );
}

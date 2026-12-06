import { cacheLife, cacheTag } from "next/cache";

import { query } from "@/lib/db";


export async function getRecentProjects() {
  "use cache";

  cacheLife("minutes");
  cacheTag("recent-projects", "tasks");

  const result = await query(`
    SELECT
      p.id,
      p.name,
      p.description,
      p.created_at,
      COUNT(t.id)::INTEGER AS total_tasks,
      COUNT(t.id) FILTER (
        WHERE t.status = 'Completed'
      )::INTEGER AS completed_tasks
    FROM projects p
    LEFT JOIN tasks t ON t.project_id = p.id
    GROUP BY p.id
    ORDER BY p.created_at DESC
  `);

  return result.rows.map((project) => {
    const totalTasks = project.total_tasks;
    const completedTasks = project.completed_tasks;

    const progress =
      totalTasks === 0
        ? 0
        : Math.round((completedTasks / totalTasks) * 100);

    const status =
      totalTasks === 0
        ? "Not Started"
        : completedTasks === totalTasks
          ? "Completed"
          : "In Progress";

    return {
      ...project,
      progress,
      status,
    };
  });
}

export async function getProjectById(projectId) {
  "use cache";

  cacheLife("minutes");
  cacheTag("projects", `project-${projectId}`);

  const result = await query(
    `
      SELECT
        id,
        name,
        description,
        created_at
      FROM projects
      WHERE id = $1
    `,
    [projectId]
  );

  return result.rows[0] ?? null;
}

export async function getTasksByProjectId(projectId) {
  "use cache";

  cacheLife("minutes");
  cacheTag("tasks", `project-${projectId}`);

  const result = await query(
    `
      SELECT
        id,
        project_id,
        title,
        description,
        priority,
        status,
        created_at
      FROM tasks
      WHERE project_id = $1
      ORDER BY created_at DESC
    `,
    [projectId]
  );

  return result.rows;
}

export async function getTaskById(taskId) {
  "use cache";

  cacheLife("minutes");
  cacheTag("tasks", `task-${taskId}`);

  if (!/^[1-9]\d*$/.test(taskId)) {
    return null;
  }

  const result = await query(
    `
      SELECT
        id,
        project_id,
        title,
        description,
        priority,
        status,
        created_at
      FROM tasks
      WHERE id = $1
    `,
    [taskId]
  );

  return result.rows[0] ?? null;
}

export async function getDashboardStats() {
  "use cache";

  cacheLife("minutes");
  cacheTag("dashboard-stats", "tasks", "projects");

  const result = await query(`
    SELECT
      (SELECT COUNT(*) FROM projects)::INTEGER AS total_projects,

      (SELECT COUNT(*)
       FROM tasks
       WHERE status = 'Completed'
      )::INTEGER AS completed_tasks,

      (SELECT COUNT(*)
       FROM tasks
       WHERE status = 'Pending'
      )::INTEGER AS pending_tasks
  `);

  return result.rows[0];
}


export async function getProjects({ search = "", status = "" } = {}) {
  const result = await query(
    `
      WITH project_counts AS (
        SELECT
          p.id,
          p.name,
          p.description,
          p.created_at,
          COUNT(t.id)::INTEGER AS total_tasks,
          COUNT(t.id) FILTER (
            WHERE t.status = 'Completed'
          )::INTEGER AS completed_tasks
        FROM projects p
        LEFT JOIN tasks t ON t.project_id = p.id
        GROUP BY p.id
      ),
      projects_with_status AS (
        SELECT
          *,
          CASE
            WHEN total_tasks = 0 THEN 'Not Started'
            WHEN completed_tasks = total_tasks THEN 'Completed'
            ELSE 'In Progress'
          END AS status,
          CASE
            WHEN total_tasks = 0 THEN 0
            ELSE ROUND(
              (completed_tasks::NUMERIC / total_tasks) * 100
            )::INTEGER
          END AS progress
        FROM project_counts
      )
      SELECT *
      FROM projects_with_status
      WHERE
        ($1 = '' OR name ILIKE '%' || $1 || '%')
        AND ($2 = '' OR status = $2)
      ORDER BY created_at DESC
    `,
    [search.trim(), status]
  );

  return result.rows;
}

import { cacheLife, cacheTag } from "next/cache";

import { query } from "@/lib/db";
import { requireWorkspace } from "@/lib/auth/require-workspace";


export async function getRecentProjects() {
  const workspace = await requireWorkspace();

  const result = await query(
    `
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
      WHERE p.workspace_id = $1
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `,
    [workspace.id]
  );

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
  const workspace = await requireWorkspace();

  return getCachedProjectById(projectId, workspace.id);
}

async function getCachedProjectById(projectId, workspaceId) {
  "use cache";

  cacheLife("minutes");
  cacheTag(
    "projects",
    `project-${projectId}`,
    `workspace-${workspaceId}-projects`
  );

  const result = await query(
    `
      SELECT
        id,
        name,
        description,
        created_at
      FROM projects
      WHERE id = $1
        AND workspace_id = $2
    `,
    [projectId, workspaceId]
  );

  return result.rows[0] ?? null;
}

export async function getTasksByProjectId(projectId) {
  const workspace = await requireWorkspace();

  return getCachedTasksByProjectId(projectId, workspace.id);
}

async function getCachedTasksByProjectId(projectId, workspaceId) {
  "use cache";

  cacheLife("minutes");
  cacheTag(
    "tasks",
    `project-${projectId}`,
    `workspace-${workspaceId}-tasks`
  );

  const result = await query(
    `
      SELECT
        t.id,
        t.project_id,
        t.title,
        t.description,
        t.priority,
        t.status,
        t.created_at
      FROM tasks t
      JOIN projects p ON p.id = t.project_id
      WHERE t.project_id = $1
        AND p.workspace_id = $2
      ORDER BY t.created_at DESC
    `,
    [projectId, workspaceId]
  );

  return result.rows;
}

export async function getFilteredTasks({
  projectId,
  search = "",
  status = "",
  priority = "",
  page = 1,
  limit = 6,
}) {
  const workspace = await requireWorkspace();

  const currentPage = Math.max(1, Number(page) || 1);
  const pageSize = Math.max(1, Number(limit) || 6);
  const offset = (currentPage - 1) * pageSize;

  const result = await query(
    `
      WITH filtered_tasks AS (
        SELECT
          t.id,
          t.project_id,
          t.title,
          t.description,
          t.priority,
          t.status,
          t.created_at
        FROM tasks t
        JOIN projects p ON p.id = t.project_id
        WHERE
          t.project_id = $1
          AND p.workspace_id = $2
          AND ($3 = '' OR t.title ILIKE '%' || $3 || '%')
          AND ($4 = '' OR t.status = $4)
          AND ($5 = '' OR t.priority = $5)
      ),
      total_count AS (
        SELECT COUNT(*)::INTEGER AS total_tasks
        FROM filtered_tasks
      ),
      paginated_tasks AS (
        SELECT *
        FROM filtered_tasks
        ORDER BY created_at DESC
        LIMIT $6
        OFFSET $7
      )
      SELECT
        paginated_tasks.*,
        total_count.total_tasks
      FROM total_count
      LEFT JOIN paginated_tasks ON TRUE
      ORDER BY paginated_tasks.created_at DESC
    `,
    [
      projectId,
      workspace.id,
      search.trim(),
      status,
      priority,
      pageSize,
      offset,
    ]
  );

  const totalTasks = result.rows[0]?.total_tasks ?? 0;

  const tasks = result.rows
    .filter((task) => task.id !== null)
    .map(({ total_tasks, ...task }) => task);

  return {
    tasks,
    totalTasks,
    totalPages: Math.ceil(totalTasks / pageSize),
    currentPage,
    pageSize,
  };
}

export async function getTaskById(taskId) {
  const workspace = await requireWorkspace();

  return getCachedTaskById(taskId, workspace.id);
}

async function getCachedTaskById(taskId, workspaceId) {
  "use cache";

  cacheLife("minutes");
  cacheTag(
    "tasks",
    `task-${taskId}`,
    `workspace-${workspaceId}-tasks`
  );

  if (!/^[1-9]\d*$/.test(taskId)) {
    return null;
  }

  const result = await query(
    `
      SELECT
        t.id,
        t.project_id,
        t.title,
        t.description,
        t.priority,
        t.status,
        t.assigned_to,
        t.created_at
      FROM tasks t
      JOIN projects p ON p.id = t.project_id
      WHERE t.id = $1
        AND p.workspace_id = $2
    `,
    [taskId, workspaceId]
  );

  return result.rows[0] ?? null;
}

export async function getDashboardStats() {
  const workspace = await requireWorkspace();

  return getCachedDashboardStats(workspace.id);
}

async function getCachedDashboardStats(workspaceId) {
  "use cache";

  cacheLife("minutes");
  cacheTag(
    "dashboard-stats",
    "projects",
    "tasks",
    `workspace-${workspaceId}-stats`
  );

  const result = await query(
    `
      SELECT
        (
          SELECT COUNT(*)::INTEGER
          FROM projects
          WHERE workspace_id = $1
        ) AS total_projects,

        (
          SELECT COUNT(*)::INTEGER
          FROM projects p
          WHERE p.workspace_id = $1
            AND EXISTS (
              SELECT 1
              FROM tasks t
              WHERE t.project_id = p.id
            )
            AND NOT EXISTS (
              SELECT 1
              FROM tasks t
              WHERE t.project_id = p.id
                AND t.status <> 'Completed'
            )
        ) AS completed_projects,

        (
          SELECT COUNT(*)::INTEGER
          FROM projects p
          WHERE p.workspace_id = $1
            AND (
              NOT EXISTS (
                SELECT 1
                FROM tasks t
                WHERE t.project_id = p.id
              )
              OR EXISTS (
                SELECT 1
                FROM tasks t
                WHERE t.project_id = p.id
                  AND t.status <> 'Completed'
              )
            )
        ) AS pending_projects,

        (
          SELECT COUNT(*)::INTEGER
          FROM tasks t
          JOIN projects p ON p.id = t.project_id
          WHERE p.workspace_id = $1
        ) AS total_tasks,

        (
  SELECT COUNT(*)::INTEGER
  FROM tasks t
  JOIN projects p ON p.id = t.project_id
  WHERE p.workspace_id = $1
    AND t.status = 'Pending'
) AS pending_tasks

        (
          SELECT COUNT(*)::INTEGER
          FROM workspace_members
          WHERE workspace_id = $1
        ) AS total_members
    `,
    [workspaceId]
  );

  return result.rows[0];
}

export async function getProjects({
  search = "",
  status = "",
  page = 1,
  limit = 6,
} = {}) {
  const workspace = await requireWorkspace();

  const currentPage = Math.max(1, Number(page) || 1);
  const pageSize = Math.max(1, Number(limit) || 6);
  const offset = (currentPage - 1) * pageSize;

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
        WHERE p.workspace_id = $1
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
      ),
      filtered_projects AS (
        SELECT *
        FROM projects_with_status
        WHERE
          ($2 = '' OR name ILIKE '%' || $2 || '%')
          AND ($3 = '' OR status = $3)
      ),
      total_count AS (
        SELECT COUNT(*)::INTEGER AS total_projects
        FROM filtered_projects
      ),
      paginated_projects AS (
        SELECT *
        FROM filtered_projects
        ORDER BY created_at DESC
        LIMIT $4
        OFFSET $5
      )
      SELECT
        paginated_projects.*,
        total_count.total_projects
      FROM total_count
      LEFT JOIN paginated_projects ON TRUE
      ORDER BY paginated_projects.created_at DESC
    `,
    [workspace.id, search.trim(), status, pageSize, offset]
  );

  const totalProjects = result.rows[0]?.total_projects ?? 0;

  const projects = result.rows
    .filter((project) => project.id !== null)
    .map(({ total_projects, ...project }) => project);

  return {
    projects,
    totalProjects,
    totalPages: Math.ceil(totalProjects / pageSize),
    currentPage,
    pageSize,
  };
}
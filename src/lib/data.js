import { cacheLife, cacheTag } from "next/cache";

import { query } from "@/lib/db";
import { requireWorkspace } from "@/lib/auth/require-workspace";
import { getDownloadUrl } from "@/lib/storage/get-download-url";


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
      LIMIT 5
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
        t.created_at,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'user_id', ta.user_id,
                'avatar_storage_key', mp.avatar_storage_key
              )
            )
            FROM task_assignees ta
            LEFT JOIN member_profiles mp
              ON mp.user_id = ta.user_id
            WHERE ta.task_id = t.id
          ),
          '[]'::JSON
        ) AS assigned_members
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
        total_count.total_tasks,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'user_id', ta.user_id,
                'avatar_storage_key', mp.avatar_storage_key
              )
            )
            FROM task_assignees ta
            LEFT JOIN member_profiles mp
              ON mp.user_id = ta.user_id
            WHERE ta.task_id = paginated_tasks.id
          ),
          '[]'::JSON
        ) AS assigned_members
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
        t.created_at,
        t.due_date,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'user_id', ta.user_id,
                'avatar_storage_key', mp.avatar_storage_key
              )
            )
            FROM task_assignees ta
            LEFT JOIN member_profiles mp
              ON mp.user_id = ta.user_id
            WHERE ta.task_id = t.id
          ),
          '[]'::JSON
        ) AS assigned_members
      FROM tasks t
      JOIN projects p ON p.id = t.project_id
      WHERE t.id = $1
        AND p.workspace_id = $2
    `,
    [taskId, workspaceId]
  );

  return result.rows[0] ?? null;
}

// Signed URLs expire after 5 minutes, so they are created outside the cache.
export async function getTaskById(taskId) {
  const workspace = await requireWorkspace();

  const task = await getCachedTaskById(taskId, workspace.id);

  if (!task) {
    return null;
  }

  const assignedMembers = await Promise.all(
    task.assigned_members.map(async (member) => {
      let avatarUrl = null;

      if (member.avatar_storage_key) {
        try {
          avatarUrl = await getDownloadUrl(
            member.avatar_storage_key
          );
        } catch {
          avatarUrl = null;
        }
      }

      return {
        ...member,
        avatar_url: avatarUrl,
      };
    })
  );

  return {
    ...task,
    assigned_members: assignedMembers,
  };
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
) AS pending_tasks,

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
      project_assignees AS (
        SELECT DISTINCT
          t.project_id,
          ta.user_id
        FROM tasks t
        INNER JOIN projects p
          ON p.id = t.project_id
        INNER JOIN task_assignees ta
          ON ta.task_id = t.id
        WHERE p.workspace_id = $1
      ),
      project_member_data AS (
        SELECT
          pa.project_id,
          COUNT(*)::INTEGER AS assigned_members_count,
          COALESCE(
            (
              SELECT json_agg(
                json_build_object(
                  'user_id', members.user_id,
                  'name', members.name,
                  'avatar_storage_key', members.avatar_storage_key
                )
              )
              FROM (
                SELECT
                  pa2.user_id,
                  COALESCE(u.name, u.email) AS name,
                  mp.avatar_storage_key
                FROM project_assignees pa2
                LEFT JOIN member_profiles mp
                  ON mp.user_id = pa2.user_id
                LEFT JOIN neon_auth."user" u
                  ON u.id = pa2.user_id
                WHERE pa2.project_id = pa.project_id
                ORDER BY pa2.user_id
                LIMIT 4
              ) members
            ),
            '[]'::JSON
          ) AS assigned_members
        FROM project_assignees pa
        GROUP BY pa.project_id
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
        total_count.total_projects,
        COALESCE(
          project_member_data.assigned_members_count,
          0
        ) AS assigned_members_count,
        COALESCE(
          project_member_data.assigned_members,
          '[]'::JSON
        ) AS assigned_members
      FROM total_count
      LEFT JOIN paginated_projects ON TRUE
      LEFT JOIN project_member_data
        ON project_member_data.project_id = paginated_projects.id
      ORDER BY paginated_projects.created_at DESC
    `,
    [workspace.id, search.trim(), status, pageSize, offset]
  );

  const totalProjects = result.rows[0]?.total_projects ?? 0;

  const projects = result.rows
    .filter((project) => project.id !== null)
    .map(({ total_projects, ...project }) => project);

  const projectsWithAvatars = await Promise.all(
    projects.map(async (project) => {
      const assignedMembers = await Promise.all(
        project.assigned_members.map(async (member) => {
          if (!member.avatar_storage_key) {
            return {
              ...member,
              avatar_url: null,
            };
          }

          try {
            return {
              ...member,
              avatar_url: await getDownloadUrl(
                member.avatar_storage_key
              ),
            };
          } catch {
            return {
              ...member,
              avatar_url: null,
            };
          }
        })
      );

      return {
        ...project,
        assigned_members: assignedMembers,
      };
    })
  );

  return {
    projects: projectsWithAvatars,
    totalProjects,
    totalPages: Math.ceil(totalProjects / pageSize),
    currentPage,
    pageSize,
  };
}

export async function getTaskStatusBreakdown() {
  const workspace = await requireWorkspace();

  return getCachedTaskStatusBreakdown(workspace.id);
}

async function getCachedTaskStatusBreakdown(workspaceId) {
  "use cache";

  cacheLife("minutes");
  cacheTag(
    "tasks",
    "analytics",
    `workspace-${workspaceId}-stats`
  );

  const result = await query(
    `
      SELECT
        t.status,
        COUNT(*)::INTEGER AS total
      FROM tasks t
      JOIN projects p ON p.id = t.project_id
      WHERE p.workspace_id = $1
      GROUP BY t.status
      ORDER BY
        CASE t.status
          WHEN 'Pending' THEN 1
          WHEN 'In Progress' THEN 2
          WHEN 'Completed' THEN 3
          ELSE 4
        END
    `,
    [workspaceId]
  );

  return result.rows;
}

export async function getProjectCompletionStats() {
  const workspace = await requireWorkspace();

  return getCachedProjectCompletionStats(workspace.id);
}

async function getCachedProjectCompletionStats(workspaceId) {
  "use cache";

  cacheLife("minutes");
  cacheTag(
    "projects",
    "tasks",
    "analytics",
    `workspace-${workspaceId}-stats`
  );

  const result = await query(
    `
      SELECT
        CASE
          WHEN COUNT(t.id) = 0 THEN 'Not Started'
          WHEN COUNT(t.id) FILTER (
            WHERE t.status = 'Completed'
          ) = COUNT(t.id) THEN 'Completed'
          ELSE 'In Progress'
        END AS status,
        COUNT(DISTINCT p.id)::INTEGER AS total
      FROM projects p
      LEFT JOIN tasks t ON t.project_id = p.id
      WHERE p.workspace_id = $1
      GROUP BY
        CASE
          WHEN NOT EXISTS (
            SELECT 1
            FROM tasks t2
            WHERE t2.project_id = p.id
          ) THEN 'Not Started'
          WHEN NOT EXISTS (
            SELECT 1
            FROM tasks t3
            WHERE t3.project_id = p.id
              AND t3.status <> 'Completed'
          ) THEN 'Completed'
          ELSE 'In Progress'
        END
    `,
    [workspaceId]
  );

  return result.rows;
}

export async function getProjectPerformance() {
  const workspace = await requireWorkspace();

  return getCachedProjectPerformance(workspace.id);
}

async function getCachedProjectPerformance(workspaceId) {
  "use cache";

  cacheLife("minutes");
  cacheTag(
    "projects",
    "tasks",
    "analytics",
    `workspace-${workspaceId}-stats`
  );

  const result = await query(
    `
      SELECT
        p.id,
        p.name,
        COUNT(t.id)::INTEGER AS total_tasks,
        COUNT(t.id) FILTER (
          WHERE t.status = 'Completed'
        )::INTEGER AS completed_tasks,
        COUNT(t.id) FILTER (
          WHERE t.status = 'Pending'
        )::INTEGER AS pending_tasks,
        COUNT(t.id) FILTER (
          WHERE t.status = 'In Progress'
        )::INTEGER AS in_progress_tasks
      FROM projects p
      LEFT JOIN tasks t ON t.project_id = p.id
      WHERE p.workspace_id = $1
      GROUP BY p.id, p.name
      ORDER BY p.created_at DESC
    `,
    [workspaceId]
  );

  return result.rows;
}

export async function getTeamProductivity() {
  const workspace = await requireWorkspace();

  return getCachedTeamProductivity(workspace.id);
}

async function getCachedTeamProductivity(workspaceId) {
  "use cache";

  cacheLife("minutes");
  cacheTag(
    "tasks",
    "analytics",
    `workspace-${workspaceId}-stats`
  );

  const result = await query(
    `
      SELECT
        u.id AS user_id,
        u.name,
        COUNT(DISTINCT t.id)::INTEGER AS assigned_tasks,

        COUNT(DISTINCT t.id) FILTER (
          WHERE t.status = 'Completed'
        )::INTEGER AS completed_assigned_tasks,

        COUNT(DISTINCT t.id) FILTER (
          WHERE t.status = 'Pending'
        )::INTEGER AS pending_tasks,

        COUNT(DISTINCT t.id) FILTER (
          WHERE t.status = 'In Progress'
        )::INTEGER AS in_progress_tasks,

        COUNT(DISTINCT a.entity_id) FILTER (
  WHERE a.activity_type = 'task.status_updated'
    AND a.metadata->>'newStatus' = 'Completed'
)::INTEGER AS tasks_completed_by_member

      FROM workspace_members wm

      JOIN neon_auth."user" u
        ON u.id = wm.user_id

      LEFT JOIN task_assignees ta
  ON ta.user_id = wm.user_id

LEFT JOIN tasks t
  ON t.id = ta.task_id
  AND t.project_id IN (
    SELECT p.id
    FROM projects p
    WHERE p.workspace_id = wm.workspace_id
  )

      LEFT JOIN workspace_activity a
        ON a.actor_id = wm.user_id
        AND a.workspace_id = wm.workspace_id

      WHERE wm.workspace_id = $1

      GROUP BY u.id, u.name

      ORDER BY u.name ASC
    `,
    [workspaceId]
  );

  return result.rows;
}

export async function getTaskCompletionTrends() {
  const workspace = await requireWorkspace();

  return getCachedTaskCompletionTrends(workspace.id);
}

async function getCachedTaskCompletionTrends(workspaceId) {
  "use cache";

  cacheLife("minutes");
  cacheTag(
    "tasks",
    "analytics",
    `workspace-${workspaceId}-stats`
  );

  const result = await query(
    `
      SELECT
        DATE(a.created_at) AS completion_date,
        COUNT(DISTINCT a.entity_id)::INTEGER AS completed_tasks
      FROM workspace_activity a
      WHERE a.workspace_id = $1
        AND a.activity_type = 'task.status_updated'
        AND a.metadata->>'newStatus' = 'Completed'
        AND a.entity_id IS NOT NULL
      GROUP BY DATE(a.created_at)
      ORDER BY completion_date ASC
    `,
    [workspaceId]
  );

  return result.rows;
}

export async function getCollaborationStats() {
  const workspace = await requireWorkspace();

  return getCachedCollaborationStats(workspace.id);
}

async function getCachedCollaborationStats(workspaceId) {
  "use cache";

  cacheLife("minutes");
  cacheTag(
    "analytics",
    "tasks",
    `workspace-${workspaceId}-stats`
  );

  const result = await query(
    `
      SELECT
        COUNT(*) FILTER (
          WHERE activity_type = 'task.comment.created'
        )::INTEGER AS comments_created,

        COUNT(*) FILTER (
          WHERE activity_type = 'task.attachment.deleted'
        )::INTEGER AS attachments_deleted,

        COUNT(*) FILTER (
         WHERE activity_type = 'task.attachment.uploaded'
        )::INTEGER AS attachments_uploaded,

        COUNT(*) FILTER (
          WHERE activity_type = 'task.created'
        )::INTEGER AS tasks_created,

        COUNT(*) FILTER (
          WHERE activity_type = 'task.updated'
        )::INTEGER AS tasks_updated,

        COUNT(DISTINCT actor_id)::INTEGER AS active_contributors

      FROM workspace_activity
      WHERE workspace_id = $1
    `,
    [workspaceId]
  );

  return result.rows[0];
}

export async function getMemberEngagement() {
  const workspace = await requireWorkspace();

  return getCachedMemberEngagement(workspace.id);
}

async function getCachedMemberEngagement(workspaceId) {
  "use cache";

  cacheLife("minutes");
  cacheTag(
    "analytics",
    "tasks",
    `workspace-${workspaceId}-stats`
  );

  const result = await query(
    `
      WITH activity_stats AS (
        SELECT
          actor_id,

          COUNT(*) FILTER (
            WHERE activity_type = 'task.comment.created'
          )::INTEGER AS comments_posted,

          COUNT(*) FILTER (
            WHERE activity_type = 'task.created'
          )::INTEGER AS tasks_created,

          COUNT(*) FILTER (
            WHERE activity_type = 'task.updated'
          )::INTEGER AS tasks_updated,

          MAX(created_at) AS last_activity

        FROM workspace_activity
        WHERE workspace_id = $1
        GROUP BY actor_id
      ),

      attachment_stats AS (
        SELECT
          ta.uploaded_by AS user_id,
          COUNT(*)::INTEGER AS files_attached

        FROM task_attachments ta

        JOIN task_comments tc
          ON tc.id = ta.comment_id

        JOIN tasks t
          ON t.id = tc.task_id

        JOIN projects p
          ON p.id = t.project_id

        WHERE p.workspace_id = $1
        GROUP BY ta.uploaded_by
      )

      SELECT
        u.id AS user_id,
        u.name,

        COALESCE(a.comments_posted, 0) AS comments_posted,
        COALESCE(a.tasks_created, 0) AS tasks_created,
        COALESCE(a.tasks_updated, 0) AS tasks_updated,
        COALESCE(f.files_attached, 0) AS files_attached,
        a.last_activity

      FROM workspace_members wm

      JOIN neon_auth."user" u
        ON u.id = wm.user_id

      LEFT JOIN activity_stats a
        ON a.actor_id = wm.user_id

      LEFT JOIN attachment_stats f
        ON f.user_id = wm.user_id

      WHERE wm.workspace_id = $1

      ORDER BY u.name ASC
    `,
    [workspaceId]
  );

  return result.rows;
}

export async function getOverdueTasks() {
  const workspace = await requireWorkspace();

  const result = await query(
    `
      SELECT
        COUNT(*) AS total
      FROM tasks t
      JOIN projects p ON p.id = t.project_id
      WHERE p.workspace_id = $1
        AND t.due_date < CURRENT_DATE
        AND t.status <> 'Completed'
    `,
    [workspace.id],
  );

  return Number(result.rows[0].total);
}

export async function getOverdueTasksList() {
  const workspace = await requireWorkspace();

  const result = await query(
    `
      SELECT
        t.id,
        t.title,
        t.due_date,
        t.status,
        p.name AS project_name,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'user_id', ta.user_id,
                'name', u.name
              )
            )
            FROM task_assignees ta
            JOIN neon_auth."user" u
              ON u.id = ta.user_id
            WHERE ta.task_id = t.id
          ),
          '[]'::JSON
        ) AS assigned_members
      FROM tasks t
      JOIN projects p
        ON p.id = t.project_id
      WHERE p.workspace_id = $1
        AND t.due_date < CURRENT_DATE
        AND t.status <> 'Completed'
      ORDER BY t.due_date ASC
    `,
    [workspace.id],
  );

  return result.rows;
}

export async function searchWorkspace(queryText) {
  const workspace = await requireWorkspace();

  const searchTerm = queryText.trim();

  if (searchTerm.length < 2) {
    return {
      projects: [],
      tasks: [],
      members: [],
    };
  }

  const searchPattern = `%${searchTerm}%`;

  const result = await query(
    `
(
  SELECT
    'project' AS type,
    p.id::TEXT AS id,
    p.name AS title,
    NULL AS project_name,
    NULL AS project_id
  FROM projects p
  WHERE p.workspace_id = $1
    AND p.name ILIKE $2
  ORDER BY p.created_at DESC
  LIMIT 5
)

UNION ALL

(
  SELECT
    'task' AS type,
    t.id::TEXT AS id,
    t.title,
    p.name AS project_name,
    t.project_id::TEXT AS project_id
  FROM tasks t
  JOIN projects p ON p.id = t.project_id
  WHERE p.workspace_id = $1
    AND t.title ILIKE $2
  ORDER BY t.created_at DESC
  LIMIT 5
)

UNION ALL

(
  SELECT
    'member' AS type,
    u.id::TEXT AS id,
    u.name AS title,
    NULL AS project_name,
    NULL AS project_id
  FROM workspace_members wm
  JOIN neon_auth."user" u ON u.id = wm.user_id
  WHERE wm.workspace_id = $1
    AND u.name ILIKE $2
  ORDER BY u.name ASC
  LIMIT 5
)
    `,
    [workspace.id, searchPattern],
  );

  return {
    projects: result.rows.filter((item) => item.type === "project"),
    tasks: result.rows.filter((item) => item.type === "task"),
    members: result.rows.filter((item) => item.type === "member"),
  };
}
"use server";
import { redirect } from "next/navigation";

import { query } from "@/lib/db";
import { updateTag } from "next/cache";
import { requireWorkspaceRole } from "@/lib/auth/require-workspace-role";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { requireWorkspace } from "@/lib/auth/require-workspace";
import { createActivity } from "@/lib/activity/create-activity";
import { createNotification } from "@/lib/notifications/create-notification";

export async function createTask(previousState, formData) {
  const projectId = formData.get("projectId");
  const title = formData.get("title");
  const description = formData.get("description");
  const priority = formData.get("priority");

  const dueDate = formData.get("dueDate");

if (
  dueDate &&
  (typeof dueDate !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dueDate) ||
    Number.isNaN(Date.parse(`${dueDate}T00:00:00Z`)) ||
    new Date(`${dueDate}T00:00:00Z`).toISOString().slice(0, 10) !== dueDate)
) {
  return {
    success: false,
    message: "Please provide a valid due date.",
  };
}

if (dueDate && dueDate < new Date().toISOString().slice(0, 10)) {
  return {
    success: false,
    message: "Due date cannot be earlier than the task creation date.",
  };
}

  if (!title || typeof title !== "string" || !title.trim()) {
    return {
      success: false,
      message: "Task title is required.",
    };
  }

  if (!description || typeof description !== "string" || !description.trim()) {
    return {
      success: false,
      message: "Task description is required.",
    };
  }

  if (!["Low", "Medium", "High"].includes(priority)) {
    return {
      success: false,
      message: "Please select a valid priority.",
    };
  }

  if (typeof projectId !== "string" || !/^[1-9]\d*$/.test(projectId)) {
    return {
      success: false,
      message: "Invalid project.",
    };
  }

  const workspace = await requireWorkspaceRole(["owner", "admin"]);
  const user = await getCurrentUser();

  try {
    const projectResult = await query(
      `
        SELECT id
        FROM projects
        WHERE id = $1
          AND workspace_id = $2
      `,
      [projectId, workspace.id],
    );

    if (projectResult.rows.length === 0) {
      return {
        success: false,
        message: "Project not found.",
      };
    }

    const taskResult = await query(
  `
    INSERT INTO tasks (
      project_id,
      title,
      description,
      priority,
      created_by,
      due_date
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id
  `,
  [
    projectId,
    title.trim(),
    description.trim(),
    priority,
    user.id,
    dueDate || null,
  ],
);

    try {
      await createActivity({
        workspaceId: workspace.id,
        actorId: user.id,
        activityType: "task.created",
        entityType: "task",
        entityId: String(taskResult.rows[0].id),
        description: `Created task "${title.trim()}"`,
        metadata: {
          projectId,
          priority,
        },
      });
    } catch (error) {
      console.error("Task activity logging error:", error);
    }

    updateTag("tasks");
    updateTag(`project-${projectId}`);
    updateTag(`workspace-${workspace.id}-tasks`);
    updateTag(`workspace-${workspace.id}-stats`);

    return {
      success: true,
      message: "Task created successfully!",
    };
  } catch (error) {
    console.error("Create task error:", error);

    return {
      success: false,
      message: "Something went wrong while creating the task.",
    };
  }
}

export async function updateTaskStatus(previousState, formData) {
  const taskId = formData.get("taskId");
  const projectId = formData.get("projectId");
  const status = formData.get("status");

  if (!["Pending", "In Progress", "Completed"].includes(status)) {
    return { success: false, message: "Please select a valid status." };
  }

  if (
    typeof taskId !== "string" ||
    !/^[1-9]\d*$/.test(taskId) ||
    typeof projectId !== "string" ||
    !/^[1-9]\d*$/.test(projectId)
  ) {
    return { success: false, message: "Invalid task or project." };
  }

  const workspace = await requireWorkspace();
  const user = await getCurrentUser();

  if (!user) {
    return { success: false, message: "You must be signed in." };
  }

  const taskResult = await query(
    `
    SELECT t.status
    FROM tasks t
    JOIN projects p ON p.id = t.project_id
    WHERE t.id = $1
      AND t.project_id = $2
      AND p.workspace_id = $3
      AND (
        $4 IN ('owner', 'admin')
        OR (
          $4 = 'member'
          AND t.assigned_to = $5
        )
      )
    LIMIT 1
  `,
    [taskId, projectId, workspace.id, workspace.role, user.id],
  );

  if (taskResult.rows.length === 0) {
    return {
      success: false,
      message: "Task not found or you do not have permission to update it.",
    };
  }

  const previousStatus = taskResult.rows[0].status;

  if (previousStatus !== status) {
    try {
      await createActivity({
        workspaceId: workspace.id,
        actorId: user.id,
        activityType: "task.status_updated",
        entityType: "task",
        entityId: taskId,
        description: `Changed task status from ${previousStatus} to ${status}`,
        metadata: {
          projectId,
          previousStatus,
          newStatus: status,
        },
      });
    } catch (error) {
      console.error("Task status activity logging error:", error);
    }
  }

  if (!user) {
    return { success: false, message: "You must be signed in." };
  }

  try {
    const result = await query(
      `
        UPDATE tasks t
        SET status = $1
        FROM projects p
        WHERE t.id = $2
          AND t.project_id = $3
          AND p.id = t.project_id
          AND p.workspace_id = $4
          AND (
            $5 IN ('owner', 'admin')
            OR (
              $5 = 'member'
              AND t.assigned_to = $6
            )
          )
        RETURNING t.id
      `,
      [status, taskId, projectId, workspace.id, workspace.role, user.id],
    );

    if (result.rows.length === 0) {
      return {
        success: false,
        message: "Task not found or you do not have permission to update it.",
      };
    }

    updateTag("tasks");
    updateTag(`task-${taskId}`);
    updateTag(`project-${projectId}`);
    updateTag(`workspace-${workspace.id}-tasks`);
    updateTag(`workspace-${workspace.id}-stats`);

    return { success: true, message: "Task status updated successfully!" };
  } catch (error) {
    console.error("Update task status error:", error);

    return {
      success: false,
      message: "Something went wrong while updating the task status.",
    };
  }
}

export async function updateTask(previousState, formData) {
  const taskId = formData.get("taskId");
  const projectId = formData.get("projectId");
  const title = formData.get("title");
  const description = formData.get("description");
  const priority = formData.get("priority");
  const dueDate = formData.get("dueDate");

  // Validate due date format.
  if (
    dueDate &&
    (typeof dueDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(dueDate) ||
      Number.isNaN(Date.parse(`${dueDate}T00:00:00Z`)) ||
      new Date(`${dueDate}T00:00:00Z`).toISOString().slice(0, 10) !==
        dueDate)
  ) {
    return {
      success: false,
      message: "Please provide a valid due date.",
    };
  }

  // Validate title.
  if (!title || typeof title !== "string" || !title.trim()) {
    return {
      success: false,
      message: "Task title is required.",
    };
  }

  // Validate description.
  if (
    !description ||
    typeof description !== "string" ||
    !description.trim()
  ) {
    return {
      success: false,
      message: "Task description is required.",
    };
  }

  // Validate priority.
  if (!["Low", "Medium", "High"].includes(priority)) {
    return {
      success: false,
      message: "Please select a valid priority.",
    };
  }

  // Validate task and project IDs.
  if (
    typeof taskId !== "string" ||
    !/^[1-9]\d*$/.test(taskId) ||
    typeof projectId !== "string" ||
    !/^[1-9]\d*$/.test(projectId)
  ) {
    return {
      success: false,
      message: "Invalid task or project.",
    };
  }

  const workspace = await requireWorkspaceRole(["owner", "admin"]);
  const user = await getCurrentUser();

  if (!user) {
    return {
      success: false,
      message: "You must be signed in.",
    };
  }

  try {
    // Retrieve the task's original creation date.
    const existingTask = await query(
      `
        SELECT t.created_at
        FROM tasks t
        JOIN projects p ON p.id = t.project_id
        WHERE t.id = $1
          AND t.project_id = $2
          AND p.workspace_id = $3
        LIMIT 1
      `,
      [taskId, projectId, workspace.id],
    );

    if (existingTask.rows.length === 0) {
      return {
        success: false,
        message: "Task not found.",
      };
    }

    // Prevent a due date earlier than the creation date.
    const creationDate = new Date(
      existingTask.rows[0].created_at,
    )
      .toISOString()
      .slice(0, 10);

    if (dueDate && dueDate < creationDate) {
      return {
        success: false,
        message:
          "Due date cannot be earlier than the task creation date.",
      };
    }

    // Save the updated task.
    const result = await query(
      `
        UPDATE tasks t
        SET
          title = $1,
          description = $2,
          priority = $3,
          due_date = $4
        FROM projects p
        WHERE t.id = $5
          AND t.project_id = $6
          AND p.id = t.project_id
          AND p.workspace_id = $7
        RETURNING t.id
      `,
      [
        title.trim(),
        description.trim(),
        priority,
        dueDate || null,
        taskId,
        projectId,
        workspace.id,
      ],
    );

    if (result.rows.length === 0) {
      return {
        success: false,
        message: "Task not found.",
      };
    }

    // Record the update in workspace activity.
    try {
      await createActivity({
        workspaceId: workspace.id,
        actorId: user.id,
        activityType: "task.updated",
        entityType: "task",
        entityId: taskId,
        description: `Updated task "${title.trim()}"`,
        metadata: {
          projectId,
          priority,
          dueDate: dueDate || null,
        },
      });
    } catch (error) {
      console.error("Task activity logging error:", error);
    }

    // Invalidate cached task and project data.
    updateTag("tasks");
    updateTag(`task-${taskId}`);
    updateTag(`project-${projectId}`);
    updateTag(`workspace-${workspace.id}-tasks`);
    updateTag(`workspace-${workspace.id}-stats`);

    return {
      success: true,
      message: "Task updated successfully!",
    };
  } catch (error) {
    console.error("Update task error:", error);

    return {
      success: false,
      message: "Something went wrong while updating the task.",
    };
  }
}

export async function deleteTask(previousState, formData) {
  const taskId = formData.get("taskId");
  const projectId = formData.get("projectId");

  if (
    typeof taskId !== "string" ||
    !/^[1-9]\d*$/.test(taskId) ||
    typeof projectId !== "string" ||
    !/^[1-9]\d*$/.test(projectId)
  ) {
    return {
      success: false,
      message: "Invalid task or project.",
    };
  }

  const workspace = await requireWorkspaceRole(["owner", "admin"]);
  const user = await getCurrentUser();

  try {
    const result = await query(
      `
        DELETE FROM tasks t
        USING projects p
        WHERE t.id = $1
          AND t.project_id = $2
          AND p.id = t.project_id
          AND p.workspace_id = $3
        RETURNING t.id, t.title
      `,
      [taskId, projectId, workspace.id],
    );

    if (result.rows.length === 0) {
      return {
        success: false,
        message: "Task not found.",
      };
    }

    try {
      await createActivity({
        workspaceId: workspace.id,
        actorId: user.id,
        activityType: "task.deleted",
        entityType: "task",
        entityId: String(result.rows[0].id),
        description: `Deleted task "${result.rows[0].title}"`,
        metadata: {
          projectId,
        },
      });
    } catch (error) {
      console.error("Task activity logging error:", error);
    }

    updateTag("tasks");
    updateTag(`task-${taskId}`);
    updateTag(`project-${projectId}`);
    updateTag(`workspace-${workspace.id}-tasks`);
    updateTag(`workspace-${workspace.id}-stats`);

    redirect(`/projects/${projectId}?toast=task-deleted`);
  } catch (error) {
    // Next.js redirects throw internally, so let redirect signals pass through.
    if (error?.digest?.startsWith("NEXT_REDIRECT")) {
      throw error;
    }

    console.error("Delete task error:", error);

    return {
      success: false,
      message: "Something went wrong while deleting the task.",
    };
  }
}

export async function assignTask(previousState, formData) {
  const taskId = formData.get("taskId");
  const projectId = formData.get("projectId");
  const assigneeId = formData.get("assigneeId");

  if (
    typeof taskId !== "string" ||
    !/^[1-9]\d*$/.test(taskId) ||
    typeof projectId !== "string" ||
    !/^[1-9]\d*$/.test(projectId)
  ) {
    return {
      success: false,
      message: "Invalid task or project.",
    };
  }

  if (
    typeof assigneeId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      assigneeId,
    )
  ) {
    return {
      success: false,
      message: "Invalid assignee.",
    };
  }

  const workspace = await requireWorkspaceRole(["owner", "admin"]);
  const user = await getCurrentUser();

  if (!user) {
    return {
      success: false,
      message: "You must be signed in.",
    };
  }

  try {
    const result = await query(
      `
        
    WITH previous_assignment AS (
      SELECT
        t.id,
        t.assigned_to
      FROM tasks t
      JOIN projects p ON p.id = t.project_id
      WHERE t.id = $2
        AND t.project_id = $3
        AND p.workspace_id = $4
      FOR UPDATE OF t
    )
    UPDATE tasks t
    SET assigned_to = $1
    FROM projects p, previous_assignment old
    WHERE t.id = old.id
      AND p.id = t.project_id
      AND p.workspace_id = $4
    AND old.assigned_to IS DISTINCT FROM $1
    AND EXISTS (
      SELECT 1
      FROM workspace_members wm
      WHERE wm.workspace_id = p.workspace_id
        AND wm.user_id = $1
        AND wm.role IN ('admin', 'member')
  )
RETURNING
  t.id,
  t.title,
  old.assigned_to AS previous_assignee_id

      `,
      [assigneeId, taskId, projectId, workspace.id],
    );

    if (result.rows.length === 0) {
      const existingTask = await query(
        `
          SELECT t.id, t.assigned_to
          FROM tasks t
          JOIN projects p ON p.id = t.project_id
          WHERE t.id = $1
            AND t.project_id = $2
            AND p.workspace_id = $3
        `,
        [taskId, projectId, workspace.id],
      );

      if (existingTask.rows.length === 0) {
        return {
          success: false,
          message: "Task not found.",
        };
      }

      if (existingTask.rows[0].assigned_to === assigneeId) {
        return {
          success: true,
          message: "This task is already assigned to that member.",
        };
      }

      return {
        success: false,
        message: "Eligible workspace member not found.",
      };
    }

    const previousAssigneeId = result.rows[0].previous_assignee_id;

if (assigneeId !== user.id) {
  try {
    await createNotification({
      userId: assigneeId,
      workspaceId: workspace.id,
      actorId: user.id,
      notificationType: "task.assigned",
      title: "Task assigned to you",
      message: `You have been assigned the task "${result.rows[0].title}".`,
      entityType: "task",
      entityId: String(result.rows[0].id),
      link: `/projects/${projectId}/tasks/${taskId}`,
    });
  } catch (error) {
    console.error("New assignee notification error:", error);
  }
}

if (previousAssigneeId && previousAssigneeId !== user.id) {
  try {
    await createNotification({
      userId: previousAssigneeId,
      workspaceId: workspace.id,
      actorId: user.id,
      notificationType: "task.reassigned",
      title: "Task reassigned",
      message: `The task "${result.rows[0].title}" has been reassigned to another workspace member.`,
      entityType: "task",
      entityId: String(result.rows[0].id),
      link: `/projects/${projectId}/tasks/${taskId}`,
    });
  } catch (error) {
    console.error("Previous assignee notification error:", error);
  }
}

    updateTag("tasks");
    updateTag(`task-${taskId}`);
    updateTag(`project-${projectId}`);
    updateTag(`workspace-${workspace.id}-tasks`);

    return {
      success: true,
      message: "Task assigned successfully!",
    };
  } catch (error) {
    console.error("Assign task error:", error);

    return {
      success: false,
      message: "Something went wrong while assigning the task.",
    };
  }
}

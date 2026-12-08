"use server";
import { redirect } from "next/navigation";

import { query } from "@/lib/db";
import { updateTag } from "next/cache";
import { requireWorkspace } from "@/lib/auth/require-workspace";


export async function createTask(previousState, formData) {
  const projectId = formData.get("projectId");
  const title = formData.get("title");
  const description = formData.get("description");
  const priority = formData.get("priority");

  if (!title || typeof title !== "string" || !title.trim()) {
    return {
      success: false,
      message: "Task title is required.",
    };
  }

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

  if (!["Low", "Medium", "High"].includes(priority)) {
    return {
      success: false,
      message: "Please select a valid priority.",
    };
  }

  if (
    typeof projectId !== "string" ||
    !/^[1-9]\d*$/.test(projectId)
  ) {
    return {
      success: false,
      message: "Invalid project.",
    };
  }

  const workspace = await requireWorkspace();

  try {
    const projectResult = await query(
      `
        SELECT id
        FROM projects
        WHERE id = $1
          AND workspace_id = $2
      `,
      [projectId, workspace.id]
    );

    if (projectResult.rows.length === 0) {
      return {
        success: false,
        message: "Project not found.",
      };
    }

    await query(
      `
        INSERT INTO tasks (
          project_id,
          title,
          description,
          priority
        )
        VALUES ($1, $2, $3, $4)
      `,
      [
        projectId,
        title.trim(),
        description.trim(),
        priority,
      ]
    );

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
    return {
      success: false,
      message: "Please select a valid status.",
    };
  }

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

  const workspace = await requireWorkspace();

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
        RETURNING t.id
      `,
      [status, taskId, projectId, workspace.id]
    );

    if (result.rows.length === 0) {
      return {
        success: false,
        message: "Task not found.",
      };
    }

    updateTag("tasks");
    updateTag(`task-${taskId}`);
    updateTag(`project-${projectId}`);
    updateTag(`workspace-${workspace.id}-tasks`);
    updateTag(`workspace-${workspace.id}-stats`);

    return {
      success: true,
      message: "Task status updated successfully!",
    };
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

  if (!title || typeof title !== "string" || !title.trim()) {
    return {
      success: false,
      message: "Task title is required.",
    };
  }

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

  if (!["Low", "Medium", "High"].includes(priority)) {
    return {
      success: false,
      message: "Please select a valid priority.",
    };
  }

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

  const workspace = await requireWorkspace();

  try {
    const result = await query(
      `
        UPDATE tasks t
        SET
          title = $1,
          description = $2,
          priority = $3
        FROM projects p
        WHERE t.id = $4
          AND t.project_id = $5
          AND p.id = t.project_id
          AND p.workspace_id = $6
        RETURNING t.id
      `,
      [
        title.trim(),
        description.trim(),
        priority,
        taskId,
        projectId,
        workspace.id,
      ]
    );

    if (result.rows.length === 0) {
      return {
        success: false,
        message: "Task not found.",
      };
    }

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

  const workspace = await requireWorkspace();

  try {
    const result = await query(
      `
        DELETE FROM tasks t
        USING projects p
        WHERE t.id = $1
          AND t.project_id = $2
          AND p.id = t.project_id
          AND p.workspace_id = $3
        RETURNING t.id
      `,
      [taskId, projectId, workspace.id]
    );

    if (result.rows.length === 0) {
      return {
        success: false,
        message: "Task not found.",
      };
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



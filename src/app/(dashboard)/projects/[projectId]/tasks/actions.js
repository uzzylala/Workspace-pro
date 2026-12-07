"use server";
import { redirect } from "next/navigation";

import { query } from "@/lib/db";
import { updateTag } from "next/cache";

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

  try {
    const projectResult = await query(
      "SELECT id FROM projects WHERE id = $1",
      [projectId]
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

  const validStatuses = ["Pending", "In Progress", "Completed"];

  if (!validStatuses.includes(status)) {
    return {
      success: false,
      message: "Invalid task status.",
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

  try {
    const result = await query(
      `
        UPDATE tasks
        SET status = $1
        WHERE id = $2 AND project_id = $3
        RETURNING id
      `,
      [status, taskId, projectId]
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

    return {
      success: true,
      message: "Task status updated successfully!",
    };
  } catch (error) {
    console.error("Update task status error:", error);

    return {
      success: false,
      message: "Something went wrong while updating the task.",
    };
  }
}


export async function updateTask(previousState, formData) {
  const taskId = formData.get("taskId");
  const projectId = formData.get("projectId");
  const title = formData.get("title")?.trim();
  const description = formData.get("description")?.trim();
  const priority = formData.get("priority");

  const validPriorities = ["Low", "Medium", "High"];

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

  if (!title || !description) {
    return {
      success: false,
      message: "Title and description are required.",
    };
  }

  if (!validPriorities.includes(priority)) {
    return {
      success: false,
      message: "Invalid priority.",
    };
  }

  try {
    const result = await query(
      `
        UPDATE tasks
        SET title = $1,
            description = $2,
            priority = $3
        WHERE id = $4 AND project_id = $5
        RETURNING id
      `,
      [title, description, priority, taskId, projectId]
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

  try {
    const result = await query(
      `
        DELETE FROM tasks
        WHERE id = $1 AND project_id = $2
        RETURNING id
      `,
      [taskId, projectId]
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

  } catch (error) {
    console.error("Delete task error:", error);

    return {
      success: false,
      message: "Something went wrong while deleting the task.",
    };
  }

  redirect(`/projects/${projectId}?toast=task-deleted`);
}



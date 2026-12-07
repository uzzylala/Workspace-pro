"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { query } from "@/lib/db";

export async function createProject(previousState, formData) {
  const name = formData.get("name");
  const description = formData.get("description");

  // Validate project name
  if (
    typeof name !== "string" ||
    !name.trim()
  ) {
    return {
      success: false,
      message: "Project name is required.",
    };
  }

  // Validate description type
  if (
    description !== null &&
    typeof description !== "string"
  ) {
    return {
      success: false,
      message: "Invalid project description.",
    };
  }

  let projectId;

  try {
    const result = await query(
      `
        INSERT INTO projects (name, description)
        VALUES ($1, $2)
        RETURNING id
      `,
      [
        name.trim(),
        description?.trim() || null,
      ]
    );

    projectId = result.rows[0].id;

    updateTag("recent-projects");
    updateTag("projects");
    updateTag("dashboard-stats");

  } catch (error) {
    console.error("Create project error:", error);

    return {
      success: false,
      message: "Something went wrong while creating the project.",
    };
  }

  redirect(`/projects/${projectId}?toast=project-created`);
}


export async function updateProject(previousState, formData) {
  const projectId = formData.get("projectId");
  const name = formData.get("name");
  const description = formData.get("description");

  if (
    typeof projectId !== "string" ||
    !/^[1-9]\d*$/.test(projectId)
  ) {
    return {
      success: false,
      message: "Invalid project.",
    };
  }

  if (
    typeof name !== "string" ||
    !name.trim()
  ) {
    return {
      success: false,
      message: "Project name is required.",
    };
  }

  if (
    description !== null &&
    typeof description !== "string"
  ) {
    return {
      success: false,
      message: "Invalid project description.",
    };
  }

  try {
    const result = await query(
      `
        UPDATE projects
        SET name = $1,
            description = $2
        WHERE id = $3
        RETURNING id
      `,
      [
        name.trim(),
        description?.trim() || null,
        projectId,
      ]
    );

    if (result.rows.length === 0) {
      return {
        success: false,
        message: "Project not found.",
      };
    }

    updateTag("recent-projects");
    updateTag("projects");
    updateTag("dashboard-stats");
    updateTag(`project-${projectId}`);

  } catch (error) {
    console.error("Update project error:", error);

    return {
      success: false,
      message: "Something went wrong while updating the project.",
    };
  }

  redirect(`/projects/${projectId}?toast=project-updated`);
}


export async function deleteProject(previousState, formData) {
  const projectId = formData.get("projectId");

  if (typeof projectId !== "string" || !/^[1-9]\d*$/.test(projectId)) {
    return {
      success: false,
      message: "Invalid project.",
    };
  }

  try {
    const result = await query(
      `DELETE FROM projects
       WHERE id = $1
       RETURNING id`,
      [projectId]
    );

    if (result.rows.length === 0) {
      return {
        success: false,
        message: "Project not found.",
      };
    }

    updateTag("recent-projects");
    updateTag("projects");
    updateTag("dashboard-stats");
    updateTag(`project-${projectId}`);
  } catch (error) {
    console.error("Delete project error:", error);

    return {
      success: false,
      message: "Something went wrong while deleting the project.",
    };
  }

  redirect("/projects?toast=project-deleted");
}

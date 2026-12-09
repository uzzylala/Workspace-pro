"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { query } from "@/lib/db";
import { createActivity } from "@/lib/activity/create-activity";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { requireWorkspaceRole } from "@/lib/auth/require-workspace-role";


export async function createProject(previousState, formData) {
  const name = formData.get("name");
  const description = formData.get("description");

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

  let projectId;

  const workspace = await requireWorkspaceRole(["owner", "admin"]);
  const user = await getCurrentUser();
  try {

    const result = await query(
      `
        INSERT INTO projects (
          name,
          description,
          workspace_id
        )
        VALUES ($1, $2, $3)
        RETURNING id
      `,
      [
        name.trim(),
        description?.trim() || null,
        workspace.id,
      ]
    );

    projectId = result.rows[0].id;

    try {
  await createActivity({
    workspaceId: workspace.id,
    actorId: user.id,
    activityType: "project.created",
    entityType: "project",
    entityId: String(projectId),
    description: `Created project "${name.trim()}"`,
    metadata: {},
  });
} catch (error) {
  console.error("Project activity logging error:", error);
}

    updateTag("recent-projects");
    updateTag("projects");
    updateTag("dashboard-stats");
    updateTag(`workspace-${workspace.id}-projects`);
    updateTag(`workspace-${workspace.id}-stats`);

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

  const workspace = await requireWorkspaceRole(["owner", "admin"]);
  const user = await getCurrentUser();
  try {

    const result = await query(
      `
        UPDATE projects
        SET
          name = $1,
          description = $2
        WHERE id = $3
          AND workspace_id = $4
        RETURNING id
      `,
      [
        name.trim(),
        description?.trim() || null,
        projectId,
        workspace.id,
      ]
    );

    if (result.rows.length === 0) {
      return {
        success: false,
        message: "Project not found.",
      };
    }

    try {
  await createActivity({
    workspaceId: workspace.id,
    actorId: user.id,
    activityType: "project.updated",
    entityType: "project",
    entityId: projectId,
    description: `Updated project "${name.trim()}"`,
    metadata: {},
  });
} catch (error) {
  console.error("Project activity logging error:", error);
}

    updateTag("recent-projects");
    updateTag("projects");
    updateTag("dashboard-stats");
    updateTag(`project-${projectId}`);
    updateTag(`workspace-${workspace.id}-projects`);
    updateTag(`workspace-${workspace.id}-stats`);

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

  if (
    typeof projectId !== "string" ||
    !/^[1-9]\d*$/.test(projectId)
  ) {
    return {
      success: false,
      message: "Invalid project.",
    };
  }

  const workspace = await requireWorkspaceRole(["owner", "admin"]);
  const user = await getCurrentUser();
  try {

    const result = await query(
      `
        DELETE FROM projects
        WHERE id = $1
          AND workspace_id = $2
        RETURNING id, name
      `,
      [projectId, workspace.id]
    );

    if (result.rows.length === 0) {
      return {
        success: false,
        message: "Project not found.",
      };
    }

    try {
  await createActivity({
    workspaceId: workspace.id,
    actorId: user.id,
    activityType: "project.deleted",
    entityType: "project",
    entityId: String(result.rows[0].id),
    description: `Deleted project "${result.rows[0].name}"`,
    metadata: {},
  });
} catch (error) {
  console.error("Project activity logging error:", error);
}

    updateTag("recent-projects");
    updateTag("projects");
    updateTag("dashboard-stats");
    updateTag(`project-${projectId}`);
    updateTag(`workspace-${workspace.id}-projects`);
    updateTag(`workspace-${workspace.id}-stats`);

  } catch (error) {
    console.error("Delete project error:", error);

    return {
      success: false,
      message: "Something went wrong while deleting the project.",
    };
  }

  redirect("/projects?toast=project-deleted");
}


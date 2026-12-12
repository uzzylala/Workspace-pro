"use server";

import { updateTag } from "next/cache";

import { query } from "@/lib/db";
import { createActivity } from "@/lib/activity/create-activity";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { requireWorkspaceRole } from "@/lib/auth/require-workspace-role";
import { uploadWorkspaceLogo as uploadLogo } from "@/lib/storage/upload-workspace-logo";
import { deleteWorkspaceLogo } from "@/lib/storage/delete-workspace-logo";
import { getDownloadUrl } from "@/lib/storage/get-download-url";

export async function updateWorkspaceName(previousState, formData) {
  const name = formData.get("name");

  if (typeof name !== "string" || !name.trim()) {
    return {
      success: false,
      message: "Workspace name is required.",
    };
  }

  if (name.trim().length > 50) {
    return {
      success: false,
      message: "Workspace name cannot exceed 50 characters.",
    };
  }

  const workspace = await requireWorkspaceRole(["owner"]);
  const user = await getCurrentUser();

  try {
    const result = await query(
      `
        UPDATE workspaces
        SET name = $1
        WHERE id = $2
        RETURNING id, name
      `,
      [name.trim(), workspace.id]
    );

    if (result.rows.length === 0) {
      return {
        success: false,
        message: "Workspace not found.",
      };
    }

    try {
      await createActivity({
        workspaceId: workspace.id,
        actorId: user.id,
        activityType: "workspace.updated",
        entityType: "workspace",
        entityId: String(workspace.id),
        description: `Updated workspace name to "${name.trim()}"`,
        metadata: {},
      });
    } catch (error) {
      console.error("Workspace activity logging error:", error);
    }

    updateTag(`workspace-${workspace.id}`);
    updateTag("workspaces");

    return {
      success: true,
      message: "Workspace name updated successfully.",
      name: result.rows[0].name,
    };
  } catch (error) {
    console.error("Update workspace name error:", error);

    return {
      success: false,
      message: "Something went wrong while updating the workspace name.",
    };
  }
}


export async function uploadWorkspaceLogo(previousState, formData) {
  const file = formData.get("logo");

  const workspace = await requireWorkspaceRole(["owner"]);
  const user = await getCurrentUser();

  let uploadedLogo;

  try {
    uploadedLogo = await uploadLogo(file);

    const result = await query(
      `
        UPDATE workspaces
        SET logo_storage_key = $1
        WHERE id = $2
        RETURNING logo_storage_key
      `,
      [uploadedLogo.storageKey, workspace.id]
    );

    if (result.rows.length === 0) {
      throw new Error("Workspace not found.");
    }

    try {
      await createActivity({
        workspaceId: workspace.id,
        actorId: user.id,
        activityType: "workspace.logo_updated",
        entityType: "workspace",
        entityId: String(workspace.id),
        description: "Updated workspace logo",
        metadata: {},
      });
    } catch (error) {
      console.error("Workspace logo activity logging error:", error);
    }

    // Delete the previous logo after the new one is saved.
    if (
      workspace.logo_storage_key &&
      workspace.logo_storage_key !== uploadedLogo.storageKey
    ) {
      try {
        await deleteWorkspaceLogo(workspace.logo_storage_key);
      } catch (error) {
        console.error("Old workspace logo deletion error:", error);
      }
    }

    updateTag(`workspace-${workspace.id}`);
    updateTag("workspaces");

    const logoUrl = await getDownloadUrl(uploadedLogo.storageKey);

    return {
      success: true,
      message: "Workspace logo updated successfully.",
      logoUrl,
    };
  } catch (error) {
    console.error("Upload workspace logo error:", error);

    // Clean up the newly uploaded file if saving failed.
    if (uploadedLogo?.storageKey) {
      try {
        await deleteWorkspaceLogo(uploadedLogo.storageKey);
      } catch (cleanupError) {
        console.error("Workspace logo cleanup error:", cleanupError);
      }
    }

    return {
      success: false,
      message: error.message || "Something went wrong while uploading the logo.",
    };
  }
}

export async function removeWorkspaceLogo(previousState, formData) {
  const workspace = await requireWorkspaceRole(["owner"]);
  const user = await getCurrentUser();

  try {
    const result = await query(
      `
        UPDATE workspaces
        SET logo_storage_key = NULL
        WHERE id = $1
        RETURNING logo_storage_key
      `,
      [workspace.id]
    );

    if (result.rows.length === 0) {
      return {
        success: false,
        message: "Workspace not found.",
      };
    }

    if (workspace.logo_storage_key) {
      try {
        await deleteWorkspaceLogo(workspace.logo_storage_key);
      } catch (error) {
        console.error("Workspace logo deletion error:", error);
      }
    }

    try {
      await createActivity({
        workspaceId: workspace.id,
        actorId: user.id,
        activityType: "workspace.logo_removed",
        entityType: "workspace",
        entityId: String(workspace.id),
        description: "Removed workspace logo",
        metadata: {},
      });
    } catch (error) {
      console.error("Workspace logo activity logging error:", error);
    }

    updateTag(`workspace-${workspace.id}`);
    updateTag("workspaces");

    return {
      success: true,
      message: "Workspace logo removed successfully.",
      logoUrl: null,
    };
  } catch (error) {
    console.error("Remove workspace logo error:", error);

    return {
      success: false,
      message: "Something went wrong while removing the workspace logo.",
    };
  }
}

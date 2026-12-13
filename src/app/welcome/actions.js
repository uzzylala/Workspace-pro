"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";

import { withTransaction } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/get-current-user";

export async function createWorkspace(previousState, formData) {
  const name = formData.get("name");

  // Validate workspace name.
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

  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/sign-in");
  }

  let workspace;

  try {
    workspace = await withTransaction(async (client) => {
      // Prevent simultaneous requests from exceeding the workspace limit.
      await client.query(
        "SELECT pg_advisory_xact_lock(hashtext($1))",
        [user.id]
      );

      // Check how many workspaces the user belongs to.
      const countResult = await client.query(
        `
          SELECT COUNT(*)::int AS count
          FROM workspace_members
          WHERE user_id = $1
        `,
        [user.id]
      );

      if (countResult.rows[0].count >= 3) {
        throw new Error("WORKSPACE_LIMIT_REACHED");
      }

      // Create the workspace.
      const workspaceResult = await client.query(
        `
          INSERT INTO workspaces (name, created_by)
          VALUES ($1, $2)
          RETURNING id, name
        `,
        [name.trim(), user.id]
      );

      const newWorkspace = workspaceResult.rows[0];

      // Add the creator as the workspace owner.
      await client.query(
        `
          INSERT INTO workspace_members (
            workspace_id,
            user_id,
            role
          )
          VALUES ($1, $2, 'owner')
        `,
        [newWorkspace.id, user.id]
      );

      return newWorkspace;
    });
  } catch (error) {
    if (error.message === "WORKSPACE_LIMIT_REACHED") {
      return {
        success: false,
        message: "You can belong to a maximum of 3 workspaces.",
      };
    }

    console.error("Create workspace error:", error);

    return {
      success: false,
      message: "Something went wrong while creating your workspace.",
    };
  }

  // Remember the newly created workspace.
  const cookieStore = await cookies();

  cookieStore.set("active-workspace-id", String(workspace.id), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  updateTag("workspaces");
  updateTag(`workspace-${workspace.id}`);

  redirect("/dashboard");
}

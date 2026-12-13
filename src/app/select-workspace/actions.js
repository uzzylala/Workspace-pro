"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/get-current-user";

export async function selectWorkspace(formData) {
  const workspaceId = formData.get("workspaceId");

  if (
    typeof workspaceId !== "string" ||
    !/^[1-9]\d*$/.test(workspaceId)
  ) {
    throw new Error("Invalid workspace selection.");
  }

  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/sign-in");
  }

  // Verify that the user belongs to this workspace.
  const result = await query(
    `
      SELECT workspace_id
      FROM workspace_members
      WHERE workspace_id = $1
        AND user_id = $2
    `,
    [workspaceId, user.id]
  );

  if (result.rows.length === 0) {
    throw new Error("You do not have access to this workspace.");
  }

  // Save the selected workspace.
  const cookieStore = await cookies();

  cookieStore.set("active-workspace-id", workspaceId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  revalidatePath("/", "layout");

  redirect("/dashboard");
}

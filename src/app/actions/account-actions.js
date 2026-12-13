"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";

import { auth } from "@/lib/auth/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/get-current-user";

export async function deleteAccount(previousState, formData) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");

  const owned = await query(
    "SELECT name FROM workspaces w JOIN workspace_members m ON m.workspace_id = w.id WHERE m.user_id = $1 AND m.role = 'owner'",
    [user.id]
  );

  if (owned.rows.length > 0) {
    const names = owned.rows.map((row) => row.name).join(", ");
    return { message: `Delete the workspaces you own first: ${names}` };
  }

  const { error } = await auth.deleteUser({ password: formData.get("password") });
  if (error) {
    return { message: error.message || "Unable to delete your account." };
  }

  await query("DELETE FROM task_assignees WHERE user_id = $1", [user.id]);
  await query("DELETE FROM workspace_members WHERE user_id = $1", [user.id]);

  (await cookies()).delete("active-workspace-id");
  updateTag("workspaces");
  updateTag("workspace-members");
  updateTag("tasks");
  redirect("/auth/sign-up");
}

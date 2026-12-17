"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";

import { auth } from "@/lib/auth/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { deleteMemberAvatar } from "@/lib/storage/delete-member-avatar";

export async function deleteAccount(previousState, formData) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/sign-in");
  }

  const password = formData.get("password");

  if (typeof password !== "string" || !password) {
    return { message: "Enter your current password to continue." };
  }

  const owned = await query(
    `
      SELECT w.name
      FROM workspaces w
      JOIN workspace_members m ON m.workspace_id = w.id
      WHERE m.user_id = $1 AND m.role = 'owner'
    `,
    [user.id]
  );

  if (owned.rows.length > 0) {
    const names = owned.rows.map((row) => row.name).join(", ");
    return {
      message: `Delete the workspaces you own first: ${names}`,
    };
  }

  const profileResult = await query(
    "SELECT avatar_storage_key FROM member_profiles WHERE user_id = $1 LIMIT 1",
    [user.id]
  );
  const avatarStorageKey = profileResult.rows[0]?.avatar_storage_key || null;

  // Verify the password before using the Neon management API. This creates
  // a fresh authenticated session for the same account, then the management
  // API permanently removes only this user's Neon Auth record.
  let verificationError;

  try {
    const verification = await auth.signIn.email({
      email: user.email,
      password,
    });
    verificationError = verification.error;
  } catch (error) {
    verificationError = error;
  }

  if (verificationError) {
    const errorMessage = verificationError.message || "Unable to verify your password.";
    const normalizedMessage = errorMessage.toLowerCase();

    if (
      normalizedMessage.includes("not found") ||
      normalizedMessage.includes("incorrect password") ||
      normalizedMessage.includes("invalid password") ||
      normalizedMessage.includes("wrong password") ||
      normalizedMessage.includes("invalid credentials")
    ) {
      return { message: "Incorrect password" };
    }

    return { message: errorMessage };
  }

  const { NEON_API_KEY, NEON_PROJECT_ID, NEON_BRANCH_ID } = process.env;

  if (!NEON_API_KEY || !NEON_PROJECT_ID || !NEON_BRANCH_ID) {
    return {
      message: "Account deletion is not configured. Please contact support.",
    };
  }

  let deletionResponse;

  try {
    deletionResponse = await fetch(
      `https://console.neon.tech/api/v2/projects/${encodeURIComponent(NEON_PROJECT_ID)}/branches/${encodeURIComponent(NEON_BRANCH_ID)}/auth/users/${encodeURIComponent(user.id)}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${NEON_API_KEY}`,
          Accept: "application/json",
        },
        cache: "no-store",
      }
    );
  } catch (error) {
    console.error("Neon Auth account deletion request failed:", error);
    return { message: "Unable to reach the account service. Please try again." };
  }

  if (!deletionResponse.ok) {
    const responseBody = await deletionResponse.text().catch(() => "");
    console.error(
      "Neon Auth account deletion failed:",
      deletionResponse.status,
      responseBody
    );
    return {
      message: "We couldn't delete your account. Please try again or contact support.",
    };
  }

  try {
    await query("DELETE FROM task_assignees WHERE user_id = $1", [user.id]);
    await query("DELETE FROM workspace_members WHERE user_id = $1", [user.id]);
    await query("DELETE FROM member_profiles WHERE user_id = $1", [user.id]);
  } catch (cleanupError) {
    console.error("Account data cleanup error after account deletion:", cleanupError);
  }

  if (avatarStorageKey) {
    try {
      await deleteMemberAvatar(avatarStorageKey, user.id);
    } catch (cleanupError) {
      console.error("Account avatar cleanup error:", cleanupError);
    }
  }

  // Clear the now-deleted user's auth session so protected routes cannot keep
  // rendering from a stale session cookie.
  try {
    await auth.signOut();
  } catch (signOutError) {
    console.error("Account sign-out cleanup error:", signOutError);
  }

  (await cookies()).delete("active-workspace-id");

  updateTag("workspaces");
  updateTag("workspace-members");
  updateTag("tasks");

  redirect("/auth/sign-up?accountDeleted=1");
}
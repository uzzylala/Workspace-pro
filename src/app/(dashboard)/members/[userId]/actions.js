"use server";

import { updateTag } from "next/cache";

import { auth } from "@/lib/auth/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { requireWorkspace } from "@/lib/auth/require-workspace";
import { uploadMemberAvatar } from "@/lib/storage/upload-member-avatar";
import { deleteMemberAvatar } from "@/lib/storage/delete-member-avatar";

export async function updateMemberProfile(previousState, formData) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return { success: false, message: "You must be signed in." };
    }

    const userId = formData.get("userId");

    if (user.id !== userId) {
      return { success: false, message: "You can only edit your own profile." };
    }

    const workspace = await requireWorkspace();

    const membership = await query(
      `SELECT user_id FROM workspace_members
       WHERE workspace_id = $1 AND user_id = $2 LIMIT 1`,
      [workspace.id, user.id]
    );

    if (membership.rows.length === 0) {
      return { success: false, message: "You are not a member of this workspace." };
    }

    const name = String(formData.get("name") || "").trim();
    const bio = String(formData.get("bio") || "").trim();

    if (!name || name.length > 80) {
      return {
        success: false,
        message: "Name is required and cannot exceed 80 characters.",
      };
    }

    if (bio.length > 500) {
      return {
        success: false,
        message: "Your description cannot exceed 500 characters.",
      };
    }

    const avatar = formData.get("avatar");
    let avatarStorageKey = null;

    const existingProfile = await query(
      `SELECT avatar_storage_key
       FROM member_profiles
       WHERE user_id = $1
       LIMIT 1`,
      [user.id]
    );

    const oldAvatarStorageKey =
      existingProfile.rows[0]?.avatar_storage_key || null;

    if (avatar && avatar.size > 0) {
      const uploadedAvatar = await uploadMemberAvatar(avatar, user.id);
      avatarStorageKey = uploadedAvatar.storageKey;
    }

    const { error: authError } = await auth.updateUser({ name });

    if (authError) {
      throw new Error(authError.message || "Unable to update your name.");
    }

    await query(
      `
        INSERT INTO member_profiles (
          user_id, bio, avatar_storage_key, updated_at
        )
        VALUES ($1, $2, $3, NOW())
        ON CONFLICT (user_id)
        DO UPDATE SET
          bio = EXCLUDED.bio,
          avatar_storage_key = COALESCE(
            EXCLUDED.avatar_storage_key,
            member_profiles.avatar_storage_key
          ),
          updated_at = NOW()
      `,
      [user.id, bio, avatarStorageKey]
    );

    if (avatarStorageKey && oldAvatarStorageKey) {
      try {
        await deleteMemberAvatar(oldAvatarStorageKey, user.id);
      } catch (error) {
        console.error("Failed to delete previous member avatar:", error);
      }
    }

    updateTag("workspace-members");

    return {
      success: true,
      message: "Profile updated successfully.",
    };
  } catch (error) {
    console.error("Update member profile error:", error);

    return {
      success: false,
      message: error.message || "Unable to update your profile.",
    };
  }
}


export async function removeMemberProfilePicture(previousState, formData) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return { success: false, message: "You must be signed in." };
    }

    const userId = formData.get("userId");

    if (user.id !== userId) {
      return {
        success: false,
        message: "You can only remove your own profile picture.",
      };
    }

    const workspace = await requireWorkspace();

    const membership = await query(
      `SELECT user_id
       FROM workspace_members
       WHERE workspace_id = $1 AND user_id = $2
       LIMIT 1`,
      [workspace.id, user.id]
    );

    if (membership.rows.length === 0) {
      return {
        success: false,
        message: "You are not a member of this workspace.",
      };
    }

    const existingProfile = await query(
      `SELECT avatar_storage_key
       FROM member_profiles
       WHERE user_id = $1
       LIMIT 1`,
      [user.id]
    );

    const oldAvatarStorageKey =
      existingProfile.rows[0]?.avatar_storage_key || null;

    if (!oldAvatarStorageKey) {
      return {
        success: false,
        message: "You don't have an uploaded profile picture to remove.",
      };
    }

    await query(
      `UPDATE member_profiles
       SET avatar_storage_key = NULL,
           updated_at = NOW()
       WHERE user_id = $1`,
      [user.id]
    );

    try {
      await deleteMemberAvatar(oldAvatarStorageKey, user.id);
    } catch (error) {
      console.error("Failed to delete member avatar:", error);
    }

    updateTag("workspace-members");

    return {
      success: true,
      message: "Profile picture removed successfully.",
    };
  } catch (error) {
    console.error("Remove member profile picture error:", error);

    return {
      success: false,
      message: error.message || "Unable to remove your profile picture.",
    };
  }
}

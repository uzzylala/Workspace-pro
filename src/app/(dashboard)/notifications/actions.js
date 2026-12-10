"use server";

import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { requireWorkspace } from "@/lib/auth/require-workspace";
import { getNotifications } from "@/lib/notifications/get-notifications";

export async function markNotificationAsRead(notificationId) {
  if (
    typeof notificationId !== "string" ||
    !/^\d+$/.test(notificationId)
  ) {
    return {
      success: false,
      message: "Invalid notification.",
    };
  }

  try {
    const currentUser = await getCurrentUser();
    const workspace = await requireWorkspace();

    await query(
      `
        UPDATE notifications
        SET read_at = COALESCE(read_at, NOW())
        WHERE id = $1
          AND user_id = $2
          AND workspace_id = $3
      `,
      [notificationId, currentUser.id, workspace.id]
    );

    return {
      success: true,
    };
  } catch (error) {
    console.error("Mark notification as read error:", error);

    return {
      success: false,
      message: "Could not update notification.",
    };
  }
}

export async function getTopbarNotifications() {
  try {
    const currentUser = await getCurrentUser();
    const workspace = await requireWorkspace();

    if (!currentUser) {
      return {
        success: false,
        notifications: [],
        unreadCount: 0,
      };
    }

    const { notifications, unreadCount } = await getNotifications(
      currentUser.id,
      workspace.id
    );

    return {
      success: true,
      notifications,
      unreadCount,
    };
  } catch (error) {
    console.error("Get topbar notifications error:", error);

    return {
      success: false,
      notifications: [],
      unreadCount: 0,
    };
  }
}
"use server";

import { requireWorkspace } from "@/lib/auth/require-workspace";
import { getWorkspaceActivities } from "@/lib/activity/get-workspace-activities";

export async function loadMoreActivities(page) {
  if (!Number.isInteger(page) || page < 1) {
    return {
      success: false,
      message: "Invalid page.",
    };
  }

  try {
    const workspace = await requireWorkspace();

    const result = await getWorkspaceActivities(
      workspace.id,
      page
    );

    return {
      success: true,
      activities: result.activities,
      hasMore: result.hasMore,
    };
  } catch (error) {
    console.error("Load more activities error:", error);

    return {
      success: false,
      message: "Could not load more activities.",
    };
  }
}

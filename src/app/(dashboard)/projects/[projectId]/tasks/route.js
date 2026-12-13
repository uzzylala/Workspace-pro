import { NextResponse } from "next/server";

import { getFilteredTasks } from "@/lib/data";
import { requireWorkspaceRole } from "@/lib/auth/require-workspace-role";

export async function GET(request, { params }) {
  // Ensure the requester is an authenticated workspace member.
  await requireWorkspaceRole(["owner", "admin", "member"]);

  try {
    const { projectId } = await params;

    if (!/^[1-9]\d*$/.test(projectId)) {
      return NextResponse.json(
        { message: "Project not found." },
        { status: 404 }
      );
    }

    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";
    const priority = searchParams.get("priority") || "";

    const tasks = await getFilteredTasks({
      projectId,
      search,
      status,
      priority,
    });

    return NextResponse.json(tasks);
  } catch (error) {
    console.error("Fetch filtered tasks error:", error);

    return NextResponse.json(
      { message: "Unable to fetch tasks." },
      { status: 500 }
    );
  }
}

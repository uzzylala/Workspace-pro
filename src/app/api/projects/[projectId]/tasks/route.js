import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getDefaultWorkspace } from "@/lib/auth/get-default-workspace";
import { getFilteredTasks } from "@/lib/data";

export async function GET(request, { params }) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    const workspace = await getDefaultWorkspace();

    if (!workspace) {
      return NextResponse.json(
        { message: "You do not belong to a workspace." },
        { status: 403 }
      );
    }

    const { projectId } = await params;

    if (
      typeof projectId !== "string" ||
      !/^[1-9]\d*$/.test(projectId)
    ) {
      return NextResponse.json(
        { message: "Invalid project ID." },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";
    const priority = searchParams.get("priority") || "";
    const page = searchParams.get("page") || "1";

    const result = await getFilteredTasks({
      projectId,
      search,
      status,
      priority,
      page,
      limit: 6,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Fetch filtered tasks error:", error);

    return NextResponse.json(
      { message: "Unable to fetch tasks." },
      { status: 500 }
    );
  }
}
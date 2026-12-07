import { NextResponse } from "next/server";
import { getFilteredTasks } from "@/lib/data";

export async function GET(request, { params }) {
  try {
    const { projectId } = await params;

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

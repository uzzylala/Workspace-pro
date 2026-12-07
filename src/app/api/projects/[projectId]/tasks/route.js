import { NextResponse } from "next/server";
import { getFilteredTasks } from "@/lib/data";

export async function GET(request, { params }) {
  try {
    const { projectId } = await params;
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

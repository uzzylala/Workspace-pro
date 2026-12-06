import { NextResponse } from "next/server";
import { getProjects } from "@/lib/data";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";

    const projects = await getProjects({ search, status });

    return NextResponse.json(projects);
  } catch (error) {
    console.error("Fetch projects error:", error);

    return NextResponse.json(
      { message: "Unable to fetch projects." },
      { status: 500 }
    );
  }
}

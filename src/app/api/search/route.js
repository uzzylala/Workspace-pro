import { NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";

import { searchWorkspace } from "@/lib/data";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const searchTerm = searchParams.get("q") || "";

    const results = await searchWorkspace(searchTerm);

    return NextResponse.json(results);
  } catch (error) {
    unstable_rethrow(error);
    console.error("Global search error:", error);

    return NextResponse.json(
      { message: "Unable to search workspace." },
      { status: 500 },
    );
  }
}
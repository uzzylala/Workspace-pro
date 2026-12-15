import { NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getProjects } from "@/lib/data";

export async function GET(request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";
    const page = searchParams.get("page") || "1";

    const result = await getProjects({
      search,
      status,
      page,
      limit: 6,
    });

    return NextResponse.json(result);
  } catch (error) {
    unstable_rethrow(error);
    console.error("Fetch projects error:", error);

    return NextResponse.json(
      { message: "Unable to fetch projects." },
      { status: 500 }
    );
  }
}
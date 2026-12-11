import { NextResponse } from "next/server";
import { HeadBucketCommand } from "@aws-sdk/client-s3";

import { s3Client, STORAGE_BUCKET } from "@/lib/storage/s3";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { requireWorkspaceRole } from "@/lib/auth/require-workspace-role";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await requireWorkspaceRole(["owner", "admin", "member"]);

    await s3Client.send(
      new HeadBucketCommand({
        Bucket: STORAGE_BUCKET,
      })
    );

    return NextResponse.json({
      success: true,
      message: "Neon Object Storage connected successfully!",
    });
  } catch (error) {
    console.error("Storage connection test failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Storage connection failed. Check your server logs.",
      },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";

import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { requireWorkspaceRole } from "@/lib/auth/require-workspace-role";
import { getDownloadUrl } from "@/lib/storage/get-download-url";

export async function GET(request, { params }) {
  try {
    const { attachmentId } = await params;

    if (!/^[1-9]\d*$/.test(attachmentId)) {
      return NextResponse.json(
        { success: false, message: "Invalid attachment." },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const workspace = await requireWorkspaceRole([
      "owner",
      "admin",
      "member",
    ]);

    const result = await query(
      `
        SELECT a.storage_key, a.original_name
        FROM task_attachments a
        JOIN task_comments c ON c.id = a.comment_id
        JOIN tasks t ON t.id = c.task_id
        JOIN projects p ON p.id = t.project_id
        WHERE a.id = $1
          AND p.workspace_id = $2
      `,
      [attachmentId, workspace.id]
    );

    const attachment = result.rows[0];

    if (!attachment) {
      return NextResponse.json(
        { success: false, message: "Attachment not found." },
        { status: 404 }
      );
    }

    const downloadUrl = await getDownloadUrl(attachment.storage_key);

    return NextResponse.redirect(downloadUrl);
  } catch (error) {
    console.error("Attachment download failed:", error);

    return NextResponse.json(
      { success: false, message: "Unable to download attachment." },
      { status: 500 }
    );
  }
}
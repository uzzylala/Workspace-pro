"use server";

import { query } from "@/lib/db";
import { updateTag } from "next/cache";
import { requireWorkspaceRole } from "@/lib/auth/require-workspace-role";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { uploadFile } from "@/lib/storage/upload-file";
import { validateFile } from "@/lib/storage/file-validation";

export async function createTaskComment(previousState, formData) {
  const content = formData.get("content")?.trim();

  const attachment = formData.get("attachment");

const hasAttachment =
  attachment instanceof File && attachment.size > 0;

  if (!content && !hasAttachment) {
  return {
    success: false,
    message: "Please enter a comment or select a file.",
  };
}

  if (content.length > 5000) {
    return {
      success: false,
      message: "Comments cannot exceed 5,000 characters.",
    };
  }

  const workspace = await requireWorkspaceRole([
    "owner",
    "admin",
    "member",
  ]);

  const user = await getCurrentUser();

  const taskId = formData.get("taskId");

  if (!/^[1-9]\d*$/.test(taskId)) {
    return {
      success: false,
      message: "Invalid task.",
    };
  }

  const taskResult = await query(
    `
      SELECT t.id
      FROM tasks t
      JOIN projects p ON p.id = t.project_id
      WHERE t.id = $1
        AND p.workspace_id = $2
    `,
    [taskId, workspace.id]
  );

  if (taskResult.rows.length === 0) {
    return {
      success: false,
      message: "Task not found.",
    };
  }

  let uploadedAttachment = null;
let comment = null;

try {
  if (hasAttachment) {
    const validation = validateFile(attachment);

    if (!validation.valid) {
      return {
        success: false,
        message: validation.message,
      };
    }

    uploadedAttachment = await uploadFile(attachment);
  }

  const commentContent = content || "Shared an attachment";

  const commentResult = await query(
    `
      INSERT INTO task_comments (task_id, user_id, content)
      VALUES ($1, $2, $3)
      RETURNING id
    `,
    [taskId, user.id, commentContent]
  );

  comment = commentResult.rows[0];

  if (uploadedAttachment) {
    await query(
      `
        INSERT INTO task_attachments (
          comment_id,
          uploaded_by,
          original_name,
          storage_key,
          mime_type,
          size_bytes
        )
        VALUES ($1, $2, $3, $4, $5, $6)
      `,
      [
        comment.id,
        user.id,
        uploadedAttachment.originalName,
        uploadedAttachment.storageKey,
        uploadedAttachment.mimeType,
        uploadedAttachment.size,
      ]
    );
  }
} catch (error) {
  console.error("Comment submission failed:", error);

  if (uploadedAttachment) {
    try {
      await deleteFile(uploadedAttachment.storageKey);
    } catch (cleanupError) {
      console.error("Attachment cleanup failed:", cleanupError);
    }
  }

  if (comment) {
    try {
      await query(
        "DELETE FROM task_comments WHERE id = $1",
        [comment.id]
      );
    } catch (cleanupError) {
      console.error("Comment cleanup failed:", cleanupError);
    }
  }

  return {
    success: false,
    message: "Unable to post your comment. Please try again.",
  };
}

updateTag("tasks");

return {
  success: true,
  message: uploadedAttachment
    ? "Comment and attachment shared successfully."
    : "Comment added successfully.",
};

  updateTag("tasks");

  return {
    success: true,
    message: "Comment added successfully.",
  };
}
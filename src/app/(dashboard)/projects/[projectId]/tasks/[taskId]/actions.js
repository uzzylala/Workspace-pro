"use server";

import { query } from "@/lib/db";
import { updateTag } from "next/cache";
import { requireWorkspaceRole } from "@/lib/auth/require-workspace-role";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { uploadFile } from "@/lib/storage/upload-file";
import { validateFile } from "@/lib/storage/file-validation";
import { deleteFile } from "@/lib/storage/delete-file";
import { createNotification } from "@/lib/notifications/create-notification";
import { getTaskCommentRecipients } from "@/lib/notifications/get-task-comment-recipients";
import { createActivity } from "@/lib/activity/create-activity";

export async function createTaskComment(previousState, formData) {
  const content = formData.get("content")?.trim();

  const attachment = formData.get("attachment");

  const hasAttachment = attachment instanceof File && attachment.size > 0;

  if (!content && !hasAttachment) {
    return {
      success: false,
      message: "Please enter a comment or select a file.",
    };
  }

  if (content && content.length > 5000) {
    return {
      success: false,
      message: "Comments cannot exceed 5,000 characters.",
    };
  }

  const workspace = await requireWorkspaceRole(["owner", "admin", "member"]);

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
      SELECT t.id, t.project_id, t.title
      FROM tasks t
      JOIN projects p ON p.id = t.project_id
      WHERE t.id = $1
        AND p.workspace_id = $2
    `,
    [taskId, workspace.id],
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
      [taskId, user.id, commentContent],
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
        ],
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
        await query("DELETE FROM task_comments WHERE id = $1", [comment.id]);
      } catch (cleanupError) {
        console.error("Comment cleanup failed:", cleanupError);
      }
    }

    return {
      success: false,
      message: "Unable to post your comment. Please try again.",
    };
  }

  try {
    const recipients = await getTaskCommentRecipients(
      taskId,
      workspace.id,
      user.id,
    );

    await Promise.all(
      recipients.map((recipientId) =>
        createNotification({
          userId: recipientId,
          workspaceId: workspace.id,
          actorId: user.id,
          notificationType: "task_comment",
          title: "New task comment",
          message: `${user.name} commented on a task.`,
          entityType: "task_comment",
          entityId: comment.id,
          link: `/projects/${taskResult.rows[0].project_id}/tasks/${taskId}`,
        }),
      ),
    );
  } catch (error) {
    console.error("Task comment notification failed:", error);
  }

  try {
  await createActivity({
    workspaceId: workspace.id,
    actorId: user.id,
    activityType: "task.comment.created",
    entityType: "task",
    entityId: String(taskId),
    description: `Commented on task "${taskResult.rows[0].title}"`,
    metadata: {
      projectId: String(taskResult.rows[0].project_id),
      commentId: String(comment.id),
      hasAttachment: Boolean(uploadedAttachment),
    },
  });
} catch (error) {
  console.error("Task comment activity logging error:", error);
}

if (uploadedAttachment) {
  try {
    await createActivity({
      workspaceId: workspace.id,
      actorId: user.id,
      activityType: "task.attachment.uploaded",
      entityType: "task",
      entityId: String(taskId),
      description: `Uploaded attachment "${uploadedAttachment.originalName}" to task "${taskResult.rows[0].title}"`,
      metadata: {
        projectId: String(taskResult.rows[0].project_id),
        commentId: String(comment.id),
        fileName: uploadedAttachment.originalName,
        fileSize: uploadedAttachment.size,
      },
    });
  } catch (error) {
    console.error("Attachment upload activity logging error:", error);
  }
}

  updateTag("tasks");

  return {
    success: true,
    message: uploadedAttachment
      ? "Comment and attachment shared successfully."
      : "Comment added successfully.",
  };
}

export async function updateTaskComment(previousState, formData) {
  const content = formData.get("content")?.trim();
  const commentId = formData.get("commentId");
  const taskId = formData.get("taskId");

  if (!content) {
    return {
      success: false,
      message: "Comment cannot be empty.",
    };
  }

  if (content.length > 5000) {
    return {
      success: false,
      message: "Comments cannot exceed 5,000 characters.",
    };
  }

  if (!/^[1-9]\d*$/.test(commentId) || !/^[1-9]\d*$/.test(taskId)) {
    return {
      success: false,
      message: "Invalid comment or task.",
    };
  }

  const workspace = await requireWorkspaceRole(["owner", "admin", "member"]);

  const user = await getCurrentUser();

  const result = await query(
    `
      UPDATE task_comments c
      SET
        content = $1,
        updated_at = NOW()
      FROM tasks t
      JOIN projects p ON p.id = t.project_id
      WHERE c.id = $2
        AND c.task_id = t.id
        AND t.id = $3
        AND p.workspace_id = $4
        AND c.user_id = $5
      RETURNING c.id, c.task_id
    `,
    [content, commentId, taskId, workspace.id, user.id],
  );

  if (result.rows.length === 0) {
    return {
      success: false,
      message: "Comment not found or you cannot edit it.",
    };
  }

  const taskResult = await query(
  `
    SELECT id, title, project_id
    FROM tasks
    WHERE id = $1
  `,
  [taskId]
);

try {
  await createActivity({
    workspaceId: workspace.id,
    actorId: user.id,
    activityType: "task.comment.updated",
    entityType: "task",
    entityId: String(taskId),
    description: `Edited a comment on task "${taskResult.rows[0].title}"`,
    metadata: {
      projectId: String(taskResult.rows[0].project_id),
      commentId: String(commentId),
    },
  });
} catch (error) {
  console.error("Task comment edit activity logging error:", error);
}

  updateTag("tasks");

  return {
    success: true,
    message: "Comment updated successfully.",
  };
}

export async function deleteTaskComment(previousState, formData) {
  const commentId = formData.get("commentId");
  const taskId = formData.get("taskId");

  if (!/^[1-9]\d*$/.test(commentId) || !/^[1-9]\d*$/.test(taskId)) {
    return {
      success: false,
      message: "Invalid comment or task.",
    };
  }

  const workspace = await requireWorkspaceRole(["owner", "admin", "member"]);

  const user = await getCurrentUser();

  const commentResult = await query(
    `
      SELECT
  c.id,
  t.title AS task_title,
  p.id AS project_id
FROM task_comments c
      JOIN tasks t ON t.id = c.task_id
      JOIN projects p ON p.id = t.project_id
      WHERE c.id = $1
        AND t.id = $2
        AND p.workspace_id = $3
        AND c.user_id = $4
    `,
    [commentId, taskId, workspace.id, user.id],
  );

  if (commentResult.rows.length === 0) {
    return {
      success: false,
      message: "Comment not found or you cannot delete it.",
    };
  }

  const attachmentsResult = await query(
    `
      SELECT storage_key
      FROM task_attachments
      WHERE comment_id = $1
    `,
    [commentId],
  );

  try {
    for (const attachment of attachmentsResult.rows) {
      await deleteFile(attachment.storage_key);
    }

    await query(
      `
        DELETE FROM task_comments
        WHERE id = $1
          AND task_id = $2
          AND user_id = $3
      `,
      [commentId, taskId, user.id],
    );

    try {
  await createActivity({
    workspaceId: workspace.id,
    actorId: user.id,
    activityType: "task.comment.deleted",
    entityType: "task",
    entityId: String(taskId),
    description: `Deleted a comment on task "${commentResult.rows[0].task_title}"`,
    metadata: {
      projectId: String(commentResult.rows[0].project_id),
      commentId: String(commentId),
    },
  });
} catch (activityError) {
  console.error("Task comment deletion activity logging error:", activityError);
}

    updateTag("tasks");

    return {
      success: true,
      message: "Comment deleted successfully.",
    };
  } catch (error) {
    console.error("Comment deletion failed:", error);

    return {
      success: false,
      message: "Unable to delete comment. Please try again.",
    };
  }
}

export async function deleteTaskAttachment(previousState, formData) {
  const attachmentId = formData.get("attachmentId");
  const taskId = formData.get("taskId");

  if (!/^[1-9]\d*$/.test(attachmentId) || !/^[1-9]\d*$/.test(taskId)) {
    return {
      success: false,
      message: "Invalid attachment or task.",
    };
  }

  const workspace = await requireWorkspaceRole(["owner", "admin", "member"]);
  const user = await getCurrentUser();

  const result = await query(
    `
      SELECT
        a.id,
        a.storage_key,
        a.original_name,
        t.title AS task_title,
        p.id AS project_id
      FROM task_attachments a
      JOIN task_comments c ON c.id = a.comment_id
      JOIN tasks t ON t.id = c.task_id
      JOIN projects p ON p.id = t.project_id
      WHERE a.id = $1
        AND t.id = $2
        AND p.workspace_id = $3
        AND c.user_id = $4
    `,
    [attachmentId, taskId, workspace.id, user.id],
  );

  const attachment = result.rows[0];

  if (!attachment) {
    return {
      success: false,
      message: "Attachment not found or you cannot delete it.",
    };
  }

  try {
    await deleteFile(attachment.storage_key);

    await query(
      `
        DELETE FROM task_attachments
        WHERE id = $1
      `,
      [attachmentId],
    );

    try {
      await createActivity({
        workspaceId: workspace.id,
        actorId: user.id,
        activityType: "task.attachment.deleted",
        entityType: "task",
        entityId: String(taskId),
        description: `Deleted attachment "${attachment.original_name}" from task "${attachment.task_title}"`,
        metadata: {
          projectId: String(attachment.project_id),
          attachmentId: String(attachmentId),
        },
      });
    } catch (activityError) {
      console.error("Attachment deletion activity logging error:", activityError);
    }

    updateTag("tasks");

    return {
      success: true,
      message: "Attachment deleted successfully.",
    };
  } catch (error) {
    console.error("Attachment deletion failed:", error);

    return {
      success: false,
      message: "Unable to delete attachment. Please try again.",
    };
  }
}
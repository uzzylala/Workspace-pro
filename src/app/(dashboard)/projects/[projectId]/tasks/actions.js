"use server";

// export async function createTask(previousState, formData) {
//   const projectId = formData.get("projectId");
//   const title = formData.get("title");
//   const description = formData.get("description");
//   const priority = formData.get("priority");

//   // Server-side validation
//   if (!title || typeof title !== "string" || !title.trim()) {
//     return {
//       success: false,
//       message: "Task title is required.",
//     };
//   }

//   if (!description || typeof description !== "string" || !description.trim()) {
//     return {
//       success: false,
//       message: "Task description is required.",
//     };
//   }

//   if (!["Low", "Medium", "High"].includes(priority)) {
//     return {
//       success: false,
//       message: "Please select a valid priority.",
//     };
//   }

//   if (typeof projectId !== "string" || !projectId.trim()) {
//     return {
//       success: false,
//       message: "Invalid project.",
//     };
//   }

//   // Temporary demonstration: no database write yet.
//   const newTask = {
//     id: `task-${Date.now()}`,
//     title: title.trim(),
//     description: description.trim(),
//     priority,
//     status: "Pending",
//     projectId,
//   };

//   console.log("Validated task:", newTask);

//   return {
//     success: true,
//     message: "Task details validated successfully!",
//   };
// }

import { query } from "@/lib/db";
import { updateTag } from "next/cache";

export async function createTask(previousState, formData) {
  const projectId = formData.get("projectId");
  const title = formData.get("title");
  const description = formData.get("description");
  const priority = formData.get("priority");

  if (!title || typeof title !== "string" || !title.trim()) {
    return {
      success: false,
      message: "Task title is required.",
    };
  }

  if (
    !description ||
    typeof description !== "string" ||
    !description.trim()
  ) {
    return {
      success: false,
      message: "Task description is required.",
    };
  }

  if (!["Low", "Medium", "High"].includes(priority)) {
    return {
      success: false,
      message: "Please select a valid priority.",
    };
  }

  if (
    typeof projectId !== "string" ||
    !/^[1-9]\d*$/.test(projectId)
  ) {
    return {
      success: false,
      message: "Invalid project.",
    };
  }

  try {
    const projectResult = await query(
      "SELECT id FROM projects WHERE id = $1",
      [projectId]
    );

    if (projectResult.rows.length === 0) {
      return {
        success: false,
        message: "Project not found.",
      };
    }

    await query(
      `
        INSERT INTO tasks (
          project_id,
          title,
          description,
          priority
        )
        VALUES ($1, $2, $3, $4)
      `,
      [
        projectId,
        title.trim(),
        description.trim(),
        priority,
      ]
    );

    updateTag("tasks");
    updateTag(`project-${projectId}`);

    return {
      success: true,
      message: "Task created successfully!",
    };
  } catch (error) {
    console.error("Create task error:", error);

    return {
      success: false,
      message: "Something went wrong while creating the task.",
    };
  }
}

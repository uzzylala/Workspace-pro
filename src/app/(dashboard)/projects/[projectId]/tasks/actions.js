"use server";

export async function createTask(previousState, formData) {
  const projectId = formData.get("projectId");
  const title = formData.get("title");
  const description = formData.get("description");
  const priority = formData.get("priority");

  // Server-side validation
  if (!title || typeof title !== "string" || !title.trim()) {
    return {
      success: false,
      message: "Task title is required.",
    };
  }

  if (!description || typeof description !== "string" || !description.trim()) {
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

  if (typeof projectId !== "string" || !projectId.trim()) {
    return {
      success: false,
      message: "Invalid project.",
    };
  }

  // Temporary demonstration: no database write yet.
  const newTask = {
    id: `task-${Date.now()}`,
    title: title.trim(),
    description: description.trim(),
    priority,
    status: "Pending",
    projectId,
  };

  console.log("Validated task:", newTask);

  return {
    success: true,
    message: "Task details validated successfully!",
  };
}

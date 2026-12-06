import { cacheLife, cacheTag } from "next/cache";

import { query } from "@/lib/db";

// export async function getRecentProjects() {
//   "use cache";

//   cacheLife("minutes");
//   cacheTag("recent-projects");

//   await new Promise((resolve) => setTimeout(resolve, 2000));

//   return [
//     {
//       id: "1",
//       name: "Website Redesign",
//       description: "Redesign the company website.",
//       status: "In Progress",
//       progress: 75,
//     },
//     {
//       id: "2",
//       name: "Mobile Application",
//       description: "Develop the new mobile application.",
//       status: "In Progress",
//       progress: 45,
//     },
//     {
//       id: "3",
//       name: "Marketing Campaign",
//       description: "Prepare the next marketing campaign.",
//       status: "Completed",
//       progress: 100,
//     },
//   ];
// }

// export async function getRecentProjects() {
//   "use cache";

//   cacheLife("minutes");
//   cacheTag("recent-projects");

//   const result = await query(`
//     SELECT
//       id,
//       name,
//       description,
//       created_at
//     FROM projects
//     ORDER BY created_at DESC
//     LIMIT 5
//   `);

//   return result.rows;
// }

// export async function getProjectById(projectId) {
//   "use cache";

//   cacheLife("minutes");
//   cacheTag("projects", `project-${projectId}`);

//   const projects = [
//     {
//       id: "1",
//       name: "Website Redesign",
//       description: "Redesign the company website.",
//       status: "In Progress",
//       progress: 75,
//     },
//     {
//       id: "2",
//       name: "Mobile Application",
//       description: "Develop the new mobile application.",
//       status: "In Progress",
//       progress: 45,
//     },
//     {
//       id: "3",
//       name: "Marketing Campaign",
//       description: "Prepare the next marketing campaign.",
//       status: "Completed",
//       progress: 100,
//     },
//   ];

//   return projects.find((project) => project.id === projectId);
// }


export async function getRecentProjects() {
  "use cache";

  cacheLife("minutes");
  cacheTag("recent-projects", "tasks");

  const result = await query(`
    SELECT
      p.id,
      p.name,
      p.description,
      p.created_at,
      COUNT(t.id)::INTEGER AS total_tasks,
      COUNT(t.id) FILTER (
        WHERE t.status = 'Completed'
      )::INTEGER AS completed_tasks
    FROM projects p
    LEFT JOIN tasks t ON t.project_id = p.id
    GROUP BY p.id
    ORDER BY p.created_at DESC
    LIMIT 5
  `);

  return result.rows.map((project) => {
    const totalTasks = project.total_tasks;
    const completedTasks = project.completed_tasks;

    const progress =
      totalTasks === 0
        ? 0
        : Math.round((completedTasks / totalTasks) * 100);

    const status =
      totalTasks === 0
        ? "Not Started"
        : completedTasks === totalTasks
          ? "Completed"
          : "In Progress";

    return {
      ...project,
      progress,
      status,
    };
  });
}


export async function getProjectById(projectId) {
  "use cache";

  cacheLife("minutes");
  cacheTag("projects", `project-${projectId}`);

  const result = await query(
    `
      SELECT
        id,
        name,
        description,
        created_at
      FROM projects
      WHERE id = $1
    `,
    [projectId]
  );

  return result.rows[0] ?? null;
}

// export async function getTaskById(taskId) {
//   "use cache";

//   cacheLife("minutes");
//   cacheTag("tasks", `task-${taskId}`);

//   const tasks = [
//     {
//       id: "task-1",
//       title: "Create homepage design",
//       description:
//         "Design the new homepage layout, including navigation, hero section, and footer.",
//       status: "In Progress",
//       priority: "High",
//       projectId: "1",
//     },
//     {
//       id: "task-2",
//       title: "Implement responsive navigation",
//       description:
//         "Build responsive navigation for desktop, tablet, and mobile screens.",
//       status: "Pending",
//       priority: "Medium",
//       projectId: "1",
//     },
//   ];

//   return tasks.find((task) => task.id === taskId);
// }
export async function getTasksByProjectId(projectId) {
  "use cache";

  cacheLife("minutes");
  cacheTag("tasks", `project-${projectId}`);

  const result = await query(
    `
      SELECT
        id,
        project_id,
        title,
        description,
        priority,
        status,
        created_at
      FROM tasks
      WHERE project_id = $1
      ORDER BY created_at DESC
    `,
    [projectId]
  );

  return result.rows;
}


export async function getTaskById(taskId) {
  "use cache";

  cacheLife("minutes");
  cacheTag("tasks", `task-${taskId}`);

  if (!/^[1-9]\d*$/.test(taskId)) {
    return null;
  }

  const result = await query(
    `
      SELECT
        id,
        project_id,
        title,
        description,
        priority,
        status,
        created_at
      FROM tasks
      WHERE id = $1
    `,
    [taskId]
  );

  return result.rows[0] ?? null;
}


export async function getDashboardStats() {
  "use cache";

  cacheLife("minutes");
  cacheTag("dashboard-stats", "tasks", "projects");

  const result = await query(`
    SELECT
      (SELECT COUNT(*) FROM projects)::INTEGER AS total_projects,

      (SELECT COUNT(*)
       FROM tasks
       WHERE status = 'Completed'
      )::INTEGER AS completed_tasks,

      (SELECT COUNT(*)
       FROM tasks
       WHERE status = 'Pending'
      )::INTEGER AS pending_tasks
  `);

  return result.rows[0];
}


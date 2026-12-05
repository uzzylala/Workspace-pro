import { cacheLife, cacheTag } from "next/cache";

export async function getRecentProjects() {
  "use cache";

  cacheLife("minutes");
  cacheTag("recent-projects");

  await new Promise((resolve) => setTimeout(resolve, 2000));

  return [
    {
      id: "1",
      name: "Website Redesign",
      description: "Redesign the company website.",
      status: "In Progress",
      progress: 75,
    },
    {
      id: "2",
      name: "Mobile Application",
      description: "Develop the new mobile application.",
      status: "In Progress",
      progress: 45,
    },
    {
      id: "3",
      name: "Marketing Campaign",
      description: "Prepare the next marketing campaign.",
      status: "Completed",
      progress: 100,
    },
  ];
}

export async function getProjectById(projectId) {
  "use cache";

  cacheLife("minutes");
  cacheTag("projects", `project-${projectId}`);

  const projects = [
    {
      id: "1",
      name: "Website Redesign",
      description: "Redesign the company website.",
      status: "In Progress",
      progress: 75,
    },
    {
      id: "2",
      name: "Mobile Application",
      description: "Develop the new mobile application.",
      status: "In Progress",
      progress: 45,
    },
    {
      id: "3",
      name: "Marketing Campaign",
      description: "Prepare the next marketing campaign.",
      status: "Completed",
      progress: 100,
    },
  ];

  return projects.find((project) => project.id === projectId);
}

export async function getTaskById(taskId) {
  "use cache";

  cacheLife("minutes");
  cacheTag("tasks", `task-${taskId}`);

  const tasks = [
    {
      id: "task-1",
      title: "Create homepage design",
      description:
        "Design the new homepage layout, including navigation, hero section, and footer.",
      status: "In Progress",
      priority: "High",
      projectId: "1",
    },
    {
      id: "task-2",
      title: "Implement responsive navigation",
      description:
        "Build responsive navigation for desktop, tablet, and mobile screens.",
      status: "Pending",
      priority: "Medium",
      projectId: "1",
    },
  ];

  return tasks.find((task) => task.id === taskId);
}

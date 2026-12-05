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

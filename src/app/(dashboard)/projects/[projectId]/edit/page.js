import { notFound } from "next/navigation";
import { getProjectById } from "@/lib/data";
import EditProjectForm from "@/components/projects/edit-project-form";

export default async function EditProjectPage({ params }) {
  const { projectId } = await params;

  const project = await getProjectById(projectId);

  if (!project) {
    notFound();
  }

  return <EditProjectForm project={project} />;
}

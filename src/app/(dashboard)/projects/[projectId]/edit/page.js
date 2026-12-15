import { Suspense } from "react";
import { notFound } from "next/navigation";

import { getProjectById } from "@/lib/data";
import EditProjectForm from "@/components/projects/edit-project-form";
import LoadingSpinner from "@/components/ui/loading-spinner";

export default function EditProjectPage({ params }) {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading project" />}>
      <EditProjectContent params={params} />
    </Suspense>
  );
}

async function EditProjectContent({ params }) {
  const { projectId } = await params;

  const project = await getProjectById(projectId);

  if (!project) {
    notFound();
  }

  return <EditProjectForm project={project} />;
}
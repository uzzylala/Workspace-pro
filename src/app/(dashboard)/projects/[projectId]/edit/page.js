import { Suspense } from "react";
import { notFound } from "next/navigation";

import { getProjectById } from "@/lib/data";
import EditProjectForm from "@/components/projects/edit-project-form";

export default function EditProjectPage({ params }) {
  return (
    <Suspense fallback={<p className="p-6">Loading project...</p>}>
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
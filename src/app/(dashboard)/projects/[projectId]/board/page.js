import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";

import KanbanBoard from "@/components/projects/kanban-board";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { getProjectById, getTasksByProjectId } from "@/lib/data";

export default function BoardPage({ params }) {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading board" />}>
      <Board params={params} />
    </Suspense>
  );
}

async function Board({ params }) {
  const { projectId } = await params;
  const project = await getProjectById(projectId);

  if (!project) {
    notFound();
  }

  const tasks = await getTasksByProjectId(projectId);

  return (
    <div className="space-y-4">
      <Link
        href={`/projects/${projectId}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to project
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{project.name} board</h1>
      <KanbanBoard projectId={projectId} tasks={tasks} />
    </div>
  );
}

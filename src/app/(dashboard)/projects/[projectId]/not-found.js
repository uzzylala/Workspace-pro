import Link from "next/link";
import { FolderX } from "lucide-react";

export default function ProjectNotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="rounded-full bg-slate-100 p-5 text-slate-500">
        <FolderX size={32} />
      </div>

      <h1 className="mt-6 text-2xl font-bold text-slate-900">
        Project not found
      </h1>

      <p className="mt-2 max-w-md text-sm text-slate-500">
        This project doesn't exist or may have been removed.
      </p>

      <Link
        href="/projects"
        className="mt-6 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
      >
        Back to projects
      </Link>
    </div>
  );
}

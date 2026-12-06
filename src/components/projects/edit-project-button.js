import Link from "next/link";
import { Pencil } from "lucide-react";

export default function EditProjectButton({ projectId }) {
  return (
    <Link
      href={`/projects/${projectId}/edit`}
      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
    >
      <Pencil size={17} />
      Edit Project
    </Link>
  );
}
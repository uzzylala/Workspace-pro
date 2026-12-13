import Link from "next/link";
import { Plus } from "lucide-react";

export default function CreateProjectButton() {
  return (
    <Link
      href="/projects/new"
      className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition duration-150 hover:bg-indigo-700 active:scale-[0.98]"
    >
      <Plus size={18} />
      Create Project
    </Link>
  );
}
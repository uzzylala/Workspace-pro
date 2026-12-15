import Link from "next/link";
import { Plus } from "lucide-react";

export default function CreateProjectButton() {
  return (
    <Link
      href="/projects/new"
      className="inline-flex w-fit max-w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition duration-150 hover:bg-indigo-700 active:scale-[0.98] sm:px-4"
    >
      <Plus size={18} />
      Create Project
    </Link>
  );
}
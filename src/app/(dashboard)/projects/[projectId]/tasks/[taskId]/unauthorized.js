import Link from "next/link";

export default function UnauthorizedTaskPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-6 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-600">
        <span className="text-2xl font-bold">!</span>
      </div>

      <h1 className="text-xl font-semibold text-slate-900">
        This task is not assigned to you
      </h1>

      <p className="mt-2 text-sm text-slate-500">
        You don't have permission to access this task. Only members assigned
        to this task can view its details.
      </p>

      <Link
        href={`/projects`}
        className="mt-6 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
      >
        Back to Projects
      </Link>
    </div>
  );
}

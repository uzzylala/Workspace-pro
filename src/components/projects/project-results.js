"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, FolderKanban } from "lucide-react";

import ProjectSkeleton from "./project-skeleton";

export default function ProjectResults({ initialData }) {
  return (
    <ProjectResultsContent
      key={JSON.stringify(initialData)}
      initialData={initialData}
    />
  );
}

function ProjectResultsContent({ initialData }) {
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  const [data, setData] = useState(initialData);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const controller = new AbortController();

    async function fetchProjects() {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch(
          `/api/projects${queryString ? `?${queryString}` : ""}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Unable to load projects.");
        }

        const result = await response.json();

        setData(result);
      } catch (error) {
        if (error.name !== "AbortError") {
          setError("Something went wrong while loading projects.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchProjects();

    return () => controller.abort();
  }, [queryString]);

  function changePage(page) {
    const params = new URLSearchParams(searchParams.toString());

    params.set("page", String(page));

    window.history.replaceState(
      null,
      "",
      `?${params.toString()}`
    );
  }

  const {
    projects,
    totalProjects,
    totalPages,
    currentPage,
    pageSize,
  } = data;

  const start =
    totalProjects === 0
      ? 0
      : (currentPage - 1) * pageSize + 1;

  const end = Math.min(currentPage * pageSize, totalProjects);

  function getInitials(name) {
  if (!name) return "?";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

  return (
    <div aria-busy={isLoading}>
      {error && (
        <p role="alert" className="mb-4 text-sm text-red-600">
          {error}
        </p>
      )}

      {isLoading ? (
        <ProjectSkeleton />
      ) : projects.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No projects found.
        </p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="group rounded-xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
                  <FolderKanban size={22} />
                </div>

                <ArrowUpRight
                  size={18}
                  className="text-slate-400 transition group-hover:text-indigo-600"
                />
              </div>

              <h2 className="mt-5 font-semibold text-slate-900">
                {project.name}
              </h2>

              <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                {project.description}
              </p>

              <div className="mt-5 flex items-center justify-between text-xs">
                <span className="text-slate-500">
                  {project.total_tasks} tasks
                </span>

                <span className="font-medium text-indigo-600">
                  {project.progress}% complete
                </span>
              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-indigo-600"
                  style={{ width: `${project.progress}%` }}
                />
              </div>

              <div className="mt-4 flex items-center justify-between">
  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
    {project.status}
  </span>

  <div className="flex items-center">
    <div className="flex -space-x-2">
      {project.assigned_members?.map((member) => (
        <div
          key={member.user_id}
          className="h-8 w-8 overflow-hidden rounded-full border-2 border-white bg-slate-200"
          title="Assigned member"
        >
          {member.avatar_url ? (
            <Image
              src={member.avatar_url}
              alt="Assigned member"
              width={32}
              height={32}
              unoptimized
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-slate-600">
  {getInitials(member.name)}
</div>
          )}
        </div>
      ))}
    </div>

    {project.assigned_members_count > 4 && (
      <span className="ml-2 text-xs font-medium text-slate-500">
        +{project.assigned_members_count - 4} others
      </span>
    )}
  </div>
</div>
            </Link>
          ))}
        </div>
      )}

      {totalPages > 0 && (
        <div className="mt-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-slate-500">
            Showing {start}–{end} of {totalProjects} projects
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => changePage(currentPage - 1)}
              disabled={currentPage <= 1 || isLoading}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-slate-600">
              Page {currentPage} of {totalPages}
            </span>

            <button
              type="button"
              onClick={() => changePage(currentPage + 1)}
              disabled={currentPage >= totalPages || isLoading}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

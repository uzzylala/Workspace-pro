
"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, FolderKanban } from "lucide-react";

export default function ProjectResults({ initialProjects }) {
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  const [projects, setProjects] = useState(initialProjects);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const isFirstRender = useRef(true);

  useEffect(() => {
    // Use the server-provided projects on the first render.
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

        const data = await response.json();
        setProjects(data);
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

  return (
    <div aria-busy={isLoading}>
      {isLoading && (
        <p className="mb-3 text-xs text-slate-400">
          Updating projects...
        </p>
      )}

      {error && (
        <p role="alert" className="mb-4 text-sm text-red-600">
          {error}
        </p>
      )}

      {projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <FolderKanban
            size={32}
            className="mx-auto text-slate-400"
          />

          <h2 className="mt-4 font-semibold text-slate-900">
            No projects found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Try changing your search or status filter.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="group rounded-xl border border-slate-200 bg-white p-6 transition hover:border-indigo-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
                  <FolderKanban size={22} />
                </div>

                <ArrowUpRight
                  size={19}
                  className="text-slate-400 transition group-hover:text-indigo-600"
                />
              </div>

              <h2 className="mt-5 font-semibold text-slate-900">
                {project.name}
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                {project.description}
              </p>

              <div className="mt-5 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  {project.status}
                </span>

                <span className="text-xs font-semibold text-indigo-600">
                  {project.progress}% complete
                </span>
              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-indigo-600"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

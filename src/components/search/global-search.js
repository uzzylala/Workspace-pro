"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FolderKanban, ListTodo, Users, Search } from "lucide-react";

export default function GlobalSearch() {
  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState({
    projects: [],
    tasks: [],
    members: [],
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const router = useRouter();

  useEffect(() => {
    if (searchTerm.trim().length < 2) {
      setResults({
        projects: [],
        tasks: [],
        members: [],
      });
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();

    const timeoutId = setTimeout(async () => {
      try {
        setIsLoading(true);

        const response = await fetch(
          `/api/search?q=${encodeURIComponent(searchTerm.trim())}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error("Search request failed.");
        }

        const data = await response.json();
        setResults(data);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Global search error:", error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [searchTerm]);

  function handleSelect(type, item) {
    setIsOpen(false);
    setSearchTerm("");

    if (type === "project") {
      router.push(`/projects/${item.id}`);
    }

    if (type === "task") {
      router.push(`/projects/${item.project_id}/tasks/${item.id}`);
    }

    if (type === "member") {
      router.push("/team");
    }
  }

  const hasResults =
    results.projects.length > 0 ||
    results.tasks.length > 0 ||
    results.members.length > 0;

  return (
    <div className="relative w-full max-w-md">
      <Search
        size={18}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
      />

      <input
        type="search"
        value={searchTerm}
        onChange={(event) => {
          setSearchTerm(event.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setIsOpen(false);
          }
        }}
        placeholder="Search projects, tasks, members..."
        className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white"
      />

      {isOpen && searchTerm.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-96 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
          {isLoading && (
            <p className="px-3 py-4 text-center text-sm text-slate-500">
              Searching workspace...
            </p>
          )}

          {!isLoading && !hasResults && (
            <p className="px-3 py-4 text-center text-sm text-slate-500">
              No results found.
            </p>
          )}

          {!isLoading && results.projects.length > 0 && (
            <SearchGroup
              title="Projects"
              icon={<FolderKanban size={16} />}
              items={results.projects}
              onSelect={(item) => handleSelect("project", item)}
            />
          )}

          {!isLoading && results.tasks.length > 0 && (
            <SearchGroup
              title="Tasks"
              icon={<ListTodo size={16} />}
              items={results.tasks}
              onSelect={(item) => handleSelect("task", item)}
            />
          )}

          {!isLoading && results.members.length > 0 && (
            <SearchGroup
              title="Team members"
              icon={<Users size={16} />}
              items={results.members}
              onSelect={(item) => handleSelect("member", item)}
            />
          )}
        </div>
      )}
    </div>
  );
}

function SearchGroup({ title, icon, items, onSelect }) {
  return (
    <div className="mb-2 last:mb-0">
      <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
        {icon}
        {title}
      </div>

      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelect(item)}
          className="w-full rounded-lg px-3 py-2 text-left transition hover:bg-slate-50"
        >
          <p className="truncate text-sm font-medium text-slate-800">
            {item.title}
          </p>

          {item.project_name && (
            <p className="mt-0.5 truncate text-xs text-slate-500">
              {item.project_name}
            </p>
          )}
        </button>
      ))}
    </div>
  );
}
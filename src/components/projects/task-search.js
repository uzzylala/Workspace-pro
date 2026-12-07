"use client";

import { useEffect, useState } from "react";
import { useSearchParams, usePathname } from "next/navigation";
import { Search, X } from "lucide-react";

export default function TaskSearch() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const currentSearch = searchParams.get("search") || "";
  const currentParams = searchParams.toString();

  const [search, setSearch] = useState(currentSearch);

  useEffect(() => {
    setSearch(currentSearch);
  }, [currentSearch]);

  useEffect(() => {
    const timeout = setTimeout(() => {
     const params = new URLSearchParams(currentParams);

const nextSearch = search.trim();
const existingSearch = params.get("search") || "";

if (nextSearch !== existingSearch) {
  params.delete("page");
}

if (nextSearch) {
  params.set("search", nextSearch);
} else {
  params.delete("search");
}

      const queryString = params.toString();

      const newUrl = queryString
        ? `${pathname}?${queryString}`
        : pathname;

      const currentUrl = currentParams
        ? `${pathname}?${currentParams}`
        : pathname;

      if (newUrl !== currentUrl) {
        window.history.replaceState(null, "", newUrl);
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, [search, pathname, currentParams]);

  function clearSearch() {
    setSearch("");
  }

  return (
    <div className="relative w-full">
      <Search
        size={18}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
      />

      <input
        type="text"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search tasks by title..."
        className="w-full rounded-lg border border-slate-200 bg-white py-3 pl-10 pr-10 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
      />

      {search && (
        <button
          type="button"
          onClick={clearSearch}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
          aria-label="Clear search"
        >
          <X size={17} />
        </button>
      )}
    </div>
  );
}

"use client";

import { useSearchParams, usePathname } from "next/navigation";

export default function TaskFilters() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const status = searchParams.get("status") || "";
  const priority = searchParams.get("priority") || "";

  function updateFilter(name, value) {
    const params = new URLSearchParams(searchParams.toString());

const existingValue = params.get(name) || "";

if (value !== existingValue) {
  params.delete("page");
}

if (value) {
  params.set(name, value);
} else {
  params.delete(name);
}

    const queryString = params.toString();

    const newUrl = queryString
      ? `${pathname}?${queryString}`
      : pathname;

    window.history.replaceState(null, "", newUrl);
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <select
        value={status}
        onChange={(event) => updateFilter("status", event.target.value)}
        className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
      >
        <option value="">All statuses</option>
        <option value="Pending">Pending</option>
        <option value="In Progress">In Progress</option>
        <option value="Completed">Completed</option>
      </select>

      <select
        value={priority}
        onChange={(event) => updateFilter("priority", event.target.value)}
        className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
      >
        <option value="">All priorities</option>
        <option value="Low">Low</option>
        <option value="Medium">Medium</option>
        <option value="High">High</option>
      </select>
    </div>
  );
}

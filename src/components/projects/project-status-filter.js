"use client";

import { useSearchParams, usePathname } from "next/navigation";

export default function ProjectStatusFilter() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const status = searchParams.get("status") || "";

 function handleStatusChange(value) {
  const params = new URLSearchParams(searchParams.toString());

  params.delete("");

  const existingValue = params.get("status") || "";

  if (value !== existingValue) {
    params.delete("page");
  }

  if (value) {
    params.set("status", value);
  } else {
    params.delete("status");
  }

  const queryString = params.toString();

  const newUrl = queryString
    ? `${pathname}?${queryString}`
    : pathname;

  window.history.replaceState(null, "", newUrl);
}
  return (
    <select
      value={status}
      onChange={(event) => handleStatusChange(event.target.value)}
      className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 sm:w-48"
    >
      <option value="">All Statuses</option>
      <option value="Not Started">Not Started</option>
      <option value="In Progress">In Progress</option>
      <option value="Completed">Completed</option>
    </select>
  );
}

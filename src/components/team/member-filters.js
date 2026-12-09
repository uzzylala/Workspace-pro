"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export default function MemberFilters({ searchTerm, roleFilter }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchTerm);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());

      if (search.trim()) {
        params.set("search", search.trim());
      } else {
        params.delete("search");
      }

      params.set("page", "1");

      const queryString = params.toString();

      router.replace(
        queryString ? `${pathname}?${queryString}` : pathname,
        { scroll: false }
      );
    }, 400);

    return () => clearTimeout(timeout);
  }, [search, pathname, router, searchParams]);

  function handleRoleChange(event) {
    const params = new URLSearchParams(searchParams.toString());
    const newRole = event.target.value;

    if (newRole === "all") {
      params.delete("role");
    } else {
      params.set("role", newRole);
    }

    params.set("page", "1");

    const queryString = params.toString();

    router.replace(
      queryString ? `${pathname}?${queryString}` : pathname,
      { scroll: false }
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-end">
      <div className="flex-1">
        <label
          htmlFor="member-search"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Search members
        </label>

        <input
          id="member-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name or email..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      <div className="sm:w-48">
        <label
          htmlFor="member-role"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Filter by role
        </label>

        <select
          id="member-role"
          value={roleFilter}
          onChange={handleRoleChange}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="all">All roles</option>
          <option value="owner">Owner</option>
          <option value="admin">Admin</option>
          <option value="member">Member</option>
        </select>
      </div>
    </div>
  );
}
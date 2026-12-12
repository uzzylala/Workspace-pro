import { Suspense } from "react";
import { connection } from "next/server";
import { Plus, ChevronsUpDown, Layers } from "lucide-react";
import { getDefaultWorkspace } from "@/lib/auth/get-default-workspace";
import { getDownloadUrl } from "@/lib/storage/get-download-url";

import NavLinks from "./nav-links";
import { getCurrentUser } from "@/lib/auth/get-current-user";

async function SidebarUserProfile() {
  await connection();
  const user = await getCurrentUser();

  return (
    <div className="shrink-0 border-t border-slate-200 p-4">
      <div className="flex items-center justify-between rounded-lg px-2 py-2">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-sm font-semibold text-slate-700">
            {user?.name?.trim().charAt(0).toUpperCase() || "U"}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              {user?.name || "Workspace User"}
            </p>

            <p className="truncate text-xs text-slate-500">
              {user?.email || "No email available"}
            </p>
          </div>
        </div>

        <Plus size={17} className="shrink-0 text-slate-400" />
      </div>
    </div>
  );
}


async function SidebarWorkspace() {
  await connection();

  const workspace = await getDefaultWorkspace();

  const initials =
    workspace?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("") || "W";

  let logoUrl = null;

  if (workspace?.logo_storage_key) {
    try {
      logoUrl = await getDownloadUrl(workspace.logo_storage_key);
    } catch (error) {
      console.error("Failed to load workspace logo:", error);
    }
  }

  return (
    <div className="shrink-0 border-b border-slate-200 p-4">
      <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
        <div className="flex min-w-0 items-center gap-3">
          {/* Workspace Logo */}
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={`${workspace?.name || "Workspace"} logo`}
              className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-contain"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-sm font-bold text-indigo-700">
              {initials}
            </div>
          )}

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              {workspace?.name || "My Workspace"}
            </p>

            <p className="text-xs capitalize text-slate-500">
              {workspace?.role || "Workspace"} workspace
            </p>
          </div>
        </div>

        <ChevronsUpDown
          size={16}
          className="shrink-0 text-slate-400"
        />
      </div>
    </div>
  );
}


export default function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
      {/* Brand */}
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
          <Layers size={21} />
        </div>

        <span className="text-lg font-bold tracking-tight text-slate-900">
          WorkSpace<span className="text-indigo-600">Pro</span>
        </span>
      </div>

      {/* Workspace selector */}
      {/* Workspace selector */}
<Suspense
  fallback={
    <div className="shrink-0 border-b border-slate-200 p-4">
      <div className="h-16 animate-pulse rounded-lg bg-slate-100" />
    </div>
  }
>
  <SidebarWorkspace />
</Suspense>

      {/* Navigation */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <Suspense fallback={<div className="flex-1" />}>
          <NavLinks />
        </Suspense>
      </div>

      {/* Bottom section */}
    
      <Suspense
        fallback={
          <div className="shrink-0 border-t border-slate-200 p-4">
            <div className="h-14 animate-pulse rounded-lg bg-slate-100" />
          </div>
        }
      >
        <SidebarUserProfile />
      </Suspense>
    </aside>
  );
}

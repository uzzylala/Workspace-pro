import { Suspense } from "react";
import { connection } from "next/server";
import { Layers } from "lucide-react";

import { getDefaultWorkspace } from "@/lib/auth/get-default-workspace";

import NavLinks from "./nav-links";
import WorkspaceMenu from "./workspace-menu";

async function SidebarNavigation() {
  await connection();

  const workspace = await getDefaultWorkspace();

  return <NavLinks role={workspace?.role} />;
}

export default function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden h-dvh w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
      {/* Brand */}
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
          <Layers size={18} strokeWidth={1.8} />
        </div>

        <span className="text-base font-semibold tracking-tight text-slate-900">
          WorkSpace<span className="text-indigo-600">Pro</span>
        </span>
      </div>

      {/* Workspace switcher */}
      <div className="shrink-0 border-b border-slate-200 p-4">
        <Suspense fallback={<div aria-hidden="true" className="h-14 rounded-lg border border-slate-100 bg-slate-50" />}>
          <WorkspaceMenu />
        </Suspense>
      </div>

      {/* Navigation */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <Suspense fallback={<div aria-hidden="true" className="h-36" />}>
          <SidebarNavigation />
        </Suspense>
      </div>
    </aside>
  );
}

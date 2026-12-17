"use client";

import { Layers } from "lucide-react";
import TopbarUserMenu from "@/components/dashboard/topbar-user-menu";

export default function AccountHeader({ user, avatarUrl }) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
          <Layers size={18} strokeWidth={1.8} />
        </div>
        <span className="text-base font-semibold tracking-tight text-slate-900">
          WorkSpace<span className="text-indigo-600">Pro</span>
        </span>
      </div>

      <TopbarUserMenu user={user} avatarUrl={avatarUrl || user?.image || null} />
    </header>
  );
}

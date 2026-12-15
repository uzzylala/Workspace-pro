"use client";

import { useState } from "react";
import Image from "next/image";

import GlobalSearch from "@/components/search/global-search";
import NotificationBell from "@/components/notifications/notification-bell";
import TopbarUserMenu from "@/components/dashboard/topbar-user-menu";

import NavLinks from "./nav-links";
import { Layers, Menu, X } from "lucide-react";

export default function Topbar({ user, workspace, avatarUrl, workspaceMenu }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const initials = user?.name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "U";

  return (
    <>
      <header className="relative z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {/* Mobile menu button */}
          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen(true)}
            className="shrink-0 rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
          >
            <Menu size={22} />
          </button>

          {/* Search */}
          <div className="relative w-full max-w-md">
            <GlobalSearch />
          </div>
        </div>

        <div className="ml-3 flex shrink-0 items-center gap-3 sm:ml-6 sm:gap-5">
          <NotificationBell />

          <div className="hidden h-8 w-px bg-slate-200 sm:block" />

          {/* User Account Menu */}
          <TopbarUserMenu
            user={user}
            workspace={workspace}
            avatarUrl={avatarUrl}
          />
        </div>
      </header>

      {/* Mobile navigation drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${isMenuOpen ? "pointer-events-auto" : "pointer-events-none"}`}
        aria-hidden={!isMenuOpen}
      >
        {/* Backdrop */}
        <button
          type="button"
          tabIndex={isMenuOpen ? 0 : -1}
          aria-label="Close navigation menu"
          onClick={() => setIsMenuOpen(false)}
          className={`absolute inset-0 h-full w-full bg-slate-950/40 backdrop-blur-sm transition-opacity duration-300 ease-out motion-reduce:transition-none ${isMenuOpen ? "opacity-100" : "opacity-0"}`}
        />

        {/* Drawer */}
        <aside
          inert={!isMenuOpen}
          className={`absolute inset-y-0 left-0 flex h-full w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-xl transition-transform duration-300 ease-out motion-reduce:transition-none ${isMenuOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
            {/* Drawer header */}
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-5">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                  <Layers size={18} strokeWidth={1.8} />
                </div>

                <span className="text-base font-semibold tracking-tight text-slate-900">
                  WorkSpace<span className="text-indigo-600">Pro</span>
                </span>
              </div>

              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setIsMenuOpen(false)}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* Workspace selector */}
            <div className="shrink-0 border-b border-slate-200 p-4">
              {workspaceMenu}
            </div>

            {/* Navigation */}
            <div
              className="min-h-0 flex-1 overflow-y-auto"
              onClick={(event) => {
                if (event.target.closest("a")) {
                  setIsMenuOpen(false);
                }
              }}
            >
              <NavLinks role={workspace?.role} />
            </div>

            {/* User section */}
            <div className="shrink-0 border-t border-slate-200 p-4">
              <div className="flex items-center gap-3 rounded-lg px-2 py-2">
                {avatarUrl ? (
                  <Image
                    src={avatarUrl}
                    alt={user?.name || "Profile"}
                    width={36}
                    height={36}
                    unoptimized
                    className="h-9 w-9 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                    {initials}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {user?.name || "Workspace User"}
                  </p>

                  <p className="truncate text-xs text-slate-500">
                    {user?.email || "No email available"}
                  </p>

                  <span className="mt-1 inline-flex rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium capitalize text-indigo-700">
                    {workspace?.role || "Member"}
                  </span>
                </div>
              </div>
            </div>
          </aside>
      </div>
    </>
  );
}

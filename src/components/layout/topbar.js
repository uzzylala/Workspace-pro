"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Search,
  HelpCircle,
  Menu,
  X,
  Layers,
  LogOut,
} from "lucide-react";

import { authClient } from "@/lib/auth/client";
import NavLinks from "./nav-links";

export default function Topbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const router = useRouter();

  useEffect(() => {
  setIsLoggingOut(false);
}, []);

async function handleLogout() {
  try {
    setIsLoggingOut(true);

    const { error } = await authClient.signOut();

    if (error) {
      throw new Error(error.message);
    }

    router.replace("/auth/sign-in");
    router.refresh();
  } catch (error) {
    console.error("Logout error:", error);
    setIsLoggingOut(false);
  }
}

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
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              placeholder="Search anything..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white"
            />
          </div>
        </div>

        <div className="ml-3 flex shrink-0 items-center gap-3 sm:ml-6 sm:gap-5">
          <button
            type="button"
            aria-label="Help"
            className="text-slate-500 transition hover:text-slate-900"
          >
            <HelpCircle size={20} />
          </button>

          <button
            type="button"
            aria-label="Notifications"
            className="relative text-slate-500 transition hover:text-slate-900"
          >
            <Bell size={20} />
            <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-red-500" />
          </button>

          <div className="hidden h-8 w-px bg-slate-200 sm:block" />

          <button
  type="button"
  onClick={handleLogout}
  disabled={isLoggingOut}
  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-red-600 disabled:opacity-60"
>
  <LogOut size={17} />
  <span>{isLoggingOut ? "Signing out..." : "Sign out"}</span>
</button>
        </div>
      </header>

      {/* Mobile navigation drawer */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setIsMenuOpen(false)}
            className="absolute inset-0 h-full w-full bg-slate-950/40 backdrop-blur-sm"
          />

          {/* Drawer */}
          <aside className="relative flex h-full w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-xl">
            {/* Drawer header */}
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                  <Layers size={21} />
                </div>

                <span className="text-lg font-bold tracking-tight text-slate-900">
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
              <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100 font-semibold text-indigo-700">
                  A
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Acme Studio
                  </p>
                  <p className="text-xs text-slate-500">
                    Free workspace
                  </p>
                </div>
              </div>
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
              <NavLinks />
            </div>

            {/* User section */}
            <div className="shrink-0 border-t border-slate-200 p-4">
              <div className="flex items-center gap-3 rounded-lg px-2 py-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-sm font-semibold text-slate-700">
                  U
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Workspace User
                  </p>
                  <p className="text-xs text-slate-500">
                    user@example.com
                  </p>
                </div>.
                <button
  type="button"
  onClick={handleLogout}
  disabled={isLoggingOut}
  className="mt-3 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60"
>
  <LogOut size={17} />
  {isLoggingOut ? "Signing out..." : "Sign out"}
</button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

"use client";

import InlineSpinner from "@/components/ui/inline-spinner";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronDown, LogOut, UserRound } from "lucide-react";

import { authClient } from "@/lib/auth/client";

export default function TopbarUserMenu(props) {
  const pathname = usePathname();

  return (
    <TopbarUserMenuContent
      key={`${pathname}:${props.user?.id ?? ""}`}
      {...props}
    />
  );
}

function TopbarUserMenuContent({
  user,
  workspace,
  avatarUrl,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const menuRef = useRef(null);
  const router = useRouter();

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "U";

  // Close the menu when clicking outside or pressing Escape.
  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  async function handleLogout() {
    try {
      setIsLoggingOut(true);

      const { error } = await authClient.signOut();

      if (error) {
        throw new Error(error.message);
      }

      setIsOpen(false);

      router.replace("/auth/sign-in");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      setIsLoggingOut(false);
    }
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label="Open account menu"
        aria-expanded={isOpen}
        className="flex items-center gap-2 rounded-full p-1 transition hover:bg-slate-100 dark:hover:bg-slate-800"
      >
        {avatarUrl ? (
<Image
            src={avatarUrl}
            alt={user?.name || "Profile"}
            width={36}
            height={36}
            unoptimized
            className="h-9 w-9 rounded-full border border-slate-200 object-cover dark:border-slate-700"
/>
        ) : (
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            {initials}
          </div>
        )}

        <ChevronDown
          size={16}
          className={`hidden text-slate-500 transition dark:text-slate-400 sm:block ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="motion-pop-in absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-100 p-4 dark:border-slate-800">
            <div className="flex items-center gap-3">
              {avatarUrl ? (
<Image
                  src={avatarUrl}
                  alt={user?.name || "Profile"}
                  width={40}
                  height={40}
                  unoptimized
                  className="h-10 w-10 rounded-full object-cover"
/>
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  {initials}
                </div>
              )}

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {user?.name || "Workspace User"}
                </p>

                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {user?.email || "No email available"}
                </p>
              </div>
            </div>

            {workspace?.role && (
              <div className="mt-3">
                <span className="inline-flex rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium capitalize text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                  {workspace.role}
                </span>
              </div>
            )}
          </div>

          <div className="p-2">
            <Link
              href="/profile"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <UserRound size={17} />
              Profile
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 transition hover:bg-red-50 disabled:opacity-60 dark:text-red-400 dark:hover:bg-red-950/50"
            >
              <LogOut size={17} />
              <span className="inline-flex items-center gap-2">{isLoggingOut && <InlineSpinner />}{isLoggingOut ? "Signing out" : "Sign Out"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  FolderKanban,
  Users,
  ChartNoAxesCombined,
  Mail,
  Settings,
} from "lucide-react";

const navigation = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Projects",
    href: "/projects",
    icon: FolderKanban,
  },
  {
    label: "Members",
    href: "/members",
    icon: Users,
  },
  {
    label: "Invitations",
    href: "/invitations",
    icon: Mail,
    allowedRoles: ["owner", "admin"],
  },
  {
    label: "Analytics",
    href: "/analytics",
    icon: ChartNoAxesCombined,
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
  },
];

export default function NavLinks({ role }) {
  const pathname = usePathname();

  const visibleNavigation = navigation.filter((item) => {
    if (!item.allowedRoles) return true;

    return item.allowedRoles.includes(role);
  });

  return (
    <nav className="flex-1 space-y-1 px-3 py-4">
      <p className="mb-2 px-3 text-xs font-medium text-slate-500">
        Workspace
      </p>

      {visibleNavigation.map((item) => {
        const Icon = item.icon;

        const isActive =
          pathname === item.href ||
          pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`relative flex min-h-9 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${
              isActive
                ? "bg-slate-100 text-slate-900 before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-indigo-600"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Icon size={18} strokeWidth={1.7} className="shrink-0 text-current" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

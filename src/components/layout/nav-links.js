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
    <nav className="flex-1 space-y-1 px-3 py-5">
      <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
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
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Icon size={19} strokeWidth={1.8} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  FolderKanban,
  Users,
  ChartNoAxesCombined,
  Mail,
  ChevronUp,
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
    label: "Team",
    icon: Users,
    children: [
      {
        label: "Members",
        href: "/team/members",
        icon: Users,
      },
      {
        label: "Invitations",
        href: "/team/invitations",
        icon: Mail,
      },
    ],
  },
  {
    label: "Analytics",
    href: "/analytics",
    icon: ChartNoAxesCombined,
  },
];

export default function NavLinks() {
  const pathname = usePathname();

  const isTeamPage = pathname.startsWith("/team");

  const [teamOpen, setTeamOpen] = useState(isTeamPage);

  useEffect(() => {
    if (isTeamPage) {
      setTeamOpen(true);
    }
  }, [isTeamPage]);

  return (
    <nav className="flex-1 space-y-1 px-3 py-5">
      <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Workspace
      </p>

      {navigation.map((item) => {
        const Icon = item.icon;

        if (item.children) {
          return (
            <div key={item.label}>
              <button
  type="button"
  onClick={() => setTeamOpen((open) => !open)}
  aria-expanded={teamOpen}
  className={`flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
    isTeamPage
      ? "bg-indigo-50 text-indigo-700"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
  }`}
>
  <Icon size={19} strokeWidth={1.8} />
  {item.label}

  <ChevronUp
    size={15}
    className={`transition-transform duration-300 ease-in-out ${
      teamOpen ? "rotate-180" : "rotate-0"
    }`}
  />
</button>

              <div
                className={`grid transition-all duration-300 ease-in-out ${
                  teamOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="ml-5 mt-1 space-y-1 border-l border-slate-200 pl-3">
                    {item.children.map((child) => {
                      const ChildIcon = child.icon;

                      const childIsActive =
                        pathname === child.href ||
                        pathname.startsWith(`${child.href}/`);

                      return (
                        <Link
                          key={child.href}
                          href={child.href}
                          aria-current={
                            childIsActive ? "page" : undefined
                          }
                          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                            childIsActive
                              ? "bg-indigo-50 text-indigo-700"
                              : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                          }`}
                        >
                          <ChildIcon
                            size={17}
                            strokeWidth={1.8}
                          />
                          {child.label}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        }

        const isActive =
          pathname === item.href ||
          pathname.startsWith(`${item.href}/`);

        return (
          <Link
  key={item.href}
  href={item.href}
  onClick={() => setTeamOpen(false)}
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

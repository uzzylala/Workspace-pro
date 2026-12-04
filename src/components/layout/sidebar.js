
import Link from "next/link";
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  ChartNoAxesCombined,
  Settings,
  Plus,
  ChevronsUpDown,
  Layers,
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
    href: "/team",
    icon: Users,
  },
  {
    label: "Analytics",
    href: "/analytics",
    icon: ChartNoAxesCombined,
  },
];

export default function Sidebar() {
  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      {/* Brand */}
      <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
          <Layers size={21} />
        </div>

        <span className="text-lg font-bold tracking-tight text-slate-900">
          WorkSpace<span className="text-indigo-600">Pro</span>
        </span>
      </div>

      {/* Workspace selector */}
      <div className="border-b border-slate-200 p-4">
        <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
          <div className="flex items-center gap-3">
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

          <ChevronsUpDown size={16} className="text-slate-400" />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-5">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <Icon size={19} strokeWidth={1.8} />
              {item.label}
            </Link>
          );
        })}

        <div className="pt-8">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace tools
          </p>

          <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-500">
            <Settings size={19} strokeWidth={1.8} />
            Settings
          </div>
        </div>
      </nav>

      {/* Bottom section */}
      <div className="border-t border-slate-200 p-4">
        <div className="flex items-center justify-between rounded-lg px-2 py-2">
          <div className="flex items-center gap-3">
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
            </div>
          </div>

          <Plus size={17} className="text-slate-400" />
        </div>
      </div>
    </aside>
  );
}

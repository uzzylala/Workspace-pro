
import { Bell, Search, HelpCircle } from "lucide-react";

export default function Topbar() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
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

      <div className="ml-6 flex items-center gap-5">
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

        <div className="h-8 w-px bg-slate-200" />

        <span className="text-sm font-medium text-slate-700">
          My Workspace
        </span>
      </div>
    </header>
  );
}

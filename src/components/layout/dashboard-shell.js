import Sidebar from "./sidebar";
import Topbar from "./topbar";

export default function DashboardShell({ children }) {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar />

      <div className="flex h-screen min-w-0 flex-1 flex-col lg:ml-64">
        <Topbar />

        <main className="min-h-0 flex-1 overflow-y-auto p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

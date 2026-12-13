import { Suspense } from "react";

import DashboardShell from "@/components/layout/dashboard-shell";
import DueReminders from "@/components/dashboard/due-reminders";

export default function DashboardLayout({ children, modal }) {
  return (
    <>
      <Suspense
        fallback={
          <div className="h-screen bg-slate-50" />
        }
      >
        <DashboardShell>
          <Suspense fallback={null}>
            <DueReminders />
          </Suspense>
          {children}
        </DashboardShell>
      </Suspense>

      {modal}
    </>
  );
}

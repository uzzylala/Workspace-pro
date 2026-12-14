import { Suspense } from "react";

import DashboardShell from "@/components/layout/dashboard-shell";
import DueReminders from "@/components/dashboard/due-reminders";
import DashboardMotionProvider from "@/components/providers/dashboard-motion-provider";

export default function DashboardLayout({ children, modal }) {
  return (
    <DashboardMotionProvider>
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
    </DashboardMotionProvider>
  );
}

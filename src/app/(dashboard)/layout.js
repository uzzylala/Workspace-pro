import { Suspense } from "react";

import DashboardShell from "@/components/layout/dashboard-shell";

export default function DashboardLayout({ children, modal }) {
  return (
    <>
      <Suspense
        fallback={
          <div className="h-screen bg-slate-50" />
        }
      >
        <DashboardShell>{children}</DashboardShell>
      </Suspense>

      {modal}
    </>
  );
}

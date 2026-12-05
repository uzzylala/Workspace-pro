import DashboardShell from "@/components/layout/dashboard-shell";

export default function DashboardLayout({ children, modal }) {
  return (
    <>
      <DashboardShell>{children}</DashboardShell>
      {modal}
    </>
  );
}
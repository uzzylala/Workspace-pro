import { requireWorkspace } from "@/lib/auth/require-workspace";

export default async function WorkspaceTestPage() {
  const workspace = await requireWorkspace();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Workspace Test</h1>

      <pre className="rounded-lg bg-slate-900 p-4 text-sm text-white">
        {JSON.stringify(workspace, null, 2)}
      </pre>
    </div>
  );
}

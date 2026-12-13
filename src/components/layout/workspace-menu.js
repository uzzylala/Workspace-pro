import { connection } from "next/server";

import WorkspaceSwitcher from "./workspace-switcher";
import { getDefaultWorkspace } from "@/lib/auth/get-default-workspace";
import { getUserWorkspaces } from "@/lib/auth/get-user-workspaces";
import { getDownloadUrl } from "@/lib/storage/get-download-url";

export default async function WorkspaceMenu() {
  await connection();

  const [workspaces, active] = await Promise.all([
    getUserWorkspaces(),
    getDefaultWorkspace(),
  ]);

  const items = await Promise.all(
    workspaces.map(async (workspace) => ({
      id: String(workspace.id),
      name: workspace.name,
      role: workspace.role,
      logoUrl: workspace.logo_storage_key
        ? await getDownloadUrl(workspace.logo_storage_key).catch(() => null)
        : null,
    }))
  );

  const activeId = active ? String(active.id) : null;

  return <WorkspaceSwitcher key={activeId} workspaces={items} activeId={activeId} />;
}

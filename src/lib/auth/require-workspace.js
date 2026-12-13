import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getUserWorkspaces } from "./get-user-workspaces";

export async function requireWorkspace() {
  const workspaces = await getUserWorkspaces();

  if (workspaces.length === 0) {
    redirect("/welcome");
  }

  const cookieStore = await cookies();
  const activeWorkspaceId = cookieStore.get("active-workspace-id")?.value;

  if (activeWorkspaceId) {
    const selectedWorkspace = workspaces.find(
      (workspace) => String(workspace.id) === activeWorkspaceId
    );

    if (selectedWorkspace) {
      return selectedWorkspace;
    }

    // The previously selected workspace is no longer accessible.
    redirect(
      workspaces.length > 1 ? "/select-workspace" : "/dashboard"
    );
  }

  return workspaces[0];
}

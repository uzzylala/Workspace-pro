import { cookies } from "next/headers";

import { getUserWorkspaces } from "./get-user-workspaces";

export async function getDefaultWorkspace() {
  const workspaces = await getUserWorkspaces();

  // The user has no workspace memberships.
  if (workspaces.length === 0) {
    return null;
  }

  // Read the user's previously selected workspace.
  const cookieStore = await cookies();
  const activeWorkspaceId = cookieStore.get("active-workspace-id")?.value;

  // Make sure the selected workspace still belongs to the user.
  if (activeWorkspaceId) {
    const selectedWorkspace = workspaces.find(
      (workspace) => String(workspace.id) === activeWorkspaceId
    );

    if (selectedWorkspace) {
      return selectedWorkspace;
    }
  }

  // Fall back to the first available workspace.
  return workspaces[0];
}

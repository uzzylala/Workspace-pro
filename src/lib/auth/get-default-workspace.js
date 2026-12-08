import { getUserWorkspaces } from "./get-user-workspaces";

export async function getDefaultWorkspace() {
  const workspaces = await getUserWorkspaces();

  return workspaces[0] ?? null;
}

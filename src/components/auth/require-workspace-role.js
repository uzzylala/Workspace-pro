import { redirect } from "next/navigation";

import { requireWorkspace } from "./require-workspace";

export async function requireWorkspaceRole(allowedRoles) {
  const workspace = await requireWorkspace();

  if (!allowedRoles.includes(workspace.role)) {
    redirect("/dashboard?error=forbidden");
  }

  return workspace;
}
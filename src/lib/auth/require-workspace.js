import { redirect } from "next/navigation";

import { getDefaultWorkspace } from "./get-default-workspace";

export async function requireWorkspace() {
  const workspace = await getDefaultWorkspace();

  if (!workspace) {
    redirect("/dashboard");
  }

  return workspace;
}

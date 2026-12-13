import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getUserWorkspaces } from "@/lib/auth/get-user-workspaces";

export default async function WorkspaceEntryPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/sign-in");
  }

  const workspaces = await getUserWorkspaces();

  if (workspaces.length === 0) {
    redirect("/welcome");
  }

  if (workspaces.length === 1) {
    redirect("/dashboard");
  }

  redirect("/select-workspace");
}

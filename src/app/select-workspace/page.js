import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getUserWorkspaces } from "@/lib/auth/get-user-workspaces";
import { getDownloadUrl } from "@/lib/storage/get-download-url";
import { selectWorkspace } from "./actions";

export const metadata = {
  title: "Select Workspace | WorkSpace Pro",
};

export default async function SelectWorkspacePage() {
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

  const workspaceItems = await Promise.all(
    workspaces.map(async (workspace) => {
      let logoUrl = null;

      if (workspace.logo_storage_key) {
        try {
          logoUrl = await getDownloadUrl(workspace.logo_storage_key);
        } catch (error) {
          console.error("Workspace logo URL error:", error);
        }
      }

      return {
        ...workspace,
        logoUrl,
      };
    })
  );

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">
            W
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Select a workspace
          </h1>

          <p className="mt-3 text-sm text-slate-600">
            Choose the workspace you want to continue to.
          </p>
        </div>

        <div className="space-y-4">
          {workspaceItems.map((workspace) => (
            <div
              key={workspace.id}
              className="flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-4">
                {workspace.logoUrl ? (
                  <img
                    src={workspace.logoUrl}
                    alt=""
                    className="h-14 w-14 rounded-xl border border-slate-200 object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl font-bold text-blue-600">
                    {workspace.name.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0">
                  <h2 className="truncate font-semibold text-slate-900">
                    {workspace.name}
                  </h2>

                  <p className="mt-1 text-sm capitalize text-slate-500">
                    {workspace.role}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {workspace.member_count}{" "}
                    {workspace.member_count === 1 ? "member" : "members"}
                  </p>
                </div>
              </div>

              <form action={selectWorkspace}>
                <input
                  type="hidden"
                  name="workspaceId"
                  value={workspace.id}
                />

                <button
                  type="submit"
                  className="w-full rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
                >
                  Open workspace
                </button>
              </form>
            </div>
          ))}
        </div>

        {workspaces.length < 3 && (
          <div className="mt-8 text-center">
            <a href="/welcome?create=1"
              className="text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              + Create another workspace
            </a>
          </div>
        )}
      </div>
    </main>
  );
}

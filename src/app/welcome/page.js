import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getUserWorkspaces } from "@/lib/auth/get-user-workspaces";
import WelcomeForm from "@/components/auth/welcome-form";
import AccountHeader from "@/components/layout/account-header";
import { query } from "@/lib/db";
import { getDownloadUrl } from "@/lib/storage/get-download-url";

export const metadata = {
  title: "Create Your Workspace | WorkSpace Pro",
};

export default async function WelcomePage({ searchParams }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/sign-in");
  }

  const params = await searchParams;
  const createAnother = params?.create === "1";

  const workspaces = await getUserWorkspaces();

  let avatarUrl = user.image || null;

  try {
    const profileResult = await query(
      "SELECT avatar_storage_key FROM member_profiles WHERE user_id = $1 LIMIT 1",
      [user.id]
    );

    if (profileResult.rows[0]?.avatar_storage_key) {
      avatarUrl = await getDownloadUrl(profileResult.rows[0].avatar_storage_key);
    }
  } catch (error) {
    console.error("Failed to load account profile picture:", error);
  }

  if (workspaces.length > 0 && !createAnother) {
    redirect(
      workspaces.length === 1 ? "/dashboard" : "/select-workspace"
    );
  }

  if (workspaces.length >= 3) {
    redirect("/select-workspace");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <AccountHeader user={user} avatarUrl={avatarUrl} />
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-8">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">
            W
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {createAnother
              ? "Create another workspace"
              : "Welcome to WorkSpace Pro"}
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-600">
            {createAnother
              ? "Give your new workspace a name. You can manage it separately from your other workspaces."
              : "Let's get your workspace ready. Choose a name for your workspace to start managing projects, tasks, and collaborating with your team."}
          </p>
        </div>

        <WelcomeForm />

        <p className="mt-6 text-center text-xs text-slate-500">
          You can invite your teammates after creating your workspace.
        </p>
      </div>
      </main>
    </div>
  );
}
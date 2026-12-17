import { redirect } from "next/navigation";
import Link from "next/link";

import AccountHeader from "@/components/layout/account-header";
import MemberProfileForm from "@/components/members/member-profile-form";
import ChangePasswordForm from "@/components/settings/change-password-form";
import DeleteAccountForm from "@/components/settings/delete-account-form";

import { getCurrentUser } from "@/lib/auth/get-current-user";
import { query } from "@/lib/db";
import { getDownloadUrl } from "@/lib/storage/get-download-url";
import { getUserWorkspaces } from "@/lib/auth/get-user-workspaces";

export const metadata = {
  title: "Your Profile | WorkSpace Pro",
};

export default async function AccountProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/sign-in");
  }

  const workspaces = await getUserWorkspaces();

  const result = await query(
    `
      SELECT bio, avatar_storage_key
      FROM member_profiles
      WHERE user_id = $1
      LIMIT 1
    `,
    [user.id]
  );

  const profile = result.rows[0] ?? {};
  let avatarUrl = user.image || null;

  if (profile.avatar_storage_key) {
    try {
      avatarUrl = await getDownloadUrl(profile.avatar_storage_key);
    } catch (error) {
      console.error("Failed to load account profile picture:", error);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <AccountHeader user={user} avatarUrl={avatarUrl} />

      <main className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6 lg:py-10">
        <div>
          <Link
            href={workspaces.length > 0 ? "/dashboard" : "/welcome"}
            className="text-sm font-medium text-slate-500 transition hover:text-indigo-600"
          >
            ← {workspaces.length > 0 ? "Back to workspace" : "Create a workspace"}
          </Link>
          <h1 className="mt-4 text-2xl font-semibold text-slate-900">Your Profile</h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage your personal information, security, and account.
          </p>
        </div>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900">Personal information</h2>
            <p className="mt-1 text-sm text-slate-500">
              Your account details are available across your WorkSpace Pro workspaces.
            </p>
          </div>

          <div className="mb-6 flex flex-col gap-1 border-b border-slate-100 pb-5">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-400">Email address</span>
            <span className="text-sm font-medium text-slate-800">{user.email}</span>
          </div>

          <MemberProfileForm
            userId={user.id}
            name={user.name || ""}
            bio={profile.bio || ""}
            avatarUrl={avatarUrl}
          />
        </section>

        <ChangePasswordForm />
        <DeleteAccountForm />
      </main>
    </div>
  );
}
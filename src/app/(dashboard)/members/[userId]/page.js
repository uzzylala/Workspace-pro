import { notFound } from "next/navigation";
import Link from "next/link";

import { getMemberTaskStats } from "@/lib/auth/get-member-task-stats";
import { getWorkspaceMemberProfile } from "@/lib/auth/get-workspace-member-profile";
import { getDownloadUrl } from "@/lib/storage/get-download-url";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import MemberProfileForm from "@/components/members/member-profile-form";
import ChangePasswordForm from "@/components/settings/change-password-form";

export default async function MemberProfilePage({ params }) {
  const { userId } = await params;
  const currentUser = await getCurrentUser();
  const member = await getWorkspaceMemberProfile(userId);

  if (!member) {
    notFound();
  }

  const taskStats = await getMemberTaskStats(userId);

  let avatarUrl = member.image || null;

  if (member.avatar_storage_key) {
    try {
      avatarUrl = await getDownloadUrl(member.avatar_storage_key);
    } catch (error) {
      console.error("Failed to load member avatar:", error);
    }
  }

  const joinedDate = new Date(member.joined_at).toLocaleDateString(
    "en-GB",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  const initials = member.name
    ? member.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <Link
          href="/members"
          className="text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          ← Back to Members
        </Link>

        <h1 className="mt-4 text-2xl font-semibold text-slate-900">
          Member Profile
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          View workspace member information.
        </p>
      </div>

      {/* Member Information */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={member.name}
              className="h-24 w-24 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-slate-100 text-2xl font-semibold text-slate-600">
              {initials}
            </div>
          )}

          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              {member.name}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {member.email}
            </p>

            <span className="mt-3 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-700">
              {member.role}
            </span>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6">
          <h3 className="font-semibold text-slate-900">
            About me
          </h3>

          <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
            {member.bio || "This member hasn't added a description yet."}
          </p>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-6">
          <h3 className="font-semibold text-slate-900">
            Workspace Information
          </h3>

          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Workspace role</span>
              <span className="font-medium capitalize text-slate-900">
                {member.role}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Date joined</span>
              <span className="font-medium text-slate-900">
                {joinedDate}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile - Only visible to the profile owner */}
      {currentUser?.id === member.user_id && (
        <MemberProfileForm
          userId={member.user_id}
          name={member.name}
          bio={member.bio}
        />
      )}

      {/* Account Security - Only visible on your own profile */}
      {currentUser?.id === member.user_id && <ChangePasswordForm />}

      {/* Task Statistics */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-semibold text-slate-900">
          Task Statistics
        </h2>

        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            {
              label: "Assigned Tasks",
              value: taskStats.total_tasks,
            },
            {
              label: "Pending",
              value: taskStats.pending_tasks,
            },
            {
              label: "In Progress",
              value: taskStats.in_progress_tasks,
            },
            {
              label: "Completed",
              value: taskStats.completed_tasks,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg bg-slate-50 p-4"
            >
              <p className="text-sm text-slate-500">
                {stat.label}
              </p>

              <p className="mt-2 text-2xl font-semibold text-slate-900">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
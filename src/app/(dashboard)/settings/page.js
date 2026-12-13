import { connection } from "next/server";

import { requireWorkspace } from "@/lib/auth/require-workspace";
import { getDownloadUrl } from "@/lib/storage/get-download-url";

import WorkspaceNameForm from "@/components/settings/workspace-name-form";
import DangerZone from "@/components/settings/danger-zone";
import ChangePasswordForm from "@/components/settings/change-password-form";
import DeleteAccountForm from "@/components/settings/delete-account-form";

export default async function SettingsPage() {
  await connection();

  const workspace = await requireWorkspace();

  let logoUrl = null;

  if (workspace.logo_storage_key) {
    try {
      logoUrl = await getDownloadUrl(workspace.logo_storage_key);
    } catch (error) {
      console.error("Failed to generate workspace logo URL:", error);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">
          Workspace Settings
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Manage your workspace information and preferences.
        </p>
      </div>

      {/* General Settings */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">
          General Information
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Manage your workspace name, logo, and basic information.
        </p>

        <div className="mt-6 space-y-6">
          {workspace.role === "owner" ? (
            <WorkspaceNameForm
              workspace={workspace}
              initialLogoUrl={logoUrl}
            />
          ) : (
            <>
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Workspace Name
                </p>

                <p className="mt-1 font-medium text-slate-900">
                  {workspace.name}
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-slate-500">
                  Workspace Logo
                </p>

                <div className="mt-2">
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt={`${workspace.name} logo`}
                      className="h-20 w-20 rounded-xl border border-slate-200 object-contain"
                    />
                  ) : (
                    <p className="text-sm text-slate-500">
                      No workspace logo has been uploaded.
                    </p>
                  )}
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Only the workspace owner can change workspace branding.
                </p>
              </div>
            </>
          )}

          <div>
            <p className="text-sm font-medium text-slate-500">
              Workspace ID
            </p>

            <p className="mt-1 break-all text-sm text-slate-700">
              {workspace.id}
            </p>
          </div>

          <div>
            <p className="text-sm font-medium text-slate-500">
              Your Role
            </p>

            <p className="mt-1 capitalize text-slate-900">
              {workspace.role}
            </p>
          </div>

          <div>
            <p className="text-sm font-medium text-slate-500">
              Workspace Members
            </p>

            <p className="mt-1 text-slate-900">
              {workspace.member_count}
            </p>
          </div>

          <div>
            <p className="text-sm font-medium text-slate-500">
              Created On
            </p>

            <p className="mt-1 text-slate-900">
              {new Date(workspace.created_at).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        </div>
      </section>

      <ChangePasswordForm />

      <DeleteAccountForm />

      <DangerZone
        key={workspace.id}
        workspaceId={String(workspace.id)}
        workspaceName={workspace.name}
        role={workspace.role}
      />
    </div>
  );
}

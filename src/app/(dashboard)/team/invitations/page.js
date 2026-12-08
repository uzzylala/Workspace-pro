import { getWorkspaceInvitations } from "@/lib/auth/get-workspace-invitations";

export default async function InvitationsPage() {
  const invitations = await getWorkspaceInvitations();

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Workspace Invitations</h1>
        <p className="text-sm text-gray-500">
          Manage invitations sent to people to join your workspace.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-medium">All Invitations</h2>

        {invitations.length === 0 ? (
          <p className="text-sm text-gray-500">
            No invitations have been created yet.
          </p>
        ) : (
          <div className="space-y-4">
            {invitations.map((invitation) => (
              <div
                key={invitation.id}
                className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4 last:border-0"
              >
                <div>
                  <p className="font-medium">{invitation.email}</p>
                  <p className="text-sm text-gray-500">
                    Role: {invitation.role}
                  </p>
                  <p className="text-sm text-gray-500">
                    Invited by: {invitation.invited_by_email}
                  </p>
                </div>

                <div className="text-sm">
                  <p className="font-medium">{invitation.status}</p>
                  <p className="text-gray-500">
                    Expires:{" "}
                    {new Date(invitation.expires_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
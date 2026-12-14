import Link from "next/link";

import { getWorkspaceInvitations } from "@/lib/auth/get-workspace-invitations";
import InvitationForm from "@/components/team/invitation-form";
import RevokeInvitationButton from "@/components/team/revoke-invitation-button";
import RetryInvitationEmailButton from "@/components/team/retry-invitation-email-button";

export default async function InvitationsPage({ searchParams }) {
  const params = await searchParams;
  const {
    invitations,
    currentPage,
    totalPages,
    totalInvitations,
  } = await getWorkspaceInvitations(Number(params?.page) || 1);

  const statusStyles = {
    Pending: "bg-amber-100 text-amber-700",
    Accepted: "bg-green-100 text-green-700",
    Revoked: "bg-red-100 text-red-700",
    Expired: "bg-slate-100 text-slate-600",
  };

  const emailStatusStyles = {
    pending: "bg-slate-100 text-slate-600",
    sending: "bg-amber-100 text-amber-700",
    sent: "bg-green-100 text-green-700",
    failed: "bg-red-100 text-red-700",
  };

  const emailStatusLabels = {
    pending: "Not sent",
    sending: "Sending",
    sent: "Sent",
    failed: "Failed",
  };

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">
          Workspace Invitations
        </h1>
        <p className="text-sm text-gray-500">
          Manage invitations sent to people to join your workspace.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-medium">
          Invite a team member
        </h2>

        <InvitationForm />
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 p-6">
          <h2 className="text-lg font-medium">All Invitations</h2>
        </div>

        {invitations.length === 0 ? (
          <p className="p-6 text-sm text-gray-500">
            No invitations have been created yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-6 py-4 font-medium">Email</th>
                  <th className="px-6 py-4 font-medium">Role</th>
                  <th className="px-6 py-4 font-medium">Invited by</th>
                  <th className="px-6 py-4 font-medium">Invitation status</th>
                  <th className="px-6 py-4 font-medium">Email delivery</th>
                  <th className="px-6 py-4 font-medium">Expires at</th>
                  <th className="px-6 py-4 font-medium">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {invitations.map((invitation) => {
                  const canRetry =
                    invitation.status === "Pending" &&
                    ["pending", "failed"].includes(invitation.email_status);

                  return (
                    <tr key={invitation.id}>
                      <td className="whitespace-nowrap px-6 py-4 font-medium">
                        {invitation.email}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 capitalize">
                        {invitation.role}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4">
                        {invitation.invited_by_label}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                            statusStyles[invitation.status]
                          }`}
                        >
                          {invitation.status}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="flex flex-col items-start gap-1">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                              emailStatusStyles[invitation.email_status] ??
                              emailStatusStyles.pending
                            }`}
                          >
                            {emailStatusLabels[invitation.email_status] ??
                              "Unknown"}
                          </span>
                          <span className="text-xs text-gray-400">
                            {invitation.email_attempts}{" "}
                            {invitation.email_attempts === 1
                              ? "attempt"
                              : "attempts"}
                          </span>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4">
                        {new Date(invitation.expires_at).toLocaleDateString()}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="flex items-center gap-3">
                          {canRetry && (
                            <RetryInvitationEmailButton
                              invitationId={invitation.id}
                            />
                          )}

                          {invitation.status === "Pending" ? (
                            <RevokeInvitationButton
                              invitationId={invitation.id}
                            />
                          ) : (
                            !canRetry && (
                              <span className="text-gray-400">—</span>
                            )
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 px-6 py-4">
          <p className="text-sm text-gray-500">
            Showing {invitations.length} of {totalInvitations} invitations
          </p>

          <div className="flex items-center gap-2">
            {currentPage > 1 ? (
              <Link
                href={`/invitations?page=${currentPage - 1}`}
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm hover:bg-gray-50"
              >
                Previous
              </Link>
            ) : (
              <span className="cursor-not-allowed rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-400">
                Previous
              </span>
            )}

            <span className="px-2 text-sm text-gray-600">
              Page {currentPage} of {totalPages || 1}
            </span>

            {currentPage < totalPages ? (
              <Link
                href={`/invitations?page=${currentPage + 1}`}
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm hover:bg-gray-50"
              >
                Next
              </Link>
            ) : (
              <span className="cursor-not-allowed rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-400">
                Next
              </span>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

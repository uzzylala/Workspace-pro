import Link from "next/link";

import AcceptInvitationButton from "@/components/team/accept-invitation-button";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/get-current-user";

export default async function InvitationPage({ params }) {
  const { token } = await params;

  if (!/^[a-f0-9]{64}$/i.test(token)) {
    return <InvitationMessage message="This invitation link is invalid." />;
  }

  const result = await query(
    `
      SELECT
        wi.email,
        wi.role,
        wi.workspace_id,
        wi.expires_at,
        wi.accepted_at,
        wi.revoked_at,
        w.name AS workspace_name
      FROM workspace_invitations wi
      JOIN workspaces w ON w.id = wi.workspace_id
      WHERE wi.token = $1
      LIMIT 1
    `,
    [token]
  );

  if (result.rows.length === 0) {
    return <InvitationMessage message="This invitation could not be found." />;
  }

  const invitation = result.rows[0];
  const user = await getCurrentUser();
  const emailMatches =
    user?.email?.trim().toLowerCase() === invitation.email.trim().toLowerCase();

  if (invitation.revoked_at) {
    return <InvitationMessage message="This invitation has been revoked." />;
  }

  if (!invitation.accepted_at && new Date(invitation.expires_at) <= new Date()) {
    return <InvitationMessage message="This invitation has expired." />;
  }

  const returnTo = `/invitations/${token}`;
  const signInUrl = `/auth/sign-in?returnTo=${encodeURIComponent(returnTo)}`;
  const signUpUrl = `/auth/sign-up?returnTo=${encodeURIComponent(returnTo)}`;

  if (invitation.accepted_at && !user) {
    return (
      <InvitationMessage
        message="This invitation has already been accepted. Sign in with the invited email address to continue to the workspace."
        signInUrl={signInUrl}
      />
    );
  }

  if (invitation.accepted_at && user && !emailMatches) {
    return (
      <InvitationMessage
        message={`This invitation was accepted by the account associated with ${invitation.email}. Sign in with that email address to continue.`}
      />
    );
  }

  if (user && emailMatches) {
    return <AcceptInvitationButton token={token} />;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Workspace invitation</h1>
          <p className="mt-2 text-sm text-slate-500">
            You&apos;ve been invited to join a workspace on WorkSpace Pro.
          </p>
        </div>

        <div className="space-y-4 rounded-xl bg-slate-50 p-5">
          <div>
            <p className="text-xs font-medium text-slate-500">Workspace</p>
            <p className="mt-1 font-semibold text-slate-900">{invitation.workspace_name}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Invited email</p>
            <p className="mt-1 font-semibold text-slate-900">{invitation.email}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Assigned role</p>
            <p className="mt-1 font-semibold capitalize text-slate-900">{invitation.role}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Expires</p>
            <p className="mt-1 text-sm text-slate-700">
              {new Date(invitation.expires_at).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="mt-6">
          {!user ? (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Sign in or create an account using the email address this invitation was sent to.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href={signInUrl} className="rounded-lg bg-blue-600 px-5 py-3 text-center text-sm font-medium text-white hover:bg-blue-700">
                  Sign in
                </Link>
                {!invitation.accepted_at && (
                  <Link href={signUpUrl} className="rounded-lg border border-gray-300 px-5 py-3 text-center text-sm font-medium hover:bg-gray-50">
                    Create account
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <p className="text-sm text-red-600">
              You&apos;re signed in with a different email address. Sign out and sign in using {invitation.email} to continue.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

function InvitationMessage({ message, signInUrl = "/auth/sign-in" }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">Invitation unavailable</h1>
        <p className="mt-3 text-sm text-slate-600">{message}</p>
        <Link href={signInUrl} className="mt-6 inline-block rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700">
          Go to sign in
        </Link>
      </div>
    </main>
  );
}
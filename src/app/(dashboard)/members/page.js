import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { Eye } from "lucide-react";

import { getWorkspaceMembers } from "@/lib/auth/get-workspace-members";
import MemberRoleSelect from "@/components/team/member-role-select";
import RemoveMemberButton from "@/components/team/remove-member-button";
import MemberFilters from "@/components/team/member-filters";
import InlineSpinner from "@/components/ui/inline-spinner";

async function MembersContent({ searchParams }) {
  await connection();

  const params = await searchParams;
  const page = Number(params?.page) || 1;
  const search = params?.search || "";
  const role = params?.role || "all";

  const {
    members,
    currentPage,
    totalPages,
    totalMembers,
    currentUserRole,
    searchTerm,
    roleFilter,
  } = await getWorkspaceMembers(page, search, role);

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">
          Team members
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Manage and view the people in your workspace.
        </p>
      </div>

      <MemberFilters
        searchTerm={searchTerm}
        roleFilter={roleFilter}
      />

      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-semibold text-slate-900">
            All Members ({totalMembers})
          </h2>
        </div>

        {members.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-slate-500">
            No team members found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-medium">
                    Member
                  </th>

                  <th className="px-6 py-4 font-medium">
                    Role
                  </th>

                  <th className="px-6 py-4 font-medium">
                    Date Joined
                  </th>

                  {["owner", "admin"].includes(currentUserRole) && (
                    <th className="px-6 py-4 font-medium">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {members.map((member) => (
                  <tr key={member.user_id}>
                    <td className="px-6 py-4">
                      <Link
                        href={`/members/${member.user_id}`}
                        className="font-medium text-slate-900 hover:text-blue-600 hover:underline"
                      >
                        {member.name}
                      </Link>

                      <p className="mt-1 text-slate-500">
                        {member.email}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-700">
                        {member.role}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-slate-500">
                      {new Date(
                        member.joined_at
                      ).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    {["owner", "admin"].includes(currentUserRole) && (
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          {member.role !== "owner" &&
                            currentUserRole === "owner" && (
                              <MemberRoleSelect member={member} />
                            )}

                          <Link
                            href={`/members/${member.user_id}`}
                            title={`View ${member.name}'s profile`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                          >
                            <Eye size={15} aria-hidden="true" />
                            <span>View profile</span>
                          </Link>

                          {(currentUserRole === "owner" ||
                            member.role === "member") &&
                            member.role !== "owner" && (
                              <RemoveMemberButton member={member} />
                            )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4">
            <p className="text-sm text-slate-500">
              Page {currentPage} of {totalPages}
            </p>

            <div className="flex gap-2">
              {currentPage > 1 && (
                <Link
                  href={`/members?page=${currentPage - 1}&search=${encodeURIComponent(searchTerm)}&role=${roleFilter}`}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Previous
                </Link>
              )}

              {currentPage < totalPages && (
                <Link
                  href={`/members?page=${currentPage + 1}&search=${encodeURIComponent(searchTerm)}&role=${roleFilter}`}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Next
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TeamMembersPage({ searchParams }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl py-10 text-center text-sm text-slate-500">
          <span className="inline-flex items-center gap-2"><InlineSpinner />Loading members</span>
        </div>
      }
    >
      <MembersContent searchParams={searchParams} />
    </Suspense>
  );
}

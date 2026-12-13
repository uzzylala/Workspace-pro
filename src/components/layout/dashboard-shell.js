import { connection } from "next/server";

import Sidebar from "./sidebar";
import Topbar from "./topbar";

import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getDefaultWorkspace } from "@/lib/auth/get-default-workspace";
import { query } from "@/lib/db";
import { getDownloadUrl } from "@/lib/storage/get-download-url";

export default async function DashboardShell({ children }) {
  await connection();

  const [user, workspace] = await Promise.all([
    getCurrentUser(),
    getDefaultWorkspace(),
  ]);

  let avatarUrl = user?.image || null;

  if (user?.id) {
    try {
      const result = await query(
        `SELECT avatar_storage_key
         FROM member_profiles
         WHERE user_id = $1
         LIMIT 1`,
        [user.id]
      );

      const avatarStorageKey = result.rows[0]?.avatar_storage_key;

      if (avatarStorageKey) {
        avatarUrl = await getDownloadUrl(avatarStorageKey);
      }
    } catch (error) {
      console.error("Failed to load topbar profile picture:", error);
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar />

      <div className="flex h-screen min-w-0 flex-1 flex-col lg:ml-64">
        <Topbar
          user={user}
          workspace={workspace}
          avatarUrl={avatarUrl}
        />

        <main className="min-h-0 flex-1 overflow-y-auto p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

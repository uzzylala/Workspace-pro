import { connection } from "next/server";
import Link from "next/link";

import NotificationList from "@/components/notifications/notification-list";

import { getCurrentUser } from "@/lib/auth/get-current-user";
import { requireWorkspace } from "@/lib/auth/require-workspace";
import { getNotifications } from "@/lib/notifications/get-notifications";
import { formatRelativeTime } from "@/lib/activity/format-relative-time";

export default async function NotificationsPage() {
  await connection();

  const currentUser = await getCurrentUser();
  const workspace = await requireWorkspace();

  const { notifications, unreadCount } = await getNotifications(
    currentUser.id,
    workspace.id
  );

  return (
  <div className="mx-auto max-w-7xl space-y-8">
    {/* Page heading */}
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">
        Notifications
      </h1>

      <p className="mt-2 text-sm text-slate-500">
        Stay updated on what's happening in your workspace.
      </p>
    </div>

    <NotificationList
      initialNotifications={notifications}
      initialUnreadCount={unreadCount}
    />
  </div>
);
}
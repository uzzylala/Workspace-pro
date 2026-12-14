"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { markNotificationAsRead } from "@/app/(dashboard)/notifications/actions";
import { formatRelativeTime } from "@/lib/activity/format-relative-time";

export default function NotificationList({
  initialNotifications,
  initialUnreadCount,
}) {
  const router = useRouter();

  const [notifications, setNotifications] = useState(initialNotifications);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleNotificationClick(notification) {
    if (!notification.link) return;

    if (notification.read_at) {
      router.push(notification.link);
      return;
    }

    setError("");

    startTransition(async () => {
      const result = await markNotificationAsRead(
        String(notification.id)
      );

      if (!result.success) {
        setError(result.message || "Could not update notification.");
        return;
      }

      setNotifications((current) =>
        current.map((item) =>
          item.id === notification.id
            ? { ...item, read_at: new Date().toISOString() }
            : item
        )
      );

      setUnreadCount((current) => Math.max(0, current - 1));

      router.push(notification.link);
    });
  }

  return (
    <div className="space-y-8">
      {/* Unread summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Unread notifications
        </p>

        <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">
          {unreadCount}
        </p>
      </div>

      {/* Notification list */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-100 pb-5 dark:border-slate-800">
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Recent notifications
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Your latest workspace updates.
          </p>
        </div>

        {notifications.length === 0 ? (
          <div className="flex min-h-60 flex-col items-center justify-center text-center">
            <p className="font-medium text-slate-700 dark:text-slate-200">
              You're all caught up
            </p>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              New notifications will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {notifications.map((notification) => (
              <button
                key={notification.id}
                type="button"
                onClick={() => handleNotificationClick(notification)}
                disabled={!notification.link || isPending}
                className={`flex w-full flex-col gap-3 px-3 py-5 text-left transition hover:bg-slate-50 disabled:cursor-default dark:hover:bg-slate-800/70 sm:flex-row sm:items-center sm:justify-between ${
                  notification.read_at ? "" : "bg-slate-50/70 dark:bg-indigo-950/35"
                }`}
              >
                <div className="flex min-w-0 items-start gap-3">
                  {!notification.read_at && (
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-blue-600 dark:bg-indigo-400" />
                  )}

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {notification.title}
                    </p>

                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      {notification.message}
                    </p>

                    {notification.actor_name && (
                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        By {notification.actor_name}
                      </p>
                    )}
                  </div>
                </div>

                <time
                  dateTime={new Date(notification.created_at).toISOString()}
                  className="shrink-0 text-xs text-slate-400 dark:text-slate-500"
                  suppressHydrationWarning
                >
                  {formatRelativeTime(notification.created_at)}
                </time>
              </button>
            ))}
          </div>
        )}

        {error && (
          <p className="mt-4 text-sm text-red-600 dark:text-red-400" role="alert">
            {error}
          </p>
        )}
      </section>
    </div>
  );
}
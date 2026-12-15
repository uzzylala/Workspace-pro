"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bell, Loader2 } from "lucide-react";

import {
  getTopbarNotifications,
  markNotificationAsRead,
} from "@/app/(dashboard)/notifications/actions";

import { formatRelativeTime } from "@/lib/activity/format-relative-time";

export default function NotificationBell() {
  const router = useRouter();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let active = true;

    async function fetchNotifications() {
      const result = await getTopbarNotifications();

      if (!active) return;

      if (result.success) {
        setNotifications(result.notifications);
        setUnreadCount(result.unreadCount);
      }
    }

    fetchNotifications();

    const interval = setInterval(fetchNotifications, 30000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  function handleNotificationClick(notification) {
    if (!notification.link || isPending) return;

    setError("");

    const wasUnread = !notification.read_at;
    const previousNotifications = notifications;
    const previousUnreadCount = unreadCount;
    const optimisticReadAt = new Date().toISOString();

    if (wasUnread) {
      setNotifications((current) =>
        current.map((item) =>
          item.id === notification.id
            ? { ...item, read_at: optimisticReadAt }
            : item
        )
      );
      setUnreadCount((current) => Math.max(0, current - 1));
    }

    setIsOpen(false);
    router.push(notification.link);

    if (!wasUnread) return;

    startTransition(async () => {
      const result = await markNotificationAsRead(
        String(notification.id)
      );

      if (!result.success) {
        setNotifications(previousNotifications);
        setUnreadCount(previousUnreadCount);
        setError(result.message || "Could not update notification.");
      }
    });
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
        className="relative text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
      >
        <Bell size={20} />

        {unreadCount > 0 && (
          <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />

          <div className="motion-pop-in fixed right-4 top-20 z-50 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg shadow-slate-900/10 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Notifications
                </h2>

                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {unreadCount} unread
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  router.push("/notifications");
                }}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                See all
              </button>
            </div>

            <div className="relative max-h-96 overflow-y-auto">
              {isPending && (
                <div
                  role="status"
                  aria-live="polite"
                  className="sticky top-0 z-10 flex items-center justify-center gap-2 border-b border-slate-100 bg-white/90 px-4 py-2 text-xs font-medium text-slate-600 backdrop-blur-[1px] dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-300"
                >
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-600 dark:text-indigo-400" />
                  <span>Opening notification</span>
                </div>
              )}
              {notifications.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <Bell
                    size={25}
                    className="mx-auto text-slate-300 dark:text-slate-600"
                  />

                  <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
                    All caught up
                  </p>

                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    New notifications will appear here.
                  </p>
                </div>
              ) : (
                notifications.slice(0, 6).map((notification) => (
                  <button
                    key={notification.id}
                    type="button"
                    onClick={() => handleNotificationClick(notification)}
                    disabled={!notification.link || isPending}
                    className={`flex w-full gap-3 border-b border-slate-100 px-4 py-3 text-left transition hover:bg-slate-50 disabled:cursor-default dark:border-slate-800 dark:hover:bg-slate-800/70 ${
                      notification.read_at
                        ? "bg-white dark:bg-slate-900"
                        : "bg-indigo-50/50 dark:bg-indigo-950/40"
                    }`}
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        notification.read_at
                          ? "bg-transparent"
                          : "bg-indigo-600 dark:bg-indigo-400"
                      }`}
                    />

                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {notification.title}
                      </span>

                      <span className="mt-1 block text-xs leading-5 text-slate-600 dark:text-slate-300">
                        {notification.message}
                      </span>

                      <span className="mt-2 block text-[11px] text-slate-400 dark:text-slate-500">
                        {formatRelativeTime(notification.created_at)}
                      </span>
                    </span>
                  </button>
                ))
              )}
            </div>

            {error && (
              <p className="border-t border-slate-100 px-4 py-2 text-xs text-red-600 dark:border-slate-800 dark:text-red-400">
                {error}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

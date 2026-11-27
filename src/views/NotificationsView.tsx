import React from "react";
import {
  ArrowLeftRight,
  Bell,
  Gavel,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "../components/AppShell";
import { useFinCore } from "../context/FinCoreContext";
import type { NotificationItem } from "../types";

function CategoryIcon({ category }: { category: NotificationItem["category"] }) {
  if (category === "risk") {
    return <ShieldAlert className="w-5 h-5 text-error shrink-0 mt-0.5" aria-hidden="true" />;
  }
  if (category === "approval") {
    return <ShieldCheck className="w-5 h-5 text-warning shrink-0 mt-0.5" aria-hidden="true" />;
  }
  if (category === "recon") {
    return <ArrowLeftRight className="w-5 h-5 text-teal shrink-0 mt-0.5" aria-hidden="true" />;
  }
  if (category === "dispute") {
    return <Gavel className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />;
  }
  return <Bell className="w-5 h-5 text-ink-muted shrink-0 mt-0.5" aria-hidden="true" />;
}

export function NotificationsView() {
  const {
    notifications,
    unreadNotificationsCount,
    markAllNotificationsRead,
    markNotificationRead,
    navigate,
  } = useFinCore();

  const handleOpenNotification = (item: NotificationItem) => {
    markNotificationRead(item.id);
    navigate(item.targetScreen, item.targetId);
  };

  return (
    <AppShell
      breadcrumbParent="FinCore"
      breadcrumbCurrent="Notifications"
      pageTitle="Notifications Center"
      topbarRight={
        <button
          type="button"
          onClick={markAllNotificationsRead}
          disabled={unreadNotificationsCount === 0}
          className="px-3.5 py-2 rounded-lg bg-surface-card text-ink border border-border hover:bg-surface-low text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors disabled:opacity-50"
        >
          Mark all read
        </button>
      }
    >
      <main className="flex-1 p-4 sm:p-6 max-w-4xl w-full mx-auto flex flex-col gap-3">
        <div className="flex items-center justify-between text-[12px] text-ink-muted px-1">
          <span>
            {unreadNotificationsCount > 0
              ? `${unreadNotificationsCount} unread operational alert(s)`
              : "All operational alerts reviewed"}
          </span>
          <span className="font-mono">Click any item to open case</span>
        </div>

        {notifications.map((item) => {
          const borderClass = item.unread
            ? item.category === "risk"
              ? "border-error/45 bg-surface-card"
              : "border-primary/40 bg-surface-card"
            : "border-border bg-surface-card/80 opacity-85";

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleOpenNotification(item)}
              className={`w-full text-left rounded-xl border p-4 flex items-start justify-between gap-4 hover:bg-surface-low transition-colors ${borderClass}`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <CategoryIcon category={item.category} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-[14px] font-semibold text-ink truncate">
                      {item.title}
                    </p>
                    {item.unread && (
                      <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                    )}
                  </div>
                  <p className="text-[13px] text-ink-muted mt-0.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
              <span className="font-mono text-[12px] text-ink-muted shrink-0 tabular-nums">
                {item.timeAgo}
              </span>
            </button>
          );
        })}
      </main>
    </AppShell>
  );
}

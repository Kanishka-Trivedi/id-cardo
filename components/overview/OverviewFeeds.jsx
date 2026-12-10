"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "@/components/ui/icons";

const LEVEL_DOT = {
  danger: "bg-[var(--destructive)]",
  warning: "bg-[var(--warning)]",
  success: "bg-[var(--success)]",
  neutral: "bg-[var(--muted-foreground)]",
};

/**
 * Dedicated Alerts & Notifications card linking directly to actionable queues.
 */
export function AlertsNotificationsPanel({
  title = "Alerts & Notifications",
  items = [],
  emptyLabel = "No active alerts or pending system notices.",
  viewAllHref,
  viewAllLabel = "View all",
}) {
  return (
    <section className="bg-[var(--shell-panel)] border border-[var(--shell-line)] rounded-[var(--radius-inset)] p-4 sm:p-5 flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-sm font-semibold text-[var(--foreground)] truncate">
            {title}
          </h2>
          {items.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[var(--shell-tint)] border border-[var(--shell-line)] text-[11px] font-medium text-[var(--foreground)] tabular-nums">
              {items.length}
            </span>
          )}
        </div>
        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="text-xs font-medium text-[var(--foreground)] hover:underline shrink-0"
          >
            {viewAllLabel} →
          </Link>
        )}
      </div>

      {items.length === 0 ? (
        <div className="py-6 text-center text-xs text-[var(--muted-foreground)]">
          {emptyLabel}
        </div>
      ) : (
        <div className="divide-y divide-[var(--shell-line)]">
          {items.map((item, idx) => {
            const inner = (
              <div className="py-2.5 flex items-start justify-between gap-3 text-xs">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                      LEVEL_DOT[item.level || "warning"]
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="font-medium text-[var(--foreground)] truncate">
                      {item.title}
                    </div>
                    {item.description && (
                      <div className="text-[11px] text-[var(--muted-foreground)] mt-0.5 line-clamp-2">
                        {item.description}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 text-[11px] text-[var(--muted-foreground)]">
                  {item.time && <span>{item.time}</span>}
                  {item.href && <ChevronRight className="w-3.5 h-3.5" />}
                </div>
              </div>
            );

            return item.href ? (
              <Link
                key={item.id || idx}
                href={item.href}
                className="block hover:bg-[var(--shell-tint)] -mx-2 px-2 rounded-lg transition-colors"
              >
                {inner}
              </Link>
            ) : (
              <div key={item.id || idx}>{inner}</div>
            );
          })}
        </div>
      )}
    </section>
  );
}

/**
 * Pending Tasks & Action Items card with clear direct actions.
 */
export function PendingTasksPanel({
  title = "Pending Tasks & Action Items",
  tasks = [],
  emptyLabel = "All assigned tasks are up to date.",
}) {
  return (
    <section className="bg-[var(--shell-panel)] border border-[var(--shell-line)] rounded-[var(--radius-inset)] p-4 sm:p-5 flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-[var(--foreground)] truncate">
          {title}
        </h2>
        <span className="text-xs text-[var(--muted-foreground)] tabular-nums">
          {tasks.length} open
        </span>
      </div>

      {tasks.length === 0 ? (
        <div className="py-6 text-center text-xs text-[var(--muted-foreground)]">
          {emptyLabel}
        </div>
      ) : (
        <div className="divide-y divide-[var(--shell-line)]">
          {tasks.map((task, idx) => (
            <div
              key={task.id || idx}
              className="py-2.5 flex items-center justify-between gap-3 text-xs"
            >
              <div className="min-w-0">
                <div className="font-medium text-[var(--foreground)] truncate">
                  {task.title}
                </div>
                {task.meta && (
                  <div className="text-[11px] text-[var(--muted-foreground)] mt-0.5 truncate">
                    {task.meta}
                  </div>
                )}
              </div>
              {task.href && (
                <Link
                  href={task.href}
                  className="px-3 py-1 rounded-full border border-[var(--shell-line)] bg-[var(--shell-sheet)] text-[11px] font-medium text-[var(--foreground)] hover:bg-[var(--shell-tint)] transition-colors shrink-0"
                >
                  {task.actionLabel || "Open"}
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/**
 * Chronological Recent Activity feed modeled on Platform Admin's Recent Audit Events.
 */
export function ActivityFeedPanel({
  title = "Recent Activity",
  events = [],
  emptyLabel = "No recent activity logged yet.",
  viewAllHref,
  viewAllLabel = "View all",
}) {
  return (
    <section className="bg-[var(--shell-panel)] border border-[var(--shell-line)] rounded-[var(--radius-inset)] p-4 sm:p-5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
          {title}
        </h2>
        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="text-xs font-medium text-[var(--foreground)] hover:underline shrink-0"
          >
            {viewAllLabel} →
          </Link>
        )}
      </div>

      {events.length === 0 ? (
        <div className="py-6 text-center text-xs text-[var(--muted-foreground)]">
          {emptyLabel}
        </div>
      ) : (
        <div className="divide-y divide-[var(--shell-line)]">
          {events.map((ev, idx) => (
            <div
              key={ev.id || idx}
              className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
            >
              <div className="min-w-0 flex items-center gap-2">
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    LEVEL_DOT[ev.level || "neutral"]
                  }`}
                />
                <span className="text-[var(--foreground)] truncate">
                  {ev.actor ? (
                    <>
                      <strong className="font-medium">{ev.actor}:</strong> {ev.details}
                    </>
                  ) : (
                    ev.details
                  )}
                </span>
              </div>
              <span className="text-[11px] text-[var(--muted-foreground)] shrink-0 tabular-nums">
                {ev.category ? `${String(ev.category).toUpperCase()} · ` : ""}
                {ev.time}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

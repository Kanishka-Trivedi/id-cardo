"use client";

import React from "react";

export default function ResellerKpiStrip({ stats, activeStatus, onFilterStatus }) {
  const cards = [
    {
      id: "total",
      label: "Total Partners",
      value: stats.total,
      subtext: "Immutable IDs issued",
      toneClass: "text-[var(--text-muted)]",
      statusKey: "all",
    },
    {
      id: "active",
      label: "Active Partners",
      value: stats.active,
      subtext: `${stats.totalAssignedSchools} schools allocated`,
      toneClass: "text-emerald-700 dark:text-emerald-400",
      statusKey: "active",
    },
    {
      id: "pending",
      label: "Pending KYC",
      value: stats.pending,
      subtext: "Requires 2nd Admin sign-off",
      toneClass: "text-amber-700 dark:text-amber-400",
      statusKey: "pending",
    },
    {
      id: "suspended",
      label: "Suspended",
      value: stats.suspended,
      subtext: "Grants revoked immediately",
      toneClass: "text-red-700 dark:text-red-400",
      statusKey: "suspended",
    },
    {
      id: "capacity",
      label: "Fleet Utilization",
      value: `${stats.avgCapacity}%`,
      subtext: `${stats.totalActiveOrders} live batches`,
      toneClass: "text-[var(--text-muted)]",
      statusKey: null,
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
      {cards.map((c) => {
        const Tag = c.statusKey ? "button" : "div";
        const isActive = c.statusKey && activeStatus === c.statusKey;
        return (
          <Tag
            key={c.id}
            type={c.statusKey ? "button" : undefined}
            onClick={() => c.statusKey && onFilterStatus?.(c.statusKey)}
            className={`text-left bg-[var(--bg-card)] border rounded-xl px-4 py-3.5 transition-colors ${
              isActive
                ? "border-[#18181B] dark:border-[#F4F4F5]"
                : "border-[var(--border-subtle)]"
            } ${
              c.statusKey ? "hover:border-[var(--text-muted)] cursor-pointer" : ""
            }`}
          >
            <div className="text-[11px] font-medium text-[var(--text-muted)] truncate">
              {c.label}
            </div>
            <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">
              {c.value}
            </div>
            <div className={`text-[11px] mt-1.5 truncate ${c.toneClass}`}>
              {c.subtext}
            </div>
          </Tag>
        );
      })}
    </div>
  );
}

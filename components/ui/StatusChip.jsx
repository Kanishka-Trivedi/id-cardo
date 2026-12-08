"use client";

import React from "react";

/**
 * Restrained dot + semantic label StatusChip aligned with Platform Admin & School Admin tables.
 */
const STATUS_CONFIGS = {
  active: { label: "Active", dotClass: "bg-emerald-600", textClass: "text-emerald-700 dark:text-emerald-400" },
  approved: { label: "Approved", dotClass: "bg-emerald-600", textClass: "text-emerald-700 dark:text-emerald-400" },
  accepted: { label: "Accepted", dotClass: "bg-emerald-600", textClass: "text-emerald-700 dark:text-emerald-400" },
  completed: { label: "Completed", dotClass: "bg-emerald-600", textClass: "text-emerald-700 dark:text-emerald-400" },
  pending: { label: "Pending", dotClass: "bg-amber-500", textClass: "text-amber-700 dark:text-amber-400" },
  in_review: { label: "In Review", dotClass: "bg-blue-600", textClass: "text-blue-700 dark:text-blue-400" },
  sent: { label: "Sent", dotClass: "bg-blue-600", textClass: "text-blue-700 dark:text-blue-400" },
  dispatched: { label: "Dispatched", dotClass: "bg-blue-600", textClass: "text-blue-700 dark:text-blue-400" },
  suspended: { label: "Suspended", dotClass: "bg-red-600", textClass: "text-red-700 dark:text-red-400" },
  rejected: { label: "Rejected", dotClass: "bg-red-600", textClass: "text-red-700 dark:text-red-400" },
  draft: { label: "Draft", dotClass: "bg-[#6B7280]", textClass: "text-[var(--text-muted)]" },
  locked: { label: "Locked", dotClass: "bg-[#6B7280]", textClass: "text-[var(--text-secondary)]" },
};

export default function StatusChip({
  status = "draft",
  customLabel,
  label,
  showIcon = true,
  size = "md",
  className = "",
}) {
  const normalizedKey = (status || "").toLowerCase();
  const config = STATUS_CONFIGS[normalizedKey] || {
    label: customLabel || label || status,
    dotClass: "bg-[#6B7280]",
    textClass: "text-[var(--text-secondary)]",
  };

  const displayText = customLabel || label || config.label;
  const sizeClasses = size === "sm" ? "text-[11px]" : "text-xs";

  return (
    <span
      role="status"
      aria-label={`Status: ${displayText}`}
      className={`inline-flex items-center gap-1.5 font-medium whitespace-nowrap ${sizeClasses} ${config.textClass} ${className}`}
    >
      {showIcon && (
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${config.dotClass}`} />
      )}
      <span>{displayText}</span>
    </span>
  );
}

export { STATUS_CONFIGS };

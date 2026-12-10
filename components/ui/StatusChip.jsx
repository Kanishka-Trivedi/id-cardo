"use client";

import React from "react";

/**
 * Restrained dot + semantic label StatusChip aligned with Platform Admin & School Admin tables.
 */
const STATUS_CONFIGS = {
  active: { label: "Active", dotClass: "bg-[var(--success)]", textClass: "text-[var(--success)]" },
  approved: { label: "Approved", dotClass: "bg-[var(--success)]", textClass: "text-[var(--success)]" },
  accepted: { label: "Accepted", dotClass: "bg-[var(--success)]", textClass: "text-[var(--success)]" },
  completed: { label: "Completed", dotClass: "bg-[var(--success)]", textClass: "text-[var(--success)]" },
  pending: { label: "Pending", dotClass: "bg-[var(--warning)]", textClass: "text-[var(--brand-text)]" },
  in_review: { label: "In Review", dotClass: "bg-[var(--shell-ink)]", textClass: "text-[var(--shell-ink)]" },
  sent: { label: "Sent", dotClass: "bg-[var(--shell-ink)]", textClass: "text-[var(--shell-ink)]" },
  dispatched: { label: "Dispatched", dotClass: "bg-[var(--shell-ink)]", textClass: "text-[var(--shell-ink)]" },
  suspended: { label: "Suspended", dotClass: "bg-[var(--destructive)]", textClass: "text-[var(--destructive)]" },
  rejected: { label: "Rejected", dotClass: "bg-[var(--destructive)]", textClass: "text-[var(--destructive)]" },
  draft: { label: "Draft", dotClass: "bg-[var(--muted-foreground)]", textClass: "text-[var(--muted-foreground)]" },
  locked: { label: "Locked", dotClass: "bg-[var(--muted-foreground)]", textClass: "text-[var(--secondary-foreground)]" },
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

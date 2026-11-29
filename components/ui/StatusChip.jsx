"use client";

import React from "react";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  FileEdit,
  Lock,
  Truck,
  CheckCheck,
} from "lucide-react";

/**
 * 8 Defined Status Variants for ID Cardo:
 * active, pending, suspended, rejected, draft, locked, dispatched, completed
 */
const STATUS_CONFIGS = {
  active: {
    label: "Active",
    badgeClasses: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    icon: CheckCircle2,
  },
  pending: {
    label: "Pending",
    badgeClasses: "bg-amber-50 text-amber-700 border-amber-200/80",
    icon: Clock,
  },
  suspended: {
    label: "Suspended",
    badgeClasses: "bg-red-50 text-red-700 border-red-200/80",
    icon: AlertTriangle,
  },
  rejected: {
    label: "Rejected",
    badgeClasses: "bg-rose-50 text-rose-700 border-rose-200/80",
    icon: XCircle,
  },
  draft: {
    label: "Draft",
    badgeClasses: "bg-slate-100 text-slate-700 border-slate-200",
    icon: FileEdit,
  },
  locked: {
    label: "Locked",
    badgeClasses: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
    icon: Lock,
  },
  dispatched: {
    label: "Dispatched",
    badgeClasses: "bg-cyan-50 text-cyan-700 border-cyan-200/80",
    icon: Truck,
  },
  completed: {
    label: "Completed",
    badgeClasses: "bg-green-50 text-green-700 border-green-200/80",
    icon: CheckCheck,
  },
};

export default function StatusChip({
  status = "draft",
  customLabel,
  showIcon = true,
  size = "md",
  className = "",
}) {
  const normalizedKey = (status || "").toLowerCase();
  const config = STATUS_CONFIGS[normalizedKey] || {
    label: customLabel || status,
    badgeClasses: "bg-slate-100 text-slate-700 border-slate-200",
    icon: Clock,
  };

  const IconComponent = config.icon;
  const displayText = customLabel || config.label;

  const sizeClasses = size === "sm" 
    ? "px-2 py-0.5 text-[11px] gap-1"
    : "px-2.5 py-0.5 text-xs gap-1.5";

  return (
    <span
      role="status"
      aria-label={`Status: ${displayText}`}
      className={`inline-flex items-center font-medium rounded-full border tracking-wide uppercase ${sizeClasses} ${config.badgeClasses} ${className}`}
    >
      {showIcon && IconComponent && (
        <IconComponent className="w-3.5 h-3.5 shrink-0 stroke-[2]" />
      )}
      <span>{displayText}</span>
    </span>
  );
}

export { STATUS_CONFIGS };

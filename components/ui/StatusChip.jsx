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
    badgeClasses: "bg-[#E9DFCF] text-[#4E6E58] border-[#D9CDB8]",
    icon: CheckCircle2,
  },
  pending: {
    label: "Pending",
    badgeClasses: "bg-[#E9DFCF] text-[#B5651D] border-[#D9CDB8]",
    icon: Clock,
  },
  suspended: {
    label: "Suspended",
    badgeClasses: "bg-[#F5E4E1] text-[#A84A3A] border-[#E0C2BC]",
    icon: AlertTriangle,
  },
  rejected: {
    label: "Rejected",
    badgeClasses: "bg-[#F5E4E1] text-[#A84A3A] border-[#E0C2BC]",
    icon: XCircle,
  },
  draft: {
    label: "Draft",
    badgeClasses: "bg-[#E9DFCF]/75 text-[#7A6A58] border-[#D9CDB8]",
    icon: FileEdit,
  },
  locked: {
    label: "Locked",
    badgeClasses: "bg-[#E9DFCF] text-[#8A5A2B] border-[#D9CDB8]",
    icon: Lock,
  },
  dispatched: {
    label: "Dispatched",
    badgeClasses: "bg-[#E9DFCF] text-[#8A5A2B] border-[#D9CDB8]",
    icon: Truck,
  },
  completed: {
    label: "Completed",
    badgeClasses: "bg-[#E9DFCF] text-[#4E6E58] border-[#D9CDB8]",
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
    badgeClasses: "bg-[#E9DFCF] text-[#7A6A58] border-[#D9CDB8]",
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

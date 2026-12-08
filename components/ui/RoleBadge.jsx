"use client";

import React from "react";
import { Shield, Building2, GraduationCap, Store, Factory } from "@/components/ui/icons";

const ROLE_CONFIGS = {
  admin: {
    label: "Platform Admin",
    badgeClasses: "bg-[var(--bg-secondary)] text-[var(--text-primary)] border-[var(--border-subtle)]",
    dotClass: "bg-violet-600",
    icon: Shield,
  },
  school: {
    label: "School Admin",
    badgeClasses: "bg-[var(--bg-secondary)] text-[var(--text-primary)] border-[var(--border-subtle)]",
    dotClass: "bg-blue-600",
    icon: Building2,
  },
  teacher: {
    label: "Teacher / Dept",
    badgeClasses: "bg-[var(--bg-secondary)] text-[var(--text-primary)] border-[var(--border-subtle)]",
    dotClass: "bg-cyan-600",
    icon: GraduationCap,
  },
  reseller: {
    label: "Reseller Partner",
    badgeClasses: "bg-[var(--bg-secondary)] text-[var(--text-primary)] border-[var(--border-subtle)]",
    dotClass: "bg-amber-600",
    icon: Store,
  },
  plant: {
    label: "Plant Operator",
    badgeClasses: "bg-[var(--bg-secondary)] text-[var(--text-primary)] border-[var(--border-subtle)]",
    dotClass: "bg-emerald-600",
    icon: Factory,
  },
};

export default function RoleBadge({
  role = "school",
  customLabel,
  showIcon = true,
  className = "",
  variant = "page",
}) {
  if (variant !== "sidebar") {
    return null;
  }

  const normalizedKey = (role || "").toLowerCase();
  const config = ROLE_CONFIGS[normalizedKey] || ROLE_CONFIGS.school;
  const IconComponent = config.icon;
  const displayText = customLabel || config.label;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border whitespace-nowrap ${config.badgeClasses} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotClass}`} />
      {showIcon && IconComponent && <IconComponent className="w-3.5 h-3.5 shrink-0" />}
      <span>{displayText}</span>
    </span>
  );
}

export { ROLE_CONFIGS };

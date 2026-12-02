"use client";

import React from "react";
import { Shield, Building2, GraduationCap, Store, Factory } from "lucide-react";

/**
 * 5 Role Accents based on Section 2.1:
 * - Admin: Violet (#7C3AED / violet-600)
 * - School: Cardo Blue (#2563EB / blue-600)
 * - Teacher: Cyan (#0891B2 / cyan-600)
 * - Reseller: Amber (#D97706 / amber-600)
 * - Plant: Green (#16A34A / green-600)
 */
const ROLE_CONFIGS = {
  admin: {
    label: "Platform Admin",
    badgeClasses: "bg-violet-50 text-violet-700 border-violet-200",
    dotClass: "bg-violet-600",
    icon: Shield,
  },
  school: {
    label: "School Admin",
    badgeClasses: "bg-blue-50 text-blue-700 border-blue-200",
    dotClass: "bg-blue-600",
    icon: Building2,
  },
  teacher: {
    label: "Teacher / Dept",
    badgeClasses: "bg-cyan-50 text-cyan-700 border-cyan-200",
    dotClass: "bg-cyan-600",
    icon: GraduationCap,
  },
  reseller: {
    label: "Reseller Partner",
    badgeClasses: "bg-amber-50 text-amber-700 border-amber-200",
    dotClass: "bg-amber-600",
    icon: Store,
  },
  plant: {
    label: "Plant Operator",
    badgeClasses: "bg-emerald-50 text-emerald-700 border-emerald-200",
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
  // Displayed centrally in the Sidebar workspace card rather than repeated in page headers
  if (variant !== "sidebar") {
    return null;
  }

  const normalizedKey = (role || "").toLowerCase();
  const config = ROLE_CONFIGS[normalizedKey] || ROLE_CONFIGS.school;
  const IconComponent = config.icon;
  const displayText = customLabel || config.label;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${config.badgeClasses} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotClass}`} />
      {showIcon && IconComponent && <IconComponent className="w-3.5 h-3.5 shrink-0" />}
      <span>{displayText}</span>
    </span>
  );
}

export { ROLE_CONFIGS };

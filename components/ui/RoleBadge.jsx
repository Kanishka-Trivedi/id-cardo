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
    badgeClasses: "bg-[#E9DFCF] text-[#8A5A2B] border-[#D9CDB8]",
    dotClass: "bg-[#8A5A2B]",
    icon: Shield,
  },
  school: {
    label: "School Admin",
    badgeClasses: "bg-[#E9DFCF] text-[#8A5A2B] border-[#D9CDB8]",
    dotClass: "bg-[#8A5A2B]",
    icon: Building2,
  },
  teacher: {
    label: "Teacher / Dept",
    badgeClasses: "bg-[#E9DFCF] text-[#8A5A2B] border-[#D9CDB8]",
    dotClass: "bg-[#B5651D]",
    icon: GraduationCap,
  },
  reseller: {
    label: "Reseller Partner",
    badgeClasses: "bg-[#E9DFCF] text-[#B5651D] border-[#D9CDB8]",
    dotClass: "bg-[#B5651D]",
    icon: Store,
  },
  plant: {
    label: "Plant Operator",
    badgeClasses: "bg-[#E9DFCF] text-[#4E6E58] border-[#D9CDB8]",
    dotClass: "bg-[#4E6E58]",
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

"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CaretRightIcon, HouseIcon } from "@phosphor-icons/react";
import { ROLE_DEFINITIONS } from "@/config/navigation";

// Friendly segment label mapping
const SEGMENT_LABELS = {
  admin: "Platform Admin",
  school: "School Admin",
  teacher: "Teacher / Dept",
  reseller: "Reseller Partner",
  plant: "Plant Operator",
  resellers: "Resellers Management",
  territories: "Territory Allocation",
  simulate: "Allocation Simulator",
  schools: "Schools & Verification",
  orders: "Manufacturing Orders",
  finance: "Finance & Settlements",
  users: "User Access",
  audit: "Audit Log",
  support: "Support & Disputes",
  settings: "Platform Settings",
  classes: "Classes & Sections",
  students: "Students Roster",
  "form-builder": "Dynamic Form Builder",
  sharing: "Data Sharing Groups",
  proofs: "Templates & Proofs",
  activity: "Activity Log",
  photos: "Photo Capture",
  import: "Bulk CSV Import",
  incomplete: "Incomplete Records",
  drafts: "Offline Drafts & Sync",
  corrections: "Correction Requests",
  templates: "Template Studio",
  portfolio: "Portfolio Showcase",
  batches: "Batch Card Generator",
  quotes: "Quotes & Margins",
  tracking: "Shipment Tracking",
  reports: "Production Reports",
  prepress: "Pre-press Validation",
  queue: "Production Queue",
  qc: "Quality Control (QC)",
  packing: "Packaging Verification",
  dispatch: "Dispatch & Tracking",
  history: "Production History",
  onboarding: "Guided Setup",
  new: "Create New Order",
};

export default function Breadcrumbs({ customCrumbs, className = "" }) {
  const pathname = usePathname();

  if (customCrumbs && customCrumbs.length > 0) {
    return (
      <nav aria-label="Breadcrumb" className={`flex items-center gap-1.5 text-xs text-slate-500 font-medium ${className}`}>
        {customCrumbs.map((crumb, idx) => {
          const isLast = idx === customCrumbs.length - 1;
          return (
            <React.Fragment key={idx}>
              {idx > 0 && <CaretRightIcon size={13} className="text-slate-400 shrink-0" />}
              {isLast || !crumb.path ? (
                <span className="text-slate-900 font-semibold truncate max-w-[160px] sm:max-w-xs">{crumb.label}</span>
              ) : (
                <Link href={crumb.path} className="hover:text-slate-800 transition-colors truncate max-w-[120px]">
                  {crumb.label}
                </Link>
              )}
            </React.Fragment>
          );
        })}
      </nav>
    );
  }

  // Generate automatically from pathname
  const segments = (pathname || "").split("/").filter(Boolean);

  if (segments.length === 0) {
    return (
      <nav aria-label="Breadcrumb" className={`flex items-center gap-1.5 text-xs text-slate-500 font-medium ${className}`}>
        <span className="text-slate-900 font-semibold">ID Cardo Hub</span>
      </nav>
    );
  }

  const roleKey = segments[0];
  const roleMeta = ROLE_DEFINITIONS[roleKey];

  return (
    <nav aria-label="Breadcrumb" className={`flex items-center gap-1 sm:gap-1.5 text-xs text-slate-600 font-medium min-w-0 overflow-hidden ${className}`}>
      <Link href={`/${roleKey}`} className="flex items-center gap-1 hover:text-slate-950 transition-colors shrink-0">
        <HouseIcon size={14} className="text-slate-600" />
        <span className="hidden sm:inline">ID Cardo</span>
      </Link>

      {segments.map((segment, idx) => {
        const isLast = idx === segments.length - 1;
        const subPath = `/${segments.slice(0, idx + 1).join("/")}`;
        const label = SEGMENT_LABELS[segment] || segment.charAt(0).toUpperCase() + segment.slice(1);

        return (
          <React.Fragment key={subPath}>
            <CaretRightIcon size={13} className="text-slate-500 shrink-0" />
            {isLast ? (
              <span className="text-slate-950 font-semibold truncate max-w-[110px] sm:max-w-[180px] md:max-w-xs shrink-0 sm:shrink">
                {label}
              </span>
            ) : (
              <Link href={subPath} className="hover:text-slate-950 transition-colors truncate max-w-[80px] sm:max-w-[120px] shrink-0 sm:shrink">
                {label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

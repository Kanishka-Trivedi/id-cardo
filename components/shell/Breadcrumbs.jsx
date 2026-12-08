"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "@/components/ui/icons";

const SEGMENT_LABELS = {
  admin: "Admin",
  school: "School Admin",
  teacher: "Teacher",
  reseller: "Reseller",
  plant: "Plant",
  resellers: "Resellers",
  territories: "Territories",
  simulate: "Simulator",
  schools: "Schools",
  orders: "Orders",
  finance: "Finance",
  users: "Users",
  audit: "Audit & Compliance",
  support: "Support",
  settings: "Settings",
  classes: "Classes",
  students: "Students",
  "form-builder": "Form Builder",
  sharing: "Data Sharing",
  proofs: "Proofs",
  activity: "Activity",
  photos: "Photo Studio",
  import: "CSV Import",
  incomplete: "Incomplete",
  drafts: "Offline Drafts",
  corrections: "Corrections",
  templates: "Templates",
  portfolio: "Portfolio",
  batches: "Batches",
  quotes: "Quotes",
  tracking: "Tracking",
  reports: "Reports",
  prepress: "Pre-Press",
  queue: "Print Queue",
  qc: "Quality Control",
  packing: "Packaging",
  dispatch: "Dispatch",
  history: "History",
  onboarding: "Setup",
  new: "New Order",
  staff: "Staff & Teachers",
  approvals: "Approvals",
  profile: "Profile",
  sync: "Sync",
};

function BreadcrumbTrack({ items, className = "" }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex items-center gap-1.5 text-xs min-w-0 overflow-hidden ${className}`}
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.path || item.label}-${idx}`}>
            {idx > 0 && (
              <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" strokeWidth={1.75} />
            )}
            {isLast || !item.path ? (
              <span className="px-2.5 py-1 rounded-md bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-muted)] font-medium whitespace-nowrap truncate max-w-[160px] sm:max-w-xs dark:px-1 dark:py-0.5 dark:rounded-none dark:bg-transparent dark:border-transparent dark:text-[#F0F0ED] dark:font-semibold">
                {item.label}
              </span>
            ) : (
              <Link
                href={item.path}
                className="px-2.5 py-1 rounded-md bg-[var(--bg-secondary)] text-[var(--text-primary)] font-medium hover:bg-[var(--bg-hover)] transition-colors whitespace-nowrap truncate max-w-[120px] sm:max-w-[160px] dark:px-1 dark:py-0.5 dark:rounded-none dark:bg-transparent dark:text-[#B4B6BF] dark:hover:bg-transparent dark:hover:text-[#F0F0ED]"
              >
                {item.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export default function Breadcrumbs({ customCrumbs, className = "" }) {
  const pathname = usePathname();

  if (customCrumbs && customCrumbs.length > 0) {
    return <BreadcrumbTrack items={customCrumbs} className={className} />;
  }

  const segments = (pathname || "").split("/").filter(Boolean);
  if (segments.length === 0) return null;

  const items = segments.map((segment, idx) => ({
    label: SEGMENT_LABELS[segment] || segment.charAt(0).toUpperCase() + segment.slice(1),
    path: `/${segments.slice(0, idx + 1).join("/")}`,
  }));

  if (items.length === 1) {
    items.push({ label: "Overview", path: items[0].path });
  }

  return <BreadcrumbTrack items={items} className={className} />;
}

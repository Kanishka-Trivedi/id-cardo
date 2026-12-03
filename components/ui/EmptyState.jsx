"use client";

import React from "react";
import Link from "next/link";
import {
  UsersThreeIcon,
  BookOpenIcon,
  FileCsvIcon,
  CaretRightIcon,
} from "@phosphor-icons/react";

const DEFAULT_GUIDES = [
  { label: "How records work", href: "/school/form-builder", icon: BookOpenIcon },
  { label: "CSV setup", href: "/school/import", icon: FileCsvIcon },
];

function EmptyActionButton({ action, variant = "primary" }) {
  if (!action) return null;

  const classes =
    variant === "primary"
      ? "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#8A5A2B] text-[#FBF8F3] hover:bg-[#B5651D] transition-colors cursor-pointer shadow-2xs"
      : "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#FBF8F3] text-[#2B2118] border border-[#D9CDB8] hover:bg-[#E9DFCF] transition-colors cursor-pointer shadow-2xs";

  const content = (
    <>
      {action.icon && <span className="shrink-0">{action.icon}</span>}
      <span>{action.label}</span>
    </>
  );

  if (action.href) {
    return (
      <Link href={action.href} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={action.onClick} className={classes}>
      {content}
    </button>
  );
}

/**
 * Reusable EmptyState component styled in the #FEE9E1 / #F4E9CD warm theme
 * with stacked skeleton cards, dual actions, and bottom Quick guides links.
 */
export default function EmptyState({
  icon: Icon = UsersThreeIcon,
  title = "Your record space is empty",
  description = "Connect a live source or upload a CSV to start organizing people, classes, and attributes in one place.",
  primaryAction,
  secondaryAction,
  guides = DEFAULT_GUIDES,
  showGuides = true,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-12 px-6 sm:py-16 sm:px-8 ${className}`}
    >
      {/* Stacked layered card graphic */}
      <div className="w-44 mx-auto mb-6 select-none" aria-hidden="true">
        <div className="w-[74%] h-2.5 mx-auto rounded-t-lg bg-[#E9DFCF] border border-b-0 border-[#D9CDB8]" />
        <div className="w-[87%] h-2.5 mx-auto rounded-t-lg bg-[#F6F1E9] border border-b-0 border-[#D9CDB8]" />
        <div className="w-full rounded-xl bg-[#FBF8F3] border border-[#D9CDB8] p-3 shadow-2xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#E9DFCF] text-[#8A5A2B] flex items-center justify-center shrink-0">
            <Icon size={20} weight="duotone" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="h-2.5 w-4/5 rounded-full bg-[#D9CDB8]" />
            <div className="h-2 w-1/2 rounded-full bg-[#E9DFCF]" />
          </div>
        </div>
      </div>

      {/* Headline & 2-line description */}
      <h3 className="text-base sm:text-lg font-bold text-[#2B2118] tracking-tight mb-1.5">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-[#7A6A58] max-w-md mx-auto leading-relaxed mb-6">
        {description}
      </p>

      {/* Primary + Secondary CTA Buttons */}
      {(primaryAction || secondaryAction) && (
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <EmptyActionButton action={primaryAction} variant="primary" />
          <EmptyActionButton action={secondaryAction} variant="secondary" />
        </div>
      )}

      {/* Bottom Quick Guides Strip */}
      {showGuides && guides && guides.length > 0 && (
        <div className="mt-10 w-full max-w-md mx-auto text-left">
          <div className="text-xs font-semibold text-[#7A6A58] mb-2.5">
            Quick guides
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {guides.map((guide, idx) => {
              const GuideIcon = guide.icon || BookOpenIcon;
              const inner = (
                <>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GuideIcon size={17} weight="duotone" className="text-[#8A5A2B] shrink-0" />
                    <span className="text-xs font-semibold text-[#2B2118] truncate">
                      {guide.label}
                    </span>
                  </div>
                  <CaretRightIcon size={14} className="text-[#7A6A58] shrink-0" />
                </>
              );

              if (guide.onClick) {
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={guide.onClick}
                    className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#FBF8F3] hover:bg-[#E9DFCF] border border-[#D9CDB8] transition-colors cursor-pointer text-left"
                  >
                    {inner}
                  </button>
                );
              }

              return (
                <Link
                  key={idx}
                  href={guide.href || "#"}
                  className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#FBF8F3] hover:bg-[#E9DFCF] border border-[#D9CDB8] transition-colors"
                >
                  {inner}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

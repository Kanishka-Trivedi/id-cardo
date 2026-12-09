"use client";

import React from "react";
import Link from "next/link";
import { Users, BookOpen, FileSpreadsheet, ChevronRight } from "@/components/ui/icons";

const DEFAULT_GUIDES = [
  { label: "How records work", href: "/school/form-builder", icon: BookOpen },
  { label: "CSV setup", href: "/school/import", icon: FileSpreadsheet },
];

function EmptyActionButton({ action, variant = "primary" }) {
  if (!action) return null;

  const classes =
    variant === "primary"
      ? "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-[#18181B] text-white hover:bg-[#27272A] dark:bg-[#F4F4F5] dark:text-[#18181B] dark:hover:bg-white transition-colors cursor-pointer"
      : "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer";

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
 * Reusable Neutral EmptyState component with stacked card graphic and quick guides.
 */
export default function EmptyState({
  icon: Icon = Users,
  title = "Your record space is empty",
  description = "Connect a live source or upload a CSV to start organizing people, classes, and attributes in one place.",
  primaryAction,
  secondaryAction,
  actionLabel,
  actionHref,
  onAction,
  guides = DEFAULT_GUIDES,
  showGuides = true,
  className = "",
}) {
  const resolvedPrimaryAction =
    primaryAction ||
    (actionLabel && (actionHref || onAction)
      ? { label: actionLabel, href: actionHref, onClick: onAction }
      : null);
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-12 px-6 sm:py-16 sm:px-8 ${className}`}
    >
      {/* Stacked layered neutral card graphic */}
      <div className="w-44 mx-auto mb-6 select-none" aria-hidden="true">
        <div className="w-[74%] h-2.5 mx-auto rounded-t-md bg-[var(--bg-secondary)] border border-b-0 border-[var(--border-subtle)]" />
        <div className="w-[87%] h-2.5 mx-auto rounded-t-md bg-[var(--bg-workspace)] border border-b-0 border-[var(--border-subtle)]" />
        <div className="w-full rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[var(--bg-secondary)] text-[var(--text-secondary)] flex items-center justify-center shrink-0">
            <Icon className="w-4 h-4" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="h-2.5 w-4/5 rounded-full bg-[var(--border-subtle)]" />
            <div className="h-2 w-1/2 rounded-full bg-[var(--bg-secondary)]" />
          </div>
        </div>
      </div>

      {/* Headline & 2-line description */}
      <h3 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] tracking-tight mb-1.5">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-md mx-auto leading-relaxed mb-6">
        {description}
      </p>

      {/* Primary + Secondary CTA Buttons */}
      {(resolvedPrimaryAction || secondaryAction) && (
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <EmptyActionButton action={resolvedPrimaryAction} variant="primary" />
          <EmptyActionButton action={secondaryAction} variant="secondary" />
        </div>
      )}

      {/* Bottom Quick Guides Strip */}
      {showGuides && guides && guides.length > 0 && (
        <div className="mt-10 w-full max-w-md mx-auto text-left">
          <div className="text-xs font-medium text-[var(--text-muted)] mb-2.5">Quick guides</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {guides.map((guide, idx) => {
              const GuideIcon = guide.icon || BookOpen;
              const inner = (
                <>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GuideIcon className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                    <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                      {guide.label}
                    </span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                </>
              );

              if (guide.onClick) {
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={guide.onClick}
                    className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[var(--bg-card)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] transition-colors cursor-pointer text-left"
                  >
                    {inner}
                  </button>
                );
              }

              return (
                <Link
                  key={idx}
                  href={guide.href || "#"}
                  className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[var(--bg-card)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] transition-colors"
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

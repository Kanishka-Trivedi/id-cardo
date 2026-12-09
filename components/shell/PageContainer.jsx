"use client";

import React from "react";

/**
 * Reusable Main Page Content Container
 * Restrained layout spacing and clean typographic page header.
 */
export default function PageContainer({
  title,
  subtitle,
  badge,
  actions,
  children,
  className = "",
}) {
  return (
    <div
      data-page-scroll
      className={`flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:px-8 lg:py-6 space-y-5 max-w-7xl w-full mx-auto bg-[var(--bg-workspace)] ${className}`}
    >
      {(title || subtitle || actions) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
          <div className="min-w-0">
            {badge && (
              <div className="flex items-center gap-2 mb-1 empty:hidden">
                {badge}
              </div>
            )}
            {title && (
              <h1 className="text-lg sm:text-[21px] font-semibold text-[var(--text-primary)] tracking-[-0.02em] leading-snug">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-[13px] text-[var(--text-muted)] mt-0.5 max-w-2xl leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {actions && (
            <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-center">
              {actions}
            </div>
          )}
        </div>
      )}

      <div className="space-y-5">{children}</div>
    </div>
  );
}

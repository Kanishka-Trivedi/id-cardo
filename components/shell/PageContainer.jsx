"use client";

import React from "react";

/**
 * Reusable Main Page Content Container
 * Provides uniform responsive padding, max-width boundary, and page header slot.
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
    <div className={`flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 space-y-6 max-w-7xl w-full mx-auto bg-[#FEE9E1] ${className}`}>
      {/* Standard Page Header Slot */}
      {(title || subtitle || actions) && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E8B8A0]/80">
          <div>
            {badge && (
              <div className="flex items-center gap-2 mb-1 empty:hidden">
                {badge}
              </div>
            )}
            {title && (
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {actions && (
            <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start md:self-center">
              {actions}
            </div>
          )}
        </div>
      )}

      {/* Main Body Slot */}
      <div className="space-y-6">
        {children}
      </div>
    </div>
  );
}

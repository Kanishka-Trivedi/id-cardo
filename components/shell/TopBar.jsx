"use client";

import React from "react";
import { Menu, Search } from "@/components/ui/icons";
import { useRole } from "@/context/RoleContext";
import Breadcrumbs from "./Breadcrumbs";
import NotificationDropdown from "./NotificationDropdown";

export default function TopBar({ onOpenMobileNav }) {
  const { setIsCommandPaletteOpen } = useRole();

  return (
    <header className="h-14 px-4 sm:px-6 bg-[var(--bg-workspace)] border-b border-[var(--border-subtle)]/80 flex items-center justify-between gap-3 shrink-0 z-20 sticky top-0">
      {/* Left: Mobile Drawer Trigger + Breadcrumbs */}
      <div className="flex items-center gap-2.5 min-w-0 shrink-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/30 shrink-0"
          aria-label="Open navigation menu"
          title="Menu"
        >
          <Menu className="w-4 h-4" strokeWidth={1.75} />
        </button>

        <div className="min-w-0 overflow-hidden">
          <Breadcrumbs />
        </div>
      </div>

      {/* Center: Global Search */}
      <div className="hidden md:flex flex-1 justify-center px-4 min-w-0">
        <button
          type="button"
          onClick={() => setIsCommandPaletteOpen(true)}
          title="Search (Ctrl+K)"
          aria-label="Global search"
          className="flex items-center justify-between gap-3 w-full max-w-md h-9 px-3.5 text-xs text-[var(--text-muted)] bg-[var(--bg-topbar-search)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)]/90 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/30"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span className="truncate">Search schools, students, orders...</span>
          </span>
          <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[10px] font-medium text-[var(--text-muted)] whitespace-nowrap shrink-0">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* Right: Mobile Search & Notifications Only (User circle moved to Sidebar) */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setIsCommandPaletteOpen(true)}
          title="Search"
          aria-label="Search"
          className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
        >
          <Search className="w-4 h-4" strokeWidth={1.75} />
        </button>

        <NotificationDropdown />
      </div>
    </header>
  );
}

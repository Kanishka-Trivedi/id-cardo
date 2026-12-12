"use client";

import React from "react";
import { Menu, Search } from "@/components/ui/icons";
import { useRole } from "@/context/RoleContext";
import Breadcrumbs from "./Breadcrumbs";
import NotificationDropdown from "./NotificationDropdown";
import ThemeSwitcher from "@/components/ui/ThemeSwitcher";

export default function TopBar({ onOpenMobileNav }) {
  const { setIsCommandPaletteOpen } = useRole();

  return (
    <header className="px-2.5 sm:px-4 py-2 sm:py-2.5 bg-[var(--shell-sheet)] border border-[var(--shell-line)] rounded-[var(--radius-panel)] flex items-center justify-between gap-2 sm:gap-4 shrink-0 z-20 min-w-0">
      {/* Left: Mobile Drawer Trigger + Breadcrumbs */}
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1 md:flex-initial">
        <button
          type="button"
          onClick={onOpenMobileNav}
          className="lg:hidden w-8 h-8 rounded-full flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--shell-tint)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--shell-ink)]/30 shrink-0"
          aria-label="Open navigation menu"
          title="Menu"
        >
          <Menu className="w-4 h-4" strokeWidth={1.75} />
        </button>

        <div className="min-w-0 flex-1 overflow-hidden">
          <Breadcrumbs />
        </div>
      </div>

      {/* Center: Global Search Pill */}
      <div className="hidden md:flex flex-1 justify-center px-2 min-w-0">
        <button
          type="button"
          onClick={() => setIsCommandPaletteOpen(true)}
          title="Search (Ctrl+K)"
          aria-label="Global search"
          className="flex items-center justify-between gap-3 w-full max-w-[380px] h-9 px-3.5 text-[13px] text-[var(--muted-foreground)] bg-[var(--shell-tint)] hover:bg-[var(--accent)] border border-[var(--shell-line)] rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--shell-ink)]/30"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5 shrink-0 text-[var(--shell-ink-icon)]" strokeWidth={1.75} />
            <span className="truncate">Search schools, students, orders...</span>
          </span>
          <kbd className="hidden lg:inline-flex items-center px-2 py-0.5 rounded-full border border-[var(--shell-line)] bg-[var(--shell-sheet)] text-[11px] font-medium text-[var(--muted-foreground)] whitespace-nowrap shrink-0">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* Right: Mobile Search, Theme Switcher & Notifications */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setIsCommandPaletteOpen(true)}
          title="Search"
          aria-label="Search"
          className="md:hidden w-8 h-8 rounded-full flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--shell-tint)] cursor-pointer shrink-0"
        >
          <Search className="w-4 h-4" strokeWidth={1.75} />
        </button>

        <ThemeSwitcher variant="compact" className="sm:hidden" />
        <div className="hidden sm:flex items-center">
          <ThemeSwitcher variant="dropdown" className="rounded-full" />
        </div>
        <NotificationDropdown />
      </div>
    </header>
  );
}

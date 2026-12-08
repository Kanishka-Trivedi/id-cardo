"use client";

import React from "react";
import { RoleProvider, useRole } from "@/context/RoleContext";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import CommandPalette from "./CommandPalette";

function AppShellInner({ children }) {
  const { isMobileNavOpen, setIsMobileNavOpen, currentRole } = useRole();

  return (
    <div
      data-app-shell
      data-role={currentRole}
      className="flex h-screen overflow-hidden bg-[var(--bg-app)] text-[var(--text-primary)] lg:p-2.5 lg:gap-2.5"
    >
      {/* Desktop Fixed/Collapsible Sidebar (lg:flex) */}
      <Sidebar isMobile={false} />

      {/* Mobile Slide-Out Drawer with Backdrop Overlay (<lg) */}
      {isMobileNavOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Menu"
        >
          {/* Backdrop blur overlay */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileNavOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer content sliding in from left */}
          <div className="relative z-10 animate-in slide-in-from-left duration-250">
            <Sidebar isMobile={true} onCloseMobile={() => setIsMobileNavOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Inset Page Sheet */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[var(--bg-workspace)] lg:rounded-2xl lg:border lg:border-[var(--border-subtle)] lg:shadow-xs">
        {/* Top Navigation Bar */}
        <TopBar onOpenMobileNav={() => setIsMobileNavOpen(true)} />

        {/* Page Content Viewport */}
        <main className="flex-1 flex flex-col min-h-0 overflow-hidden bg-[var(--bg-workspace)] app-warm-surface">
          {children}
        </main>
      </div>

      {/* Global Cmd+K Search Palette */}
      <CommandPalette />
    </div>
  );
}

export default function AppShell({ children, role, currentRole, initialRole = "school" }) {
  const activeRole = role || currentRole || initialRole;
  return (
    <React.Suspense
      fallback={
        <div className="h-screen w-full bg-[var(--bg-app)] flex items-center justify-center text-xs font-medium text-[var(--text-muted)]">
          Loading ID Cardo workspace...
        </div>
      }
    >
      <RoleProvider initialRole={activeRole}>
        <AppShellInner>{children}</AppShellInner>
      </RoleProvider>
    </React.Suspense>
  );
}

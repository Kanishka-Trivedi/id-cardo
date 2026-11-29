"use client";

import React from "react";
import { RoleProvider, useRole } from "@/context/RoleContext";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import CommandPalette from "./CommandPalette";

function AppShellInner({ children }) {
  const { isMobileNavOpen, setIsMobileNavOpen } = useRole();

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900">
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
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileNavOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer content sliding in from left */}
          <div className="relative z-10 animate-in slide-in-from-left duration-250">
            <Sidebar isMobile={true} onCloseMobile={() => setIsMobileNavOpen(false)} />
          </div>
        </div>
      )}

      {/* Main View Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navigation Bar */}
        <TopBar onOpenMobileNav={() => setIsMobileNavOpen(true)} />

        {/* Page Content Viewport */}
        <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {children}
        </main>
      </div>

      {/* Global Cmd+K Search Palette */}
      <CommandPalette />
    </div>
  );
}

export default function AppShell({ children, role, initialRole = "school" }) {
  const activeRole = role || initialRole;
  return (
    <React.Suspense
      fallback={
        <div className="h-screen w-full bg-slate-50 flex items-center justify-center text-xs text-slate-400">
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

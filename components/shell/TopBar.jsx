"use client";

import React from "react";
import { Menu, Search, Sparkles, Shield, Building2, GraduationCap, Store, Factory } from "lucide-react";
import { useRole } from "@/context/RoleContext";
import Breadcrumbs from "./Breadcrumbs";
import NotificationDropdown from "./NotificationDropdown";
import UserProfileDropdown from "./UserProfileDropdown";
import { ROLE_DEFINITIONS } from "@/config/navigation";

export default function TopBar({ onOpenMobileNav }) {
  const { currentRole, switchRole, setIsCommandPaletteOpen, roleMeta } = useRole();

  const rolePillConfigs = {
    admin: { bg: "bg-violet-50 text-violet-700 border-violet-200" },
    school: { bg: "bg-blue-50 text-blue-700 border-blue-200" },
    teacher: { bg: "bg-cyan-50 text-cyan-700 border-cyan-200" },
    reseller: { bg: "bg-amber-50 text-amber-700 border-amber-200" },
    plant: { bg: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  };

  const currentPill = rolePillConfigs[currentRole] || rolePillConfigs.school;

  return (
    <header className="h-16 px-4 sm:px-6 bg-white border-b border-slate-200/90 flex items-center justify-between shrink-0 z-20 sticky top-0">
      {/* Left Section: Mobile Menu Button & Breadcrumbs */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 overflow-hidden mr-2">
        {/* Mobile Hamburger Drawer Trigger */}
        <button
          type="button"
          onClick={onOpenMobileNav}
          className="lg:hidden p-1.5 sm:p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 shrink-0"
          aria-label="Open navigation menu drawer"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Hierarchical Breadcrumbs */}
        <div className="min-w-0 flex-1 overflow-hidden">
          <Breadcrumbs />
        </div>
      </div>

      {/* Right Section: Global Search, Quick Role Switcher, Notifications, Profile */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {/* Global Search Button (§2 Cmd+K / Ctrl+K trigger) */}
        <button
          type="button"
          onClick={() => setIsCommandPaletteOpen(true)}
          className="hidden md:flex items-center gap-2 px-2.5 sm:px-3 py-1.5 text-xs text-slate-400 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          aria-label="Global search command palette"
        >
          <Search className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-500 font-medium">Search...</span>
          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-500 shadow-2xs">
            ⌘K
          </kbd>
        </button>

        {/* Mobile Search Icon Only */}
        <button
          type="button"
          onClick={() => setIsCommandPaletteOpen(true)}
          className="md:hidden p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100"
          aria-label="Global search"
        >
          <Search className="w-4.5 h-4.5" />
        </button>

        {/* Active Role Quick Indicator Pill (Shown on lg+ to preserve tablet header space) */}
        <div className="hidden lg:flex items-center">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${currentPill.bg} flex items-center gap-1.5 shadow-2xs`}>
            <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
            {roleMeta?.name}
          </span>
        </div>

        <div className="h-5 w-px bg-slate-200 mx-0.5 sm:mx-1 hidden sm:block" />

        {/* Notifications Dropdown */}
        <NotificationDropdown />

        {/* User Profile & Role Switcher Dropdown */}
        <UserProfileDropdown />
      </div>
    </header>
  );
}

"use client";

import React from "react";
import { ListIcon, MagnifyingGlassIcon } from "@phosphor-icons/react";
import { useRole } from "@/context/RoleContext";
import Breadcrumbs from "./Breadcrumbs";
import NotificationDropdown from "./NotificationDropdown";
import UserProfileDropdown from "./UserProfileDropdown";

export default function TopBar({ onOpenMobileNav }) {
  const { currentRole, setIsCommandPaletteOpen } = useRole();

  const rolePillConfigs = {
    admin: { bg: "bg-violet-50 text-violet-700 border-violet-200" },
    school: { bg: "bg-blue-50 text-blue-700 border-blue-200" },
    teacher: { bg: "bg-cyan-50 text-cyan-700 border-cyan-200" },
    reseller: { bg: "bg-amber-50 text-amber-700 border-amber-200" },
    plant: { bg: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  };

  const currentPill = rolePillConfigs[currentRole] || rolePillConfigs.school;

  return (
    <header className="h-14 px-4 sm:px-6 bg-[#FEE9E1]/95 backdrop-blur-xs border-b border-[#EBBFA9]/75 flex items-center justify-between shrink-0 z-20 sticky top-0">
      {/* Left Section: Mobile Menu Button & Breadcrumbs */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 overflow-hidden mr-2">
        {/* Mobile Hamburger Drawer Trigger */}
        <button
          type="button"
          onClick={onOpenMobileNav}
          className="lg:hidden p-1.5 sm:p-2 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-[#FAD4C0]/60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B49A] shrink-0"
          aria-label="Open navigation menu drawer"
        >
          <ListIcon size={20} />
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
          className="hidden md:flex items-center gap-2.5 w-60 lg:w-80 px-3.5 py-1.5 text-xs text-slate-600 bg-white/80 hover:bg-white border border-[#E5B49A]/85 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 shadow-2xs"
          aria-label="Global search command palette"
        >
          <MagnifyingGlassIcon size={15} className="text-slate-500 shrink-0" />
          <span className="text-slate-600 font-medium truncate">Search schools, students, orders...</span>
        </button>

        {/* Mobile Search Icon Only */}
        <button
          type="button"
          onClick={() => setIsCommandPaletteOpen(true)}
          className="md:hidden p-2 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-[#FAD4C0]/60"
          aria-label="Global search"
        >
          <MagnifyingGlassIcon size={18} />
        </button>

        {/* Notifications Dropdown */}
        <NotificationDropdown />

        {/* User Profile & Role Switcher Dropdown */}
        <UserProfileDropdown />
      </div>
    </header>
  );
}

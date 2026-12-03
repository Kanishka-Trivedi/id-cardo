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
    admin: { bg: "bg-[#E9DFCF] text-[#8A5A2B] border-[#D9CDB8]" },
    school: { bg: "bg-[#E9DFCF] text-[#8A5A2B] border-[#D9CDB8]" },
    teacher: { bg: "bg-[#E9DFCF] text-[#8A5A2B] border-[#D9CDB8]" },
    reseller: { bg: "bg-[#E9DFCF] text-[#B5651D] border-[#D9CDB8]" },
    plant: { bg: "bg-[#E9DFCF] text-[#4E6E58] border-[#D9CDB8]" },
  };

  const currentPill = rolePillConfigs[currentRole] || rolePillConfigs.school;

  return (
    <header className="h-14 px-4 sm:px-6 bg-[#F6F1E9]/95 backdrop-blur-xs border-b border-[#D9CDB8] flex items-center justify-between shrink-0 z-20 sticky top-0">
      {/* Left Section: Mobile Menu Button & Breadcrumbs */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 overflow-hidden mr-2">
        {/* Mobile Hamburger Drawer Trigger */}
        <button
          type="button"
          onClick={onOpenMobileNav}
          className="lg:hidden p-1.5 sm:p-2 rounded-lg text-[#7A6A58] hover:text-[#2B2118] hover:bg-[#E9DFCF] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A5A2B] shrink-0"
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
          className="hidden md:flex items-center gap-2.5 w-60 lg:w-80 px-3.5 py-1.5 text-xs text-[#7A6A58] bg-[#FBF8F3] hover:bg-[#E9DFCF]/60 border border-[#D9CDB8] rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A5A2B] shadow-2xs"
          aria-label="Global search command palette"
        >
          <MagnifyingGlassIcon size={15} className="text-[#7A6A58] shrink-0" />
          <span className="text-[#7A6A58] font-medium truncate">Search schools, students, orders...</span>
        </button>

        {/* Mobile Search Icon Only */}
        <button
          type="button"
          onClick={() => setIsCommandPaletteOpen(true)}
          className="md:hidden p-2 rounded-lg text-[#7A6A58] hover:text-[#2B2118] hover:bg-[#E9DFCF]"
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

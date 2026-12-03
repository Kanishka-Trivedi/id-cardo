"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  SignOutIcon,
  GearSixIcon,
  BookOpenIcon,
  CaretDownIcon,
  CheckIcon,
  ShieldCheckIcon,
  BuildingsIcon,
  ChalkboardTeacherIcon,
  StorefrontIcon,
  FactoryIcon,
  UserCircleIcon,
} from "@phosphor-icons/react";
import { useRole } from "@/context/RoleContext";
import { ROLE_DEFINITIONS } from "@/config/navigation";

export default function UserProfileDropdown() {
  const { currentRole, switchRole, currentUser, roleMeta } = useRole();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const rolesList = [
    { key: "admin", label: "Platform Admin", icon: ShieldCheckIcon, colorClass: "text-[#8A5A2B] bg-[#E9DFCF]/60 hover:bg-[#E9DFCF]" },
    { key: "school", label: "School Admin", icon: BuildingsIcon, colorClass: "text-[#8A5A2B] bg-[#E9DFCF]/60 hover:bg-[#E9DFCF]" },
    { key: "teacher", label: "Teacher / Dept", icon: ChalkboardTeacherIcon, colorClass: "text-[#8A5A2B] bg-[#E9DFCF]/60 hover:bg-[#E9DFCF]" },
    { key: "reseller", label: "Reseller Partner", icon: StorefrontIcon, colorClass: "text-[#B5651D] bg-[#E9DFCF]/60 hover:bg-[#E9DFCF]" },
    { key: "plant", label: "Plant Operator", icon: FactoryIcon, colorClass: "text-[#4E6E58] bg-[#E9DFCF]/60 hover:bg-[#E9DFCF]" },
  ];

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-[#E9DFCF]/70 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A5A2B]"
        aria-label="User Profile and Role Menu"
        aria-expanded={isOpen}
      >
        <UserCircleIcon size={32} className="text-[#2B2118] shrink-0" />
        <div className="hidden md:flex flex-col text-left">
          <span className="text-xs font-semibold text-[#2B2118] leading-tight truncate max-w-[120px]">
            {currentUser?.name || "User Profile"}
          </span>
          <span className="text-[10px] text-[#7A6A58] truncate max-w-[120px]">
            {roleMeta?.name}
          </span>
        </div>
        <CaretDownIcon size={14} className="text-[#7A6A58]" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-[#FBF8F3] rounded-2xl shadow-xl border border-[#D9CDB8] overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
          {/* User Info Header */}
          <div className="p-4 bg-[#E9DFCF]/65 border-b border-[#D9CDB8]">
            <div className="flex items-center gap-3">
              <UserCircleIcon size={32} className="text-[#2B2118] shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-[#2B2118] truncate">{currentUser?.name}</div>
                <div className="text-xs text-[#7A6A58] truncate">{currentUser?.email}</div>
                <div className="text-[11px] font-medium text-[#8A5A2B] truncate mt-0.5">{currentUser?.organization}</div>
                {roleMeta?.defaultIdentifier && (
                  <div className="text-[11px] font-medium text-[#7A6A58] truncate mt-0.5">
                    {roleMeta.defaultIdentifier}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Role Switcher Menu (§3 Mock Role Switcher for Development) */}
          <div className="p-3 border-b border-[#D9CDB8]/70">
            <div className="text-[10px] uppercase font-bold tracking-wider text-[#7A6A58] mb-2 px-1">
              Switch Dashboard Role (Dev Mock)
            </div>
            <div className="space-y-1">
              {rolesList.map((r) => {
                const isCurrent = currentRole === r.key;
                const Icon = r.icon;
                return (
                  <button
                    key={r.key}
                    type="button"
                    onClick={() => {
                      switchRole(r.key);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      isCurrent
                        ? "bg-[#2B2118] text-[#FBF8F3] font-semibold"
                        : "text-[#2B2118] hover:bg-[#E9DFCF]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon size={17} weight="duotone" className={isCurrent ? "text-[#FBF8F3]" : "text-[#8A5A2B]"} />
                      <span>{r.label}</span>
                    </div>
                    {isCurrent && <CheckIcon size={15} weight="bold" className="text-[#E9DFCF]" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Links */}
          <div className="p-2 space-y-0.5 text-xs text-[#7A6A58]">
            <a
              href="#preferences"
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#E9DFCF]/60 hover:text-[#2B2118] transition-colors"
            >
              <GearSixIcon size={16} weight="duotone" className="text-[#7A6A58]" />
              <span>Workspace Preferences</span>
            </a>
            <a
              href="#docs"
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#E9DFCF]/60 hover:text-[#2B2118] transition-colors"
            >
              <BookOpenIcon size={16} weight="duotone" className="text-[#7A6A58]" />
              <span>Compliance & Documentation</span>
            </a>
          </div>

          {/* Sign Out */}
          <div className="p-2 border-t border-[#D9CDB8]/70 bg-[#E9DFCF]/45">
            <button
              type="button"
              onClick={() => alert("Mock sign out: In production, sessions expire and revoke access server-side.")}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-[#A84A3A] hover:bg-[#A84A3A]/10 font-medium transition-colors cursor-pointer"
            >
              <SignOutIcon size={16} weight="duotone" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

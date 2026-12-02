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
    { key: "admin", label: "Platform Admin", icon: ShieldCheckIcon, colorClass: "text-violet-600 bg-violet-50 hover:bg-violet-100" },
    { key: "school", label: "School Admin", icon: BuildingsIcon, colorClass: "text-blue-600 bg-blue-50 hover:bg-blue-100" },
    { key: "teacher", label: "Teacher / Dept", icon: ChalkboardTeacherIcon, colorClass: "text-cyan-600 bg-cyan-50 hover:bg-cyan-100" },
    { key: "reseller", label: "Reseller Partner", icon: StorefrontIcon, colorClass: "text-amber-600 bg-amber-50 hover:bg-amber-100" },
    { key: "plant", label: "Plant Operator", icon: FactoryIcon, colorClass: "text-emerald-600 bg-emerald-50 hover:bg-emerald-100" },
  ];

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
        aria-label="User Profile and Role Menu"
        aria-expanded={isOpen}
      >
        <UserCircleIcon size={32} className="text-slate-700 shrink-0" />
        <div className="hidden md:flex flex-col text-left">
          <span className="text-xs font-semibold text-slate-900 leading-tight truncate max-w-[120px]">
            {currentUser?.name || "User Profile"}
          </span>
          <span className="text-[10px] text-slate-500 truncate max-w-[120px]">
            {roleMeta?.name}
          </span>
        </div>
        <CaretDownIcon size={14} className="text-slate-500" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
          {/* User Info Header */}
          <div className="p-4 bg-slate-50/80 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <UserCircleIcon size={32} className="text-slate-700 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-slate-900 truncate">{currentUser?.name}</div>
                <div className="text-xs text-slate-500 truncate">{currentUser?.email}</div>
                <div className="text-[11px] font-medium text-blue-600 truncate mt-0.5">{currentUser?.organization}</div>
                {roleMeta?.defaultIdentifier && (
                  <div className="text-[11px] font-medium text-slate-600 truncate mt-0.5">
                    {roleMeta.defaultIdentifier}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Role Switcher Menu (§3 Mock Role Switcher for Development) */}
          <div className="p-3 border-b border-slate-100">
            <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-2 px-1">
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
                        ? "bg-slate-900 text-white font-semibold"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon size={17} weight="duotone" className={isCurrent ? "text-white" : ""} />
                      <span>{r.label}</span>
                    </div>
                    {isCurrent && <CheckIcon size={15} weight="bold" className="text-blue-400" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Links */}
          <div className="p-2 space-y-0.5 text-xs text-slate-600">
            <a
              href="#preferences"
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors"
            >
              <GearSixIcon size={16} weight="duotone" className="text-slate-600" />
              <span>Workspace Preferences</span>
            </a>
            <a
              href="#docs"
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors"
            >
              <BookOpenIcon size={16} weight="duotone" className="text-slate-600" />
              <span>Compliance & Documentation</span>
            </a>
          </div>

          {/* Sign Out */}
          <div className="p-2 border-t border-slate-100 bg-slate-50/50">
            <button
              type="button"
              onClick={() => alert("Mock sign out: In production, sessions expire and revoke access server-side.")}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-rose-600 hover:bg-rose-50 font-medium transition-colors cursor-pointer"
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

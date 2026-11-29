"use client";

import React, { useState, useRef, useEffect } from "react";
import { User, LogOut, Settings, HelpCircle, ChevronDown, Check, Shield, Building2, GraduationCap, Store, Factory } from "lucide-react";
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
    { key: "admin", label: "Platform Admin", icon: Shield, colorClass: "text-violet-600 bg-violet-50 hover:bg-violet-100" },
    { key: "school", label: "School Admin", icon: Building2, colorClass: "text-blue-600 bg-blue-50 hover:bg-blue-100" },
    { key: "teacher", label: "Teacher / Dept", icon: GraduationCap, colorClass: "text-cyan-600 bg-cyan-50 hover:bg-cyan-100" },
    { key: "reseller", label: "Reseller Partner", icon: Store, colorClass: "text-amber-600 bg-amber-50 hover:bg-amber-100" },
    { key: "plant", label: "Plant Operator", icon: Factory, colorClass: "text-emerald-600 bg-emerald-50 hover:bg-emerald-100" },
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
        <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs select-none shadow-xs">
          {currentUser?.avatarInitials || "IC"}
        </div>
        <div className="hidden md:flex flex-col text-left">
          <span className="text-xs font-semibold text-slate-900 leading-tight truncate max-w-[120px]">
            {currentUser?.name || "User Profile"}
          </span>
          <span className="text-[10px] text-slate-500 truncate max-w-[120px]">
            {roleMeta?.name}
          </span>
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
          {/* User Info Header */}
          <div className="p-4 bg-slate-50/80 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm select-none">
                {currentUser?.avatarInitials || "IC"}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-slate-900 truncate">{currentUser?.name}</div>
                <div className="text-xs text-slate-500 truncate">{currentUser?.email}</div>
                <div className="text-[11px] font-medium text-blue-600 truncate mt-0.5">{currentUser?.organization}</div>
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
                      <Icon className={`w-3.5 h-3.5 ${isCurrent ? "text-white" : ""}`} />
                      <span>{r.label}</span>
                    </div>
                    {isCurrent && <Check className="w-3.5 h-3.5 text-blue-400" />}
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
              <Settings className="w-3.5 h-3.5 text-slate-400" />
              <span>Workspace Preferences</span>
            </a>
            <a
              href="#docs"
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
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
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out (Session Invalidation)</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

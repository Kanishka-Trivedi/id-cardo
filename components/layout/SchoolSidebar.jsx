"use client";

import React, { useState } from "react";
import {
  LayoutDashboard,
  Layers,
  Users,
  Sparkles,
  Share2,
  FileCheck2,
  Package,
  History,
  Store,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Building2,
} from "lucide-react";
import RoleBadge from "../ui/RoleBadge";

export default function SchoolSidebar({ activeRoute = "/school/students" }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navigationSections = [
    {
      title: "Core Setup",
      items: [
        {
          label: "Overview",
          route: "/school",
          icon: LayoutDashboard,
        },
        {
          label: "Classes & Sections",
          route: "/school/classes",
          icon: Layers,
        },
        {
          label: "Students Roster",
          route: "/school/students",
          icon: Users,
          badge: "42",
        },
        {
          label: "Form Builder",
          route: "/school/form-builder",
          icon: Sparkles,
          pill: "Studio",
        },
      ],
    },
    {
      title: "ID Card Operations",
      items: [
        {
          label: "Data Sharing",
          route: "/school/sharing",
          icon: Share2,
        },
        {
          label: "Templates & Proofs",
          route: "/school/proofs",
          icon: FileCheck2,
          badge: "1 Pending",
          badgeColor: "bg-amber-500/20 text-amber-300",
        },
        {
          label: "Orders & Delivery",
          route: "/school/orders",
          icon: Package,
        },
        {
          label: "Activity & Audit",
          route: "/school/activity",
          icon: History,
        },
      ],
    },
  ];

  return (
    <aside
      className={`relative flex flex-col bg-slate-900 text-slate-300 h-screen transition-all duration-300 shrink-0 select-none border-r border-slate-800 ${
        isCollapsed ? "w-20" : "w-64"
      }`}
    >
      {/* 4px Cardo Blue Role Accent Top Stripe (§2.1 / §14) */}
      <div className="h-1 bg-blue-600 w-full shrink-0" />

      {/* Header with Logo and Brand */}
      <div className="px-5 py-4 flex items-center justify-between border-b border-slate-800/80">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-lg shadow-sm shrink-0">
            IC
          </div>
          {!isCollapsed && (
            <div className="flex flex-col truncate">
              <span className="font-bold text-white tracking-tight text-base flex items-center gap-1.5">
                ID Cardo
                <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded-sm bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  v2.0
                </span>
              </span>
              <span className="text-[11px] text-slate-400 truncate">
                School Management Hub
              </span>
            </div>
          )}
        </div>

        {/* Collapse Button */}
        <button
          type="button"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Role Badge and Assigned Reseller (Expanded mode) */}
      {!isCollapsed && (
        <div className="p-4 border-b border-slate-800/60 bg-slate-950/40 space-y-2.5">
          <div className="flex items-center justify-between">
            <RoleBadge role="school" />
            <span className="text-[11px] text-slate-400 font-mono">
              UDISE# 070402001
            </span>
          </div>

          {/* Assigned Reseller Information Card (§2.4 Confirmed Rule) */}
          <div className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/60 flex items-start gap-2 text-xs">
            <Store className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="truncate">
              <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
                Assigned Reseller
              </div>
              <div className="font-medium text-slate-200 truncate">
                Apex ID Solutions
              </div>
              <div className="text-[10px] text-amber-300 font-mono">
                ICR-RS-000001 (Active)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navigationSections.map((section, idx) => (
          <div key={idx} className="space-y-1">
            {!isCollapsed && (
              <div className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                {section.title}
              </div>
            )}

            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeRoute === item.route;

              return (
                <a
                  key={item.route}
                  href={`#${item.route}`}
                  title={isCollapsed ? item.label : undefined}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors group cursor-pointer ${
                    isActive
                      ? "bg-slate-800 text-white font-semibold shadow-xs"
                      : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
                  }`}
                >
                  <Icon
                    className={`w-4.5 h-4.5 shrink-0 transition-colors ${
                      isActive
                        ? "text-blue-400"
                        : "text-slate-400 group-hover:text-slate-200"
                    }`}
                  />
                  {!isCollapsed && (
                    <span className="truncate flex-1">{item.label}</span>
                  )}

                  {!isCollapsed && item.pill && (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-400/30">
                      {item.pill}
                    </span>
                  )}

                  {!isCollapsed && item.badge && (
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        item.badgeColor || "bg-slate-700 text-slate-300"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </a>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer Profile */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/60">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-blue-700 text-white flex items-center justify-center font-semibold text-xs shrink-0 select-none">
              SR
            </div>
            {!isCollapsed && (
              <div className="truncate">
                <div className="text-xs font-semibold text-white truncate">
                  Dr. Sunita Rao
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  Delhi Public School, RK Puram
                </div>
              </div>
            )}
          </div>

          {!isCollapsed && (
            <button
              type="button"
              title="Sign Out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  X,
  MapPin,
  Building2,
  Receipt,
  LifeBuoy,
  Sliders,
  GraduationCap,
  Camera,
  FileSpreadsheet,
  AlertCircle,
  WifiOff,
  MessageSquare,
  Palette,
  BarChart3,
  Truck,
  Inbox,
  CheckSquare,
  PlayCircle,
  ShieldCheck,
  Box,
  UploadCloud,
  Send,
  RefreshCw,
  UserCheck,
} from "lucide-react";
import { useRole } from "@/context/RoleContext";
import RoleBadge from "../ui/RoleBadge";

// Icon resolution lookup
const ICON_MAP = {
  LayoutDashboard,
  Layers,
  Users,
  Sparkles,
  Share2,
  FileCheck2,
  Package,
  History,
  Store,
  MapPin,
  Building2,
  Receipt,
  LifeBuoy,
  Sliders,
  GraduationCap,
  Camera,
  FileSpreadsheet,
  AlertCircle,
  WifiOff,
  MessageSquare,
  Palette,
  BarChart3,
  Truck,
  Inbox,
  CheckSquare,
  PlayCircle,
  ShieldCheck,
  Box,
  UploadCloud,
  Send,
  RefreshCw,
  UserCheck,
};

export default function Sidebar({ isMobile = false, onCloseMobile }) {
  const pathname = usePathname();
  const { currentRole, roleMeta, isSidebarCollapsed, setIsSidebarCollapsed } = useRole();

  const sections = roleMeta?.sections || [];
  const topStripeClass = roleMeta?.topStripeClass || "bg-blue-600";
  const defaultIdentifier = roleMeta?.defaultIdentifier || "ID: UNKNOWN";
  const partnerCard = roleMeta?.partnerCard;
  const currentUser = roleMeta?.sampleUser;

  // On mobile drawer mode, we are always expanded (not collapsed)
  const isCollapsed = isMobile ? false : isSidebarCollapsed;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-300 select-none overflow-hidden">
      {/* 4px Role Accent Top Stripe (§2.1 / §14) */}
      <div className={`h-1 ${topStripeClass} w-full shrink-0`} />

      {/* Brand Header */}
      <div className="px-5 py-4 flex items-center justify-between border-b border-slate-800/80 shrink-0">
        <Link href={`/${currentRole}`} className="flex items-center gap-3 overflow-hidden cursor-pointer">
          {currentRole === "plant" ? (
            <>
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white text-base shadow-sm shrink-0 ${topStripeClass}`}
              >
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
                    {roleMeta?.name} Workspace
                  </span>
                </div>
              )}
            </>
          ) : (
            <div className="bg-white rounded-lg px-2 py-1 flex items-center justify-center shrink-0 shadow-xs">
              <img
                src={
                  currentRole === "admin"
                    ? "/brand/iCardo Console Logo.svg"
                    : currentRole === "reseller"
                    ? "/brand/iCardo Partner Logo.svg"
                    : "/brand/iCardo Campus Logo.svg"
                }
                alt={
                  currentRole === "admin"
                    ? "iCardo Console"
                    : currentRole === "reseller"
                    ? "iCardo Partner"
                    : "iCardo Campus"
                }
                className={
                  isCollapsed
                    ? "h-7 w-7 object-contain object-left"
                    : "h-7 w-auto max-w-[170px] object-contain"
                }
              />
            </div>
          )}
        </Link>

        {/* Mobile Close Button OR Desktop Collapse Toggle */}
        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close navigation drawer"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isSidebarCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* Refined Role Badge & Identifier Container (§1 Refinement Requirement) */}
      {!isCollapsed && (
        <div className="px-4 py-3 border-b border-slate-800/60 bg-slate-950/40 space-y-2.5 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <RoleBadge role={currentRole} />
            <span className="text-[11px] font-mono font-medium text-slate-300 bg-slate-800/90 px-2 py-0.5 rounded border border-slate-700/80 truncate">
              {defaultIdentifier}
            </span>
          </div>

          {/* Secondary Context/Partner Card (e.g. Assigned Reseller / Territory) */}
          {partnerCard && (
            <div className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/60 flex items-start gap-2 text-xs">
              <Store className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="truncate flex-1">
                <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
                  {partnerCard.type}
                </div>
                <div className="font-medium text-slate-200 truncate">
                  {partnerCard.name}
                </div>
                <div className="text-[10px] text-amber-300 font-mono">
                  {partnerCard.id} ({partnerCard.status})
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Navigation Groups List */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {sections.map((section, idx) => (
          <div key={idx} className="space-y-1">
            {!isCollapsed && (
              <div
                className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 truncate"
                title={section.title}
              >
                {section.title}
              </div>
            )}

            {section.items.map((item) => {
              const Icon = ICON_MAP[item.icon] || LayoutDashboard;
              // Check active status by exact match or prefix
              const isActive =
                pathname === item.path ||
                (item.path !== `/${currentRole}` && pathname?.startsWith(item.path));

              return (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={() => {
                    if (isMobile) onCloseMobile?.();
                  }}
                  title={item.label}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors group cursor-pointer min-h-[38px] ${isActive
                    ? "bg-slate-800 text-white font-semibold shadow-xs"
                    : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
                    }`}
                >
                  <Icon
                    className={`w-4.5 h-4.5 shrink-0 transition-colors ${isActive ? roleMeta?.activeIconClass || "text-blue-400" : "text-slate-400 group-hover:text-slate-200"
                      }`}
                  />

                  {!isCollapsed && (
                    <span className="truncate flex-1 min-w-0 text-sm leading-snug">
                      {item.label}
                    </span>
                  )}

                  {!isCollapsed && item.pill && (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-400/30 shrink-0">
                      {item.pill}
                    </span>
                  )}

                  {!isCollapsed && item.badge && (
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${item.badgeColor || "bg-slate-700 text-slate-300"
                        }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User Footer Profile */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/60 shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-xs text-white shrink-0 select-none shadow-xs ${topStripeClass}`}
            >
              {currentUser?.avatarInitials || "IC"}
            </div>
            {!isCollapsed && (
              <div className="truncate">
                <div className="text-xs font-semibold text-white truncate">
                  {currentUser?.name}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {currentUser?.organization}
                </div>
              </div>
            )}
          </div>

          {!isCollapsed && (
            <button
              type="button"
              title="Sign Out"
              onClick={() => alert("Mock sign out: In production, sessions expire and revoke access server-side.")}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  // Return Mobile Drawer or Desktop Sidebar
  if (isMobile) {
    return (
      <aside className="w-72 max-w-[85vw] h-full shadow-2xl">
        {sidebarContent}
      </aside>
    );
  }

  return (
    <aside
      className={`hidden lg:flex flex-col h-screen border-r border-slate-800 transition-all duration-300 shrink-0 ${isSidebarCollapsed ? "w-20" : "w-64"
        }`}
    >
      {sidebarContent}
    </aside>
  );
}

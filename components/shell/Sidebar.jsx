"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SquaresFourIcon,
  StackIcon,
  UsersThreeIcon,
  SparkleIcon,
  ShareNetworkIcon,
  SealCheckIcon,
  PackageIcon,
  ClockCounterClockwiseIcon,
  StorefrontIcon,
  SignOutIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CaretDownIcon,
  XIcon,
  MapPinIcon,
  BuildingsIcon,
  ReceiptIcon,
  LifebuoyIcon,
  SlidersHorizontalIcon,
  GraduationCapIcon,
  CameraIcon,
  FileCsvIcon,
  WarningCircleIcon,
  WifiSlashIcon,
  ChatCircleTextIcon,
  PaletteIcon,
  ChartBarIcon,
  TruckIcon,
  TrayIcon,
  CheckSquareIcon,
  PlayCircleIcon,
  ShieldCheckIcon,
  CubeIcon,
  CloudArrowUpIcon,
  PaperPlaneTiltIcon,
  ArrowsClockwiseIcon,
  UserCheckIcon,
  HouseIcon,
  MagnifyingGlassIcon,
  UserCircleIcon,
} from "@phosphor-icons/react";
import { useRole } from "@/context/RoleContext";
import { ROLE_CONFIGS } from "../ui/RoleBadge";

// Phosphor Icon resolution lookup for config/navigation.js keys
const ICON_MAP = {
  LayoutDashboard: SquaresFourIcon,
  Layers: StackIcon,
  Users: UsersThreeIcon,
  Sparkles: SparkleIcon,
  Share2: ShareNetworkIcon,
  FileCheck2: SealCheckIcon,
  Package: PackageIcon,
  History: ClockCounterClockwiseIcon,
  Store: StorefrontIcon,
  MapPin: MapPinIcon,
  Building2: BuildingsIcon,
  Receipt: ReceiptIcon,
  LifeBuoy: LifebuoyIcon,
  Sliders: SlidersHorizontalIcon,
  GraduationCap: GraduationCapIcon,
  Camera: CameraIcon,
  FileSpreadsheet: FileCsvIcon,
  AlertCircle: WarningCircleIcon,
  WifiOff: WifiSlashIcon,
  MessageSquare: ChatCircleTextIcon,
  Palette: PaletteIcon,
  BarChart3: ChartBarIcon,
  Truck: TruckIcon,
  Inbox: TrayIcon,
  CheckSquare: CheckSquareIcon,
  PlayCircle: PlayCircleIcon,
  ShieldCheck: ShieldCheckIcon,
  Box: CubeIcon,
  UploadCloud: CloudArrowUpIcon,
  Send: PaperPlaneTiltIcon,
  RefreshCw: ArrowsClockwiseIcon,
  UserCheck: UserCheckIcon,
};

export default function Sidebar({ isMobile = false, onCloseMobile }) {
  const pathname = usePathname();
  const {
    currentRole,
    roleMeta,
    isSidebarCollapsed,
    setIsSidebarCollapsed,
    setIsCommandPaletteOpen,
  } = useRole();

  const [collapsedSections, setCollapsedSections] = useState({});

  const toggleSection = (title) => {
    setCollapsedSections((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const sections = roleMeta?.sections || [];
  const topStripeClass = roleMeta?.topStripeClass || "bg-blue-600";
  const defaultIdentifier = roleMeta?.defaultIdentifier || "ID: UNKNOWN";
  const partnerCard = roleMeta?.partnerCard;
  const currentUser = roleMeta?.sampleUser;

  const activeIconPalette = {
    admin: "text-violet-700",
    school: "text-blue-700",
    teacher: "text-cyan-700",
    reseller: "text-amber-700",
    plant: "text-emerald-700",
  };
  const activeIconColor = activeIconPalette[currentRole] || "text-blue-700";

  // On mobile drawer mode, we are always expanded (not collapsed)
  const isCollapsed = isMobile ? false : isSidebarCollapsed;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#FAD4C0] text-slate-800 select-none overflow-hidden">
      {/* Brand Header */}
      <div className="px-3.5 py-3 flex items-center justify-between shrink-0">
        <Link href={`/${currentRole}`} className="flex items-center gap-2.5 overflow-hidden cursor-pointer">
          <div className="bg-white/85 rounded-lg px-2 py-1 flex items-center justify-center shrink-0 border border-[#E5B49A]/80 shadow-2xs">
            <img
              src={
                currentRole === "admin"
                  ? "/brand/iCardo Console Logo.svg"
                  : currentRole === "reseller"
                  ? "/brand/iCardo Partner Logo.svg"
                  : currentRole === "plant"
                  ? "/brand/iCardo ERP Logo.svg"
                  : "/brand/iCardo Campus Logo.svg"
              }
              alt={
                currentRole === "admin"
                  ? "iCardo Console"
                  : currentRole === "reseller"
                  ? "iCardo Partner"
                  : currentRole === "plant"
                  ? "iCardo ERP"
                  : "iCardo Campus"
              }
              className={
                isCollapsed
                  ? "h-6 w-6 object-contain object-left"
                  : "h-6 w-auto max-w-[155px] object-contain"
              }
            />
          </div>
        </Link>

        {/* Mobile Close Button OR Desktop Collapse Toggle */}
        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-[#FEE9E1]/70 transition-colors"
            aria-label="Close navigation drawer"
          >
            <XIcon size={18} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="p-1.5 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-[#FEE9E1]/70 transition-colors cursor-pointer"
            aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isSidebarCollapsed ? (
              <CaretRightIcon size={16} />
            ) : (
              <CaretLeftIcon size={16} />
            )}
          </button>
        )}
      </div>

      {/* Clean Typographic Role Header (no box, no dot, no icon, no ID) */}
      {!isCollapsed && (() => {
        const roleConfig = ROLE_CONFIGS[currentRole] || ROLE_CONFIGS.school;
        return (
          <div className="px-4 pt-0.5 pb-3 border-b border-[#E5B49A]/65 shrink-0 space-y-0.5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-700">
              {roleConfig.label}
            </div>
            {partnerCard && (
              <div className="text-xs font-medium text-slate-800 truncate">
                {partnerCard.type}: <span className="font-semibold text-slate-950">{partnerCard.name}</span>
              </div>
            )}
          </div>
        );
      })()}

      {/* Navigation Groups List (Collapsible like ReUI reference) */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-2 space-y-4">
        {sections.map((section, idx) => {
          const isSectionClosed = !isCollapsed && collapsedSections[section.title];
          return (
            <div key={idx} className="space-y-0.5">
              {!isCollapsed && (
                <button
                  type="button"
                  onClick={() => toggleSection(section.title)}
                  className="w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-semibold text-slate-700/90 hover:text-slate-950 transition-colors cursor-pointer"
                  title={section.title}
                >
                  <span className="truncate">{section.title}</span>
                  <CaretDownIcon
                    size={14}
                    className={`text-slate-600 transition-transform duration-150 shrink-0 ${
                      isSectionClosed ? "-rotate-90" : ""
                    }`}
                  />
                </button>
              )}

              {!isSectionClosed &&
                section.items.map((item) => {
                  const Icon = ICON_MAP[item.icon] || SquaresFourIcon;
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
                      className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors group cursor-pointer min-h-[34px] ${
                        isActive
                          ? "bg-[#FEE9E1] text-slate-950 font-semibold shadow-2xs border border-[#E5B49A]/80"
                          : "text-slate-800/90 hover:bg-[#FEE9E1]/55 hover:text-slate-950 border border-transparent"
                      }`}
                    >
                      <Icon
                        size={18}
                        weight={isActive ? "duotone" : "regular"}
                        className={`shrink-0 transition-colors ${
                          isActive
                            ? activeIconColor
                            : "text-slate-600 group-hover:text-slate-900"
                        }`}
                      />

                      {!isCollapsed && (
                        <span className="truncate flex-1 min-w-0 leading-snug">
                          {item.label}
                        </span>
                      )}

                      {!isCollapsed && item.pill && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white/80 text-slate-700 border border-[#E5B49A] shrink-0">
                          {item.pill}
                        </span>
                      )}

                      {!isCollapsed && item.badge && (
                        <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-md bg-white/85 text-emerald-800 border border-emerald-200 shrink-0">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
            </div>
          );
        })}
      </nav>

      {/* Bottom Utility Links + User Card Pill */}
      <div className="px-2.5 pt-2 pb-2.5 border-t border-[#E5B49A]/85 space-y-2 shrink-0">
        {!isCollapsed && (
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => setIsCommandPaletteOpen(true)}
              className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] font-medium text-slate-800/90 hover:bg-[#FEE9E1]/55 hover:text-slate-950 transition-colors cursor-pointer"
            >
              <MagnifyingGlassIcon size={18} className="text-slate-600 shrink-0" />
              <span className="flex-1 text-left truncate">Quick Jump</span>
            </button>
            <Link
              href="/"
              onClick={() => {
                if (isMobile) onCloseMobile?.();
              }}
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] font-medium text-slate-800/90 hover:bg-[#FEE9E1]/55 hover:text-slate-950 transition-colors cursor-pointer"
            >
              <HouseIcon size={18} className="text-slate-600 shrink-0" />
              <span className="truncate">Landing & Role Switcher</span>
            </Link>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#FEE9E1]/85 border border-[#E5B49A]/90 shadow-2xs">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <UserCircleIcon size={32} className="text-slate-700 shrink-0" />
            {!isCollapsed && (
              <div className="truncate">
                <div className="text-xs font-semibold text-slate-950 truncate">
                  {currentUser?.name}
                </div>
                <div className="text-[10px] text-slate-600 truncate">
                  {currentUser?.organization}
                </div>
              </div>
            )}
          </div>

          {!isCollapsed && (
            <button
              type="button"
              title="Sign Out"
              onClick={() =>
                alert(
                  "Mock sign out: In production, sessions expire and revoke access server-side."
                )
              }
              className="p-1 rounded-lg text-slate-600 hover:text-rose-700 hover:bg-[#FAD4C0]/70 transition-colors cursor-pointer shrink-0"
              aria-label="Sign out"
            >
              <SignOutIcon size={16} />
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
      className={`hidden lg:flex flex-col h-full transition-all duration-200 shrink-0 ${
        isSidebarCollapsed ? "w-[72px]" : "w-64"
      }`}
    >
      {sidebarContent}
    </aside>
  );
}

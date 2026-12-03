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
    currentUser,
    isSidebarCollapsed,
    setIsSidebarCollapsed,
    setIsCommandPaletteOpen,
  } = useRole();

  const [collapsedSections, setCollapsedSections] = useState({});

  const toggleSection = (title) => {
    setCollapsedSections((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const sections = roleMeta?.sections || [];
  const topStripeClass = roleMeta?.topStripeClass || "bg-[#8A5A2B]";
  const defaultIdentifier = roleMeta?.defaultIdentifier || "ID: UNKNOWN";
  const partnerCard = roleMeta?.partnerCard;

  const activeIconPalette = {
    admin: "text-[#8A5A2B]",
    school: "text-[#8A5A2B]",
    teacher: "text-[#8A5A2B]",
    reseller: "text-[#B5651D]",
    plant: "text-[#4E6E58]",
  };
  const activeIconColor = activeIconPalette[currentRole] || "text-[#8A5A2B]";

  // On mobile drawer mode, we are always expanded (not collapsed)
  const isCollapsed = isMobile ? false : isSidebarCollapsed;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#E9DFCF] text-[#2B2118] select-none overflow-hidden">
      {/* Brand Header */}
      <div
        className={`py-3 flex shrink-0 ${
          isCollapsed
            ? "flex-col items-center gap-2 px-2"
            : "px-3.5 items-center justify-between"
        }`}
      >
        <Link
          href={`/${currentRole}`}
          className="flex items-center justify-center overflow-hidden cursor-pointer shrink-0"
          title={
            currentRole === "admin"
              ? "iCardo Console"
              : currentRole === "reseller"
              ? "iCardo Partner"
              : currentRole === "plant"
              ? "iCardo ERP"
              : "iCardo Campus"
          }
        >
          {isCollapsed ? (
            <div className="w-9 h-9 rounded-xl bg-[#FBF8F3] border border-[#D9CDB8] shadow-2xs flex items-center justify-center font-extrabold text-sm tracking-tight text-[#2B2118]">
              <span className="text-[#8A5A2B]">i</span>C
            </div>
          ) : (
            <div className="bg-[#FBF8F3] rounded-lg px-2 py-1 flex items-center justify-center shrink-0 border border-[#D9CDB8] shadow-2xs">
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
                className="h-6 w-auto max-w-[155px] object-contain"
              />
            </div>
          )}
        </Link>

        {/* Mobile Close Button OR Desktop Collapse Toggle */}
        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-[#7A6A58] hover:text-[#2B2118] hover:bg-[#FBF8F3]/70 transition-colors"
            aria-label="Close navigation drawer"
          >
            <XIcon size={18} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="p-1.5 rounded-lg text-[#7A6A58] hover:text-[#2B2118] hover:bg-[#FBF8F3]/70 transition-colors cursor-pointer"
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
          <div className="px-4 pt-0.5 pb-3 border-b border-[#D9CDB8] shrink-0 space-y-0.5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7A6A58]">
              {roleConfig.label}
            </div>
            {partnerCard && (
              <div className="text-xs font-medium text-[#7A6A58] truncate">
                {partnerCard.type}: <span className="font-semibold text-[#2B2118]">{partnerCard.name}</span>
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
                  className="w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-semibold text-[#7A6A58] hover:text-[#2B2118] transition-colors cursor-pointer"
                  title={section.title}
                >
                  <span className="truncate">{section.title}</span>
                  <CaretDownIcon
                    size={14}
                    className={`text-[#7A6A58] transition-transform duration-150 shrink-0 ${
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
                          ? "bg-[#FBF8F3] text-[#2B2118] font-semibold shadow-2xs border border-[#D9CDB8]"
                          : "text-[#2B2118]/85 hover:bg-[#FBF8F3]/60 hover:text-[#2B2118] border border-transparent"
                      }`}
                    >
                      <Icon
                        size={18}
                        weight={isActive ? "duotone" : "regular"}
                        className={`shrink-0 transition-colors ${
                          isActive
                            ? activeIconColor
                            : "text-[#7A6A58] group-hover:text-[#2B2118]"
                        }`}
                      />

                      {!isCollapsed && (
                        <span className="truncate flex-1 min-w-0 leading-snug">
                          {item.label}
                        </span>
                      )}

                      {!isCollapsed && item.pill && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#FBF8F3] text-[#8A5A2B] border border-[#D9CDB8] shrink-0">
                          {item.pill}
                        </span>
                      )}

                      {!isCollapsed && item.badge && (
                        <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-md bg-[#FBF8F3] text-[#8A5A2B] border border-[#D9CDB8] shrink-0">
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
      <div className="px-2.5 pt-2 pb-2.5 border-t border-[#D9CDB8] space-y-2 shrink-0">
        {!isCollapsed && (
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => setIsCommandPaletteOpen(true)}
              className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] font-medium text-[#2B2118]/85 hover:bg-[#FBF8F3]/60 hover:text-[#2B2118] transition-colors cursor-pointer"
            >
              <MagnifyingGlassIcon size={18} className="text-[#7A6A58] shrink-0" />
              <span className="flex-1 text-left truncate">Quick Jump</span>
            </button>
            <Link
              href="/"
              onClick={() => {
                if (isMobile) onCloseMobile?.();
              }}
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] font-medium text-[#2B2118]/85 hover:bg-[#FBF8F3]/60 hover:text-[#2B2118] transition-colors cursor-pointer"
            >
              <HouseIcon size={18} className="text-[#7A6A58] shrink-0" />
              <span className="truncate">Landing & Role Switcher</span>
            </Link>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#FBF8F3] border border-[#D9CDB8] shadow-2xs">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <UserCircleIcon size={32} className="text-[#2B2118] shrink-0" />
            {!isCollapsed && (
              <div className="truncate">
                <div className="text-xs font-semibold text-[#2B2118] truncate">
                  {currentUser?.name}
                </div>
                <div className="text-[10px] text-[#7A6A58] truncate">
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
              className="p-1 rounded-lg text-[#7A6A58] hover:text-[#A84A3A] hover:bg-[#E9DFCF] transition-colors cursor-pointer shrink-0"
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

"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutGrid,
  Store,
  Building2,
  Package,
  Receipt,
  MapPin,
  Users,
  LifeBuoy,
  ShieldCheck,
  Settings,
  UserCheck,
  CheckSquare,
  FileCheck2,
  Compass,
  Layers,
  FileSpreadsheet,
  ClipboardList,
  Camera,
  Share2,
  PlusCircle,
  History,
  GraduationCap,
  AlertCircle,
  Send,
  UploadCloud,
  MessageSquare,
  WifiOff,
  RefreshCw,
  Palette,
  FolderOpen,
  Truck,
  BarChart3,
  Inbox,
  PlayCircle,
  Box,
  Factory,
  SlidersHorizontal,
  Search,
  Home,
  UserCircle2,
  LogOut,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
} from "@/components/ui/icons";
import { useRole } from "@/context/RoleContext";
import { clearAuthSession } from "@/services/authService";
import ThemeSwitcher from "@/components/ui/ThemeSwitcher";

const ICON_MAP = {
  LayoutGrid,
  Store,
  Building2,
  Package,
  Receipt,
  MapPin,
  Users,
  LifeBuoy,
  ShieldCheck,
  Settings,
  UserCheck,
  CheckSquare,
  FileCheck2,
  Compass,
  Layers,
  FileSpreadsheet,
  ClipboardList,
  Camera,
  Share2,
  PlusCircle,
  History,
  GraduationCap,
  AlertCircle,
  Send,
  UploadCloud,
  MessageSquare,
  WifiOff,
  RefreshCw,
  Palette,
  FolderOpen,
  Truck,
  BarChart3,
  Inbox,
  PlayCircle,
  Box,
  Factory,
  SlidersHorizontal,
};

export default function Sidebar({ isMobile = false, onCloseMobile }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    currentRole,
    switchRole,
    currentUser,
    roleMeta,
    isSidebarCollapsed,
    setIsSidebarCollapsed,
    setIsCommandPaletteOpen,
  } = useRole();

  const [expandedGroups, setExpandedGroups] = useState({});
  const [accountOpen, setAccountOpen] = useState(false);
  const [allowWidthTransition, setAllowWidthTransition] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => {
    setAccountOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e) {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === "Escape") {
        setAccountOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const sections = roleMeta?.sections || [];
  const primarySection = sections[0] || { title: "Workspace", items: [] };
  const secondarySection = sections[1] || null;
  const topPinnedItems = (primarySection.items || []).filter(
    (item, idx) => idx === 0 || item.pinned
  );
  const primarySubItems = (primarySection.items || []).filter(
    (item, idx) => idx !== 0 && !item.pinned
  );

  const isPanelCollapsed = isMobile ? false : isSidebarCollapsed;

  // Resolve single most specific active path
  const allItems = sections.flatMap((s) => s.items);
  const bestActivePath =
    allItems
      .map((i) => i.path)
      .filter(
        (p) =>
          pathname === p ||
          (p !== `/${currentRole}` && pathname?.startsWith(`${p}/`))
      )
      .sort((a, b) => b.length - a.length)[0] || null;

  const isGroupActive = (items = []) =>
    items.some((i) => i.path === bestActivePath);

  const toggleGroup = (title, currentlyOpen) => {
    setExpandedGroups((prev) => ({ ...prev, [title]: !currentlyOpen }));
  };

  const rolesList = [
    { key: "admin", label: "Platform Admin", icon: ShieldCheck },
    { key: "school", label: "School Admin", icon: Building2 },
    { key: "teacher", label: "Teacher", icon: GraduationCap },
    { key: "reseller", label: "Reseller", icon: Store },
    { key: "plant", label: "Plant Operator", icon: Factory },
  ];

  // Compact rail icons map directly to the active role's routes (up to 8 primary/secondary shortcuts)
  const railRouteItems = allItems.slice(0, 8);

  const handleSignOut = () => {
    clearAuthSession();
    setAccountOpen(false);
    if (isMobile) onCloseMobile?.();
    router.push("/#signin");
  };

  const primaryGroupOpen =
    expandedGroups[primarySection.title] !== undefined
      ? expandedGroups[primarySection.title]
      : true;

  const secondaryGroupOpen = secondarySection
    ? expandedGroups[secondarySection.title] !== undefined
      ? expandedGroups[secondarySection.title]
      : isGroupActive(secondarySection.items)
    : false;

  const sidebarContent = (
    <div
      className={`relative flex h-full gap-3 select-none overflow-visible ${
        isMobile ? "bg-[var(--background)] p-3" : ""
      }`}
    >
      {/* Centered Circular Expand Button on Vertical Dividing Seam when Collapsed */}
      {!isMobile && isPanelCollapsed && (
        <button
          type="button"
          onClick={() => {
            setAllowWidthTransition(true);
            setIsSidebarCollapsed(false);
          }}
          title="Expand navigation"
          aria-label="Expand navigation"
          className="absolute -right-2.5 translate-x-1/2 top-1/2 -translate-y-1/2 z-40 w-6 h-6 rounded-full bg-[var(--shell-sheet)] border border-[var(--shell-line)] shadow-sm flex items-center justify-center text-[var(--shell-ink-icon)] hover:text-[var(--foreground)] hover:bg-[var(--accent)] transition-colors cursor-pointer"
        >
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
        </button>
      )}

      {/* Compact Floating Icon Rail (52px Plenora Rail) */}
      <div className="w-[52px] shrink-0 flex flex-col items-center justify-between py-2.5 h-full">
        {/* Top User Circle Avatar inside Pill Capsule */}
        <div className="relative" ref={accountRef}>
          <div className="p-1.5 rounded-full bg-[var(--shell-sheet)] border border-[var(--shell-line)] flex flex-col items-center">
            <button
              type="button"
              onClick={() => setAccountOpen((prev) => !prev)}
              title={`${currentUser?.name || "Account"} (${roleMeta?.shortName || ""})`}
              aria-label="Open account menu"
              aria-expanded={accountOpen}
              className="w-[34px] h-[34px] rounded-full flex items-center justify-center text-[var(--shell-ink-icon)] hover:bg-[var(--accent)] hover:text-[var(--shell-ink)] transition-colors cursor-pointer"
            >
              <UserCircle2 className="w-5 h-5" strokeWidth={1.65} />
            </button>
          </div>

          {accountOpen && (
            <div className="absolute left-full top-0 ml-2.5 w-60 bg-[var(--shell-sheet)] border border-[var(--shell-line)] rounded-[var(--radius-panel)] shadow-xl overflow-hidden z-40 origin-top-left animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3.5 py-3 border-b border-[var(--border-subtle)]">
                <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  {currentUser?.name}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">
                  {currentUser?.email}
                </div>
                <div className="text-[11px] text-[var(--text-secondary)] truncate mt-0.5">
                  {roleMeta?.name}
                </div>
              </div>

              <div className="px-3.5 py-2 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--text-muted)]">Theme</span>
                <ThemeSwitcher variant="dropdown" />
              </div>

              <div className="p-1.5 border-b border-[var(--border-subtle)] space-y-0.5">
                {rolesList.map((r) => {
                  const isCurrent = currentRole === r.key;
                  const RIcon = r.icon;
                  return (
                    <button
                      key={r.key}
                      type="button"
                      onClick={() => {
                        switchRole(r.key);
                        setAccountOpen(false);
                        if (isMobile) onCloseMobile?.();
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                        isCurrent
                          ? "bg-[var(--bg-secondary)] text-[var(--text-primary)] font-medium"
                          : "text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <RIcon className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>{r.label}</span>
                      </span>
                      {isCurrent && <Check className="w-3.5 h-3.5 text-[var(--text-primary)]" />}
                    </button>
                  );
                })}
              </div>

              <div className="p-1.5 space-y-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    if (isMobile) onCloseMobile?.();
                    router.push(currentRole === "admin" ? "/admin/settings" : `/${currentRole}`);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Preferences</span>
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 font-medium transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Middle Route Icons Pill Capsule */}
        <div
          data-sidebar-surface
          className="p-1.5 rounded-full bg-[var(--shell-sheet)] border border-[var(--shell-line)] flex flex-col items-center gap-1.5 my-auto"
        >
          {railRouteItems.map((item) => {
            const Icon = ICON_MAP[item.icon] || LayoutGrid;
            const active = item.path === bestActivePath;
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => {
                  if (isMobile) onCloseMobile?.();
                }}
                aria-label={item.label}
                className={`relative group w-[34px] h-[34px] rounded-full flex items-center justify-center transition-colors ${
                  active
                    ? "bg-[var(--accent)] text-[var(--shell-ink)] font-semibold"
                    : "text-[var(--shell-ink-icon)] hover:bg-[var(--shell-tint)] hover:text-[var(--shell-ink)]"
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={1.75} />
                <span
                  role="tooltip"
                  className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-100 absolute left-full ml-2.5 px-2.5 py-1 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-[11px] font-medium whitespace-nowrap shadow-md z-50"
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>

        {/* Bottom Utility Capsule */}
        <div className="flex flex-col items-center">
          <div
            data-sidebar-surface
            className="p-1.5 rounded-full bg-[var(--shell-sheet)] border border-[var(--shell-line)] flex flex-col items-center gap-1.5"
          >
            <Link
              href="/"
              onClick={() => {
                if (isMobile) onCloseMobile?.();
              }}
              aria-label="Home"
              className="relative group w-[34px] h-[34px] rounded-full flex items-center justify-center text-[var(--shell-ink-icon)] hover:bg-[var(--shell-tint)] hover:text-[var(--shell-ink)] transition-colors"
            >
              <Home className="w-4 h-4" strokeWidth={1.75} />
              <span
                role="tooltip"
                className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-100 absolute left-full ml-2.5 px-2.5 py-1 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-[11px] font-medium whitespace-nowrap shadow-md z-50"
              >
                Landing Home
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setIsCommandPaletteOpen(true)}
              aria-label="Search (Ctrl+K)"
              className="relative group w-[34px] h-[34px] rounded-full flex items-center justify-center text-[var(--shell-ink-icon)] hover:bg-[var(--shell-tint)] hover:text-[var(--shell-ink)] transition-colors cursor-pointer"
            >
              <span className="relative flex items-center justify-center w-6 h-6 rounded-full bg-[var(--accent)] text-[var(--shell-ink)]">
                <Search className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span className="w-2 h-2 rounded-full bg-[var(--success)] ring-1 ring-[var(--shell-sheet)] absolute -bottom-0.5 -right-0.5" />
              </span>
              <span
                role="tooltip"
                className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-100 absolute left-full ml-2.5 px-2.5 py-1 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-[11px] font-medium whitespace-nowrap shadow-md z-50"
              >
                Quick Search (Ctrl+K)
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Clean Rounded Navigation Panel (220px Plenora Sidebar) */}
      {!isPanelCollapsed && (
        <div
          data-sidebar-surface
          data-sidebar-panel
          className="flex-1 min-w-0 h-full rounded-[var(--radius-panel)] bg-[var(--shell-panel)] border border-[var(--shell-line)] flex flex-col overflow-hidden animate-in fade-in duration-150"
        >
          {/* Role Header + Collapse Toggle */}
          <div className="px-3 pt-4 pb-2 shrink-0">
            <div className="px-2.5 py-1.5 flex items-center justify-between">
              <span className="text-[14px] font-medium text-[var(--foreground)] truncate">
                {roleMeta?.shortName || roleMeta?.name || "Admin"}
              </span>

              {isMobile ? (
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close menu"
                  className="p-1 rounded-full text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--shell-tint)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAllowWidthTransition(true);
                    setIsSidebarCollapsed(true);
                  }}
                  aria-label="Collapse navigation"
                  title="Collapse navigation"
                  className="p-1 rounded-full text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--shell-tint)] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Navigation Body */}
          <nav
            aria-label="Primary navigation"
            className="flex-1 min-h-0 overflow-y-auto px-3 pb-4 pt-1 space-y-2"
          >
            {/* Top Pinned Items (Overview + Pinned shortcuts such as Guided Setup) */}
            {topPinnedItems.length > 0 && (
              <div className="space-y-1">
                {topPinnedItems.map((pinnedItem) => {
                  const PinnedIcon = ICON_MAP[pinnedItem.icon] || LayoutGrid;
                  const isPinnedActive = pinnedItem.path === bestActivePath;
                  return (
                    <Link
                      key={pinnedItem.path}
                      href={pinnedItem.path}
                      onClick={() => {
                        if (isMobile) onCloseMobile?.();
                      }}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-full text-[13px] font-medium transition-colors ${
                        isPinnedActive
                          ? "bg-[var(--accent)] text-[var(--foreground)]"
                          : "text-[var(--muted-foreground)] hover:bg-[var(--shell-tint)] hover:text-[var(--foreground)]"
                      }`}
                    >
                      <PinnedIcon
                        className={`w-4 h-4 shrink-0 ${
                          isPinnedActive ? "text-[var(--shell-ink)]" : "text-[var(--shell-ink-icon)]"
                        }`}
                        strokeWidth={1.75}
                      />
                      <span className="truncate">{pinnedItem.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Group 1: Primary (e.g. Workspace) */}
            {primarySubItems.length > 0 && (
              <div className="space-y-1 pt-1">
                <button
                  type="button"
                  onClick={() => toggleGroup(primarySection.title, primaryGroupOpen)}
                  aria-expanded={primaryGroupOpen}
                  className="w-full flex items-center gap-2 px-3 pt-2 pb-1 text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
                >
                  <ChevronRight
                    className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                      primaryGroupOpen ? "rotate-90" : "rotate-0"
                    }`}
                    strokeWidth={1.75}
                  />
                  <span className="truncate">{primarySection.title}</span>
                </button>

                <div className="id-collapse" data-open={primaryGroupOpen}>
                  <div className="id-collapse-inner space-y-1">
                    {primarySubItems.map((item) => {
                      const Icon = ICON_MAP[item.icon] || LayoutGrid;
                      const active = item.path === bestActivePath;
                      return (
                        <Link
                          key={item.path}
                          href={item.path}
                          onClick={() => {
                            if (isMobile) onCloseMobile?.();
                          }}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-full text-[13px] font-medium transition-colors ${
                            active
                              ? "bg-[var(--accent)] text-[var(--foreground)]"
                              : "text-[var(--muted-foreground)] hover:bg-[var(--shell-tint)] hover:text-[var(--foreground)]"
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              active ? "text-[var(--shell-ink)]" : "text-[var(--shell-ink-icon)]"
                            }`}
                            strokeWidth={1.75}
                          />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Group 2: Secondary (e.g. Governance) */}
            {secondarySection && (
              <div className="space-y-1 pt-1">
                <button
                  type="button"
                  onClick={() => toggleGroup(secondarySection.title, secondaryGroupOpen)}
                  aria-expanded={secondaryGroupOpen}
                  className="w-full flex items-center gap-2 px-3 pt-2 pb-1 text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
                >
                  <ChevronRight
                    className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                      secondaryGroupOpen ? "rotate-90" : "rotate-0"
                    }`}
                    strokeWidth={1.75}
                  />
                  <span className="truncate">{secondarySection.title}</span>
                </button>

                <div className="id-collapse" data-open={secondaryGroupOpen}>
                  <div className="id-collapse-inner space-y-1">
                    {secondarySection.items.map((item) => {
                      const Icon = ICON_MAP[item.icon] || LayoutGrid;
                      const active = item.path === bestActivePath;
                      return (
                        <Link
                          key={item.path}
                          href={item.path}
                          onClick={() => {
                            if (isMobile) onCloseMobile?.();
                          }}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-full text-[13px] font-medium transition-colors ${
                            active
                              ? "bg-[var(--accent)] text-[var(--foreground)]"
                              : "text-[var(--muted-foreground)] hover:bg-[var(--shell-tint)] hover:text-[var(--foreground)]"
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              active ? "text-[var(--shell-ink)]" : "text-[var(--shell-ink-icon)]"
                            }`}
                            strokeWidth={1.75}
                          />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </nav>
        </div>
      )}
    </div>
  );

  if (isMobile) {
    return (
      <aside className="w-[292px] max-w-[85vw] h-full shadow-2xl">
        {sidebarContent}
      </aside>
    );
  }

  return (
    <aside
      data-desktop-sidebar
      className={`hidden lg:flex flex-col h-full shrink-0 z-30 ${
        allowWidthTransition ? "transition-[width] duration-200 ease-[var(--ease-standard)]" : ""
      } ${isPanelCollapsed ? "w-[52px]" : "w-[284px]"}`}
    >
      {sidebarContent}
    </aside>
  );
}

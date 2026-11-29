"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ROLE_DEFINITIONS } from "@/config/navigation";

const RoleContext = createContext(null);

export function RoleProvider({ children, initialRole = "school" }) {
  const pathname = usePathname();
  const router = useRouter();

  // Determine initial role from URL if matching known prefix
  const getRoleFromPath = (path) => {
    if (!path) return initialRole;
    if (path.startsWith("/admin")) return "admin";
    if (path.startsWith("/school")) return "school";
    if (path.startsWith("/teacher")) return "teacher";
    if (path.startsWith("/reseller")) return "reseller";
    if (path.startsWith("/plant")) return "plant";
    return initialRole;
  };

  const [currentRole, setCurrentRole] = useState(() => getRoleFromPath(pathname));
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  // Sync role when pathname changes
  useEffect(() => {
    const roleFromPath = getRoleFromPath(pathname);
    if (roleFromPath && roleFromPath !== currentRole) {
      setCurrentRole(roleFromPath);
    }
  }, [pathname]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (isMobileNavOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileNavOpen]);

  // Close mobile nav on route change
  useEffect(() => {
    setIsMobileNavOpen(false);
  }, [pathname]);

  // Global Keyboard shortcuts: Cmd+K / Ctrl+K for search
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
      if (e.key === "Escape" && isMobileNavOpen) {
        setIsMobileNavOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileNavOpen]);

  const switchRole = (newRole) => {
    if (ROLE_DEFINITIONS[newRole]) {
      setCurrentRole(newRole);
      // Navigate to base route of the new role
      router.push(`/${newRole}`);
    }
  };

  const roleMeta = ROLE_DEFINITIONS[currentRole] || ROLE_DEFINITIONS.school;

  return (
    <RoleContext.Provider
      value={{
        currentRole,
        setCurrentRole,
        switchRole,
        roleMeta,
        currentUser: roleMeta.sampleUser,
        isMobileNavOpen,
        setIsMobileNavOpen,
        isSidebarCollapsed,
        setIsSidebarCollapsed,
        isCommandPaletteOpen,
        setIsCommandPaletteOpen,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error("useRole must be used within a RoleProvider");
  }
  return context;
}

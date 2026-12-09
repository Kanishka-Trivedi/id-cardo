"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, useSyncExternalStore, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ROLE_DEFINITIONS } from "@/config/navigation";
import { useWorkflow } from "@/context/WorkflowContext";
import { AUTH_CHANGED_EVENT, getAuthSession } from "@/services/authService";

const RoleContext = createContext(null);
const SIDEBAR_STORAGE_KEY = "id_cardo_sidebar_collapsed";
const SIDEBAR_COLLAPSE_EVENT = "id-cardo-sidebar-collapse-change";

function getSidebarSnapshot() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function getSidebarServerSnapshot() {
  return false;
}

function subscribeSidebar(callback) {
  if (typeof window === "undefined") return () => {};
  const handler = (e) => {
    if (e?.type === "storage" && e.key !== SIDEBAR_STORAGE_KEY) return;
    callback();
  };
  window.addEventListener(SIDEBAR_COLLAPSE_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(SIDEBAR_COLLAPSE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function RoleProvider({ children, initialRole = "school" }) {
  const pathname = usePathname();
  const router = useRouter();
  const { workflowState } = useWorkflow();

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
  const [authSession, setAuthSession] = useState(null);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const isSidebarCollapsed = useSyncExternalStore(
    subscribeSidebar,
    getSidebarSnapshot,
    getSidebarServerSnapshot
  );
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  // Sync root class with collapsed state for zero-flash hydration
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("sidebar-collapsed", isSidebarCollapsed);
    }
  }, [isSidebarCollapsed]);

  const setIsSidebarCollapsed = useCallback((val) => {
    const prev = getSidebarSnapshot();
    const next = typeof val === "function" ? val(prev) : Boolean(val);
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
    } catch {}
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("sidebar-collapsed", next);
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(SIDEBAR_COLLAPSE_EVENT));
    }
  }, []);

  // Subscribe to authenticated session changes once on mount, and sync on pathname change
  useEffect(() => {
    const syncAuth = () => setAuthSession(getAuthSession());
    syncAuth();
    window.addEventListener(AUTH_CHANGED_EVENT, syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener(AUTH_CHANGED_EVENT, syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  useEffect(() => {
    setAuthSession(getAuthSession());
  }, [pathname]);

  // Sync role when pathname changes
  useEffect(() => {
    const roleFromPath = getRoleFromPath(pathname);
    if (roleFromPath && roleFromPath !== currentRole) {
      setCurrentRole(roleFromPath);
    }
  }, [pathname]);

  // Lock body scroll only while mobile drawer is open
  useEffect(() => {
    if (!isMobileNavOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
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

  const baseRoleMeta = ROLE_DEFINITIONS[currentRole] || ROLE_DEFINITIONS.school;

  const { roleMeta, currentUser } = useMemo(() => {
    // 1. Honor active authenticated Teacher session (school, classes, permissions)
    if (currentRole === "teacher" && authSession?.role === "teacher") {
      const classSummary =
        (authSession.assignedClasses || [])
          .map((c) => c.label || c.grade || c.id)
          .join(", ") || "Assigned Cohort";
      const teacherUser = {
        ...baseRoleMeta.sampleUser,
        name: authSession.name || "Assigned Class Teacher",
        email: authSession.email || authSession.phone || baseRoleMeta.sampleUser.email,
        designation: authSession.designation || "Class Teacher",
        organization: authSession.schoolName || baseRoleMeta.sampleUser.organization,
      };
      return {
        roleMeta: {
          ...baseRoleMeta,
          defaultIdentifier: authSession.schoolId ? `SCHOOL: ${authSession.schoolId}` : baseRoleMeta.defaultIdentifier,
          partnerCard: {
            type: "Assigned Scope",
            name: classSummary,
          },
          sampleUser: teacherUser,
        },
        currentUser: teacherUser,
      };
    }

    // 2. Honor active authenticated School Admin session if matching schoolId
    if (currentRole === "school" && authSession?.role === "school" && authSession.schoolName) {
      const schoolUser = {
        ...baseRoleMeta.sampleUser,
        name: authSession.name || baseRoleMeta.sampleUser.name,
        email: authSession.email || baseRoleMeta.sampleUser.email,
        organization: authSession.schoolName,
      };
      return {
        roleMeta: {
          ...baseRoleMeta,
          sampleUser: schoolUser,
        },
        currentUser: schoolUser,
      };
    }

    const isCustomSchoolSession =
      workflowState && workflowState.scenario !== "existing_school";
    if (!isCustomSchoolSession) {
      return {
        roleMeta: baseRoleMeta,
        currentUser: baseRoleMeta.sampleUser,
      };
    }

    const draft = workflowState.schoolOnboardingDraft || {};
    const reg = workflowState.registeredSchoolRecord || {};

    if (currentRole === "teacher") {
      const invitedTeacher = (workflowState.customStaff || []).find((s) => s.role !== "School Admin");
      const firstClass = (workflowState.customClasses || [])[0];
      const teacherUser = {
        ...baseRoleMeta.sampleUser,
        name: invitedTeacher?.name || "Assigned Class Teacher",
        email: invitedTeacher?.email || baseRoleMeta.sampleUser.email,
        organization: draft.schoolName || reg.name || "New School Campus",
      };
      return {
        roleMeta: {
          ...baseRoleMeta,
          partnerCard: {
            type: "Assigned Scope",
            name: invitedTeacher?.scope || (firstClass ? `${firstClass.grade} - ${firstClass.sections?.[0] || "A"}` : "Assigned Cohort"),
          },
          sampleUser: teacherUser,
        },
        currentUser: teacherUser,
      };
    }

    if (currentRole !== "school") {
      return {
        roleMeta: baseRoleMeta,
        currentUser: baseRoleMeta.sampleUser,
      };
    }
    const resellerName =
      reg.assignedResellerName ||
      draft.previewReseller?.resellerName ||
      "Pending Admin Allocation";

    const dynamicUser = {
      ...baseRoleMeta.sampleUser,
      name: draft.principalName || reg.principalName || "School Administrator",
      email: draft.principalEmail || reg.email || baseRoleMeta.sampleUser.email,
      organization: draft.schoolName || reg.name || "New School Campus",
    };

    const dynamicMeta = {
      ...baseRoleMeta,
      defaultIdentifier: draft.udise ? `UDISE: ${draft.udise}` : "NEW CAMPUS",
      partnerCard: {
        type: "Assigned Reseller",
        name: resellerName,
      },
      sampleUser: dynamicUser,
    };

    return {
      roleMeta: dynamicMeta,
      currentUser: dynamicUser,
    };
  }, [currentRole, baseRoleMeta, workflowState, authSession]);

  return (
    <RoleContext.Provider
      value={{
        currentRole,
        authSession,
        setCurrentRole,
        switchRole,
        roleMeta,
        currentUser,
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

"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ROLE_DEFINITIONS } from "@/config/navigation";
import { useWorkflow } from "@/context/WorkflowContext";

const RoleContext = createContext(null);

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

  const baseRoleMeta = ROLE_DEFINITIONS[currentRole] || ROLE_DEFINITIONS.school;

  const { roleMeta, currentUser } = useMemo(() => {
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
  }, [currentRole, baseRoleMeta, workflowState]);

  return (
    <RoleContext.Provider
      value={{
        currentRole,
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

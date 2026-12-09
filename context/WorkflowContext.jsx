"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  WORKFLOW_STORAGE_KEY,
  STEP_STATES,
  ORDER_LIFECYCLE_STAGES,
  ROLE_LABELS,
  recognizeExistingSchoolState,
  buildScenarioState,
  calculateOnboardingProgress,
  calculateOrderProgress,
  calculateOrderCost,
  computeNextActionForRole,
} from "@/services/workflowEngine";
import { platformService } from "@/services/platformService";
import { registerAccountRecord } from "@/services/authService";
import { toast } from "@/components/ui/shadcn/overlays";

const WorkflowContext = createContext(null);

export function WorkflowProvider({ children }) {
  const [workflowState, setWorkflowState] = useState(() => recognizeExistingSchoolState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(WORKFLOW_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.schoolOnboardingSteps && Array.isArray(parsed.orders)) {
          setWorkflowState(parsed);
        }
      }
    } catch {
      // Fallback safely to live service recognition
    }
    setHydrated(true);
  }, []);

  const persist = useCallback((updater) => {
    setWorkflowState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      try {
        window.localStorage.setItem(WORKFLOW_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors in demo storage
      }
      return next;
    });
  }, []);

  // Cross-tab synchronization
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === WORKFLOW_STORAGE_KEY && e.newValue) {
        try {
          setWorkflowState(JSON.parse(e.newValue));
        } catch {
          // Ignore malformed payload
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const appendAudit = (prev, actor, role, action) => [
    {
      id: `WF-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      actor,
      role,
      action,
      timestamp: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
    },
    ...(prev.auditTrail || []).slice(0, 29),
  ];

  const switchScenario = useCallback(
    (scenarioKey) => {
      const next = buildScenarioState(scenarioKey);
      persist((prev) => ({
        ...next,
        registeredAccounts: prev.registeredAccounts || [],
        registeredSchools: prev.registeredSchools || [],
        registeredSchoolRecord:
          scenarioKey === "existing_school" ? null : prev.registeredSchoolRecord || null,
      }));
      const labels = {
        existing_school: "Existing Verified School (Setup Complete)",
        partial_setup: "Partially Onboarded School (Resume Setup)",
        new_school: "First-Time New School (Fresh Onboarding)",
      };
      toast.info(`Switched workflow scenario: ${labels[scenarioKey] || scenarioKey}`);
    },
    [persist]
  );

  const markStepViewed = useCallback(
    (stepId) => {
      persist((prev) => {
        const curr = prev.schoolOnboardingSteps?.[stepId];
        if (!curr || curr.status !== STEP_STATES.NOT_STARTED) return prev;
        return {
          ...prev,
          schoolOnboardingSteps: {
            ...prev.schoolOnboardingSteps,
            [stepId]: { ...curr, status: STEP_STATES.VIEWED, updatedAt: "Viewed" },
          },
        };
      });
    },
    [persist]
  );

  const saveOnboardingDraft = useCallback(
    (stepId, draftUpdates = {}, markComplete = false) => {
      persist((prev) => {
        const nextStatus = markComplete ? STEP_STATES.COMPLETED : STEP_STATES.SAVED;
        const nextSteps = {
          ...prev.schoolOnboardingSteps,
          [stepId]: {
            ...(prev.schoolOnboardingSteps?.[stepId] || {}),
            status: nextStatus,
            updatedAt: markComplete ? "Completed just now" : "Draft saved",
          },
        };
        return {
          ...prev,
          schoolOnboardingDraft: {
            ...prev.schoolOnboardingDraft,
            ...draftUpdates,
          },
          schoolOnboardingSteps: nextSteps,
          auditTrail: appendAudit(
            prev,
            "School Admin",
            "school",
            `${markComplete ? "Completed" : "Saved draft for"} onboarding step "${stepId}".`
          ),
        };
      });
    },
    [persist]
  );

  const submitVerificationForAdmin = useCallback(
    async (draftData) => {
      const allocation = await platformService.simulateAllocation(
        draftData.pincode,
        draftData.district,
        draftData.state
      );
      const hasReseller = Boolean(allocation?.resellerId);
      const rawKey = String(draftData.udise || draftData.schoolName || "001")
        .replace(/[^a-zA-Z0-9]/g, "")
        .slice(-6)
        .toUpperCase();
      const schoolId = `SCH-NEW-${rawKey || "001"}`;
      const schoolRecord = {
        id: schoolId,
        name: draftData.schoolName || "Newly Registered School",
        shortName: (draftData.schoolName || "New School").slice(0, 22),
        udise: draftData.udise || "PENDING-UDISE",
        board: draftData.board || "CBSE",
        affiliationNo: draftData.affiliationNo || draftData.udise || "PENDING-AFF",
        address: draftData.address || "Campus Address Provided",
        city: draftData.city || draftData.district || "New Delhi",
        district: draftData.district || "Central Delhi",
        state: draftData.state || "Delhi",
        pincode: draftData.pincode || "110001",
        zone: allocation?.zone || "North Zone",
        principalName: draftData.principalName || "School Principal",
        email: draftData.principalEmail || "principal@school.edu.in",
        phone: draftData.principalPhone || "+91 98000 00000",
        studentCount: 0,
        classesCount: 0,
        verificationStatus: hasReseller ? "pending_verification" : "unassigned",
        assignedResellerId: allocation?.resellerId || null,
        assignedResellerName: allocation?.resellerName || "Unassigned Fallback Queue",
        allocationType: allocation?.level || "Awaiting Territory Verification",
        allocatedAt: "Just submitted",
        activeOrders: 0,
        cardsManufactured: 0,
        certificateDoc: draftData.verificationDocName || "Affiliation_Document.pdf",
        isNewRegistration: true,
      };

      persist((prev) => {
        const existingSchools = prev.registeredSchools || [];
        const withoutSame = existingSchools.filter(
          (s) =>
            s.id !== schoolRecord.id &&
            s.email?.toLowerCase() !== schoolRecord.email?.toLowerCase()
        );
        return {
          ...prev,
          registeredSchools: [schoolRecord, ...withoutSame],
          registeredSchoolRecord: schoolRecord,
          schoolOnboardingDraft: {
            ...prev.schoolOnboardingDraft,
            ...draftData,
            previewReseller: allocation,
          },
          schoolOnboardingSteps: {
            ...prev.schoolOnboardingSteps,
            welcome: { status: STEP_STATES.COMPLETED, updatedAt: "Completed" },
            profile: { status: STEP_STATES.COMPLETED, updatedAt: "Saved & locked" },
            verification: { status: STEP_STATES.WAITING, owner: "admin", updatedAt: "Awaiting Platform Admin" },
            reseller: {
              status: hasReseller ? STEP_STATES.WAITING : STEP_STATES.BLOCKED,
              owner: "admin",
              updatedAt: hasReseller ? `Matched preview: ${allocation.resellerId}` : "Fallback Queue",
            },
          },
          platformQueues: {
            ...prev.platformQueues,
            pendingSchoolVerifications: (prev.platformQueues?.pendingSchoolVerifications || 0) + 1,
          },
          auditTrail: appendAudit(
            prev,
            draftData.principalName || "School Admin",
            "school",
            `Submitted institutional verification for ${draftData.schoolName || "new school"} (PIN ${draftData.pincode}).`
          ),
        };
      });
      toast.success("Submitted institutional documents to Platform Admin verification queue.");
    },
    [persist]
  );

  const registerUserAccount = useCallback(
    ({ role, email, password, name, schoolName, phone, schoolId }) => {
      if (!email || !password) return;
      const normalizedEmail = String(email).trim().toLowerCase();
      registerAccountRecord({ role, email: normalizedEmail, password, name, schoolName, phone, schoolId });
      persist((prev) => {
        const filtered = (prev.registeredAccounts || []).filter(
          (acc) => acc.email.toLowerCase() !== normalizedEmail || acc.role !== role
        );
        return {
          ...prev,
          registeredAccounts: [
            {
              role,
              email: normalizedEmail,
              password,
              name: name || normalizedEmail,
              schoolName: schoolName || "",
              createdAt: "Just now",
            },
            ...filtered,
          ],
        };
      });
    },
    [persist]
  );

  const syncAcceptedTeacherInvitation = useCallback(
    (invitation) => {
      if (!invitation) return;
      persist((prev) => {
        const classLabels = (invitation.assignedClasses || []).map(
          (c) => c.label || c.grade || c.id
        );
        const staffEntry = {
          id: invitation.id,
          name: invitation.fullName,
          email: invitation.email || invitation.phone,
          phone: invitation.phone,
          role: invitation.designation || "Class Teacher",
          scope: classLabels.join(", ") || "Assigned Cohort",
          assignedClasses: invitation.assignedClasses || [],
          permissions: invitation.permissions || [],
          status: "active",
          mfaStatus: "OTP + Password Verified",
          activatedAt: "Just now",
        };
        const withoutOld = (prev.customStaff || []).filter(
          (s) =>
            s.id !== invitation.id &&
            (invitation.email ? s.email?.toLowerCase() !== invitation.email?.toLowerCase() : s.phone !== invitation.phone)
        );
        return {
          ...prev,
          customStaff: [staffEntry, ...withoutOld],
          auditTrail: appendAudit(
            prev,
            invitation.fullName,
            "teacher",
            `Activated private WhatsApp invitation for ${invitation.schoolName} (${classLabels.join(", ")}).`
          ),
        };
      });
    },
    [persist]
  );

  const recordTeacherBatchSubmission = useCallback(
    (batchPayload) => {
      const batch = {
        id: `BAT-SUB-${Date.now().toString().slice(-5)}`,
        classId: batchPayload.classId || "class-6a",
        classGrade: batchPayload.classGrade || "Class 6",
        section: batchPayload.section || "A",
        teacherName: batchPayload.teacherName || "Assigned Class Teacher",
        teacherEmail: batchPayload.teacherEmail || "",
        schoolId: batchPayload.schoolId || "SCH-000101",
        submittedAt: "Just now",
        totalStudents: Number(batchPayload.totalStudents || 1),
        consentVerifiedCount: Number(batchPayload.completedCount || batchPayload.totalStudents || 1),
        consentPendingCount: 0,
        photosApprovedCount: Number(batchPayload.photoCount || 0),
        photosPendingCount: Math.max(0, Number(batchPayload.totalStudents || 1) - Number(batchPayload.photoCount || 0)),
        status: "pending_review",
        notes: batchPayload.notes || "Submitted from Teacher workspace.",
      };
      persist((prev) => ({
        ...prev,
        submittedTeacherBatches: [
          batch,
          ...(prev.submittedTeacherBatches || []).filter((b) => b.classId !== batch.classId || b.status !== "pending_review"),
        ],
        auditTrail: appendAudit(
          prev,
          batch.teacherName,
          "teacher",
          `Submitted ${batch.classGrade}-${batch.section} (${batch.totalStudents} students) for School Admin review.`
        ),
      }));
      return batch;
    },
    [persist]
  );

  const adminApproveVerification = useCallback(
    async (approved = true, reason = "", overrideReseller = null, targetSchoolId = null) => {
      const draftSnapshot = workflowState.schoolOnboardingDraft || {};
      const resolvedAllocation =
        overrideReseller ||
        draftSnapshot.previewReseller ||
        (await platformService.simulateAllocation(
          draftSnapshot.pincode || "110022",
          draftSnapshot.district,
          draftSnapshot.state
        ));

      persist((prev) => {
        const activeTargetId = targetSchoolId || prev.registeredSchoolRecord?.id;
        const allocation =
          overrideReseller ||
          prev.schoolOnboardingDraft?.previewReseller ||
          resolvedAllocation;
        const resellerAssigned = Boolean(allocation?.resellerId);

        if (!approved) {
          const updatedSchools = (prev.registeredSchools || []).map((s) =>
            s.id === activeTargetId
              ? {
                  ...s,
                  verificationStatus: "rejected",
                  verificationNotes: reason || "Returned for document clarification",
                }
              : s
          );
          const isCurrentActive =
            !activeTargetId || activeTargetId === prev.registeredSchoolRecord?.id;
          return {
            ...prev,
            registeredSchools: updatedSchools,
            registeredSchoolRecord:
              isCurrentActive && prev.registeredSchoolRecord
                ? {
                    ...prev.registeredSchoolRecord,
                    verificationStatus: "rejected",
                    verificationNotes: reason || "Returned for document clarification",
                  }
                : prev.registeredSchoolRecord,
            schoolOnboardingSteps: isCurrentActive
              ? {
                  ...prev.schoolOnboardingSteps,
                  verification: {
                    status: STEP_STATES.REJECTED,
                    owner: "school",
                    updatedAt: reason || "Returned for document clarification",
                  },
                }
              : prev.schoolOnboardingSteps,
            auditTrail: appendAudit(
              prev,
              "Platform Admin",
              "admin",
              `Rejected institutional verification: ${reason || "Clarification required"}.`
            ),
          };
        }

        const updatedSchools = (prev.registeredSchools || []).map((s) =>
          s.id === activeTargetId
            ? {
                ...s,
                verificationStatus: "verified",
                assignedResellerId: allocation?.resellerId || s.assignedResellerId,
                assignedResellerName: allocation?.resellerName || s.assignedResellerName,
                allocationType: allocation?.level || s.allocationType,
              }
            : s
        );

        const matchedSchool =
          updatedSchools.find((s) => s.id === activeTargetId) || prev.registeredSchoolRecord;

        return {
          ...prev,
          registeredSchools: updatedSchools,
          schoolOnboardingDraft: matchedSchool
            ? {
                ...prev.schoolOnboardingDraft,
                schoolName: matchedSchool.name,
                udise: matchedSchool.udise,
                pincode: matchedSchool.pincode,
                city: matchedSchool.city,
                district: matchedSchool.district,
                state: matchedSchool.state,
                principalName: matchedSchool.principalName,
                principalEmail: matchedSchool.email,
                principalPhone: matchedSchool.phone,
                previewReseller: allocation,
              }
            : {
                ...prev.schoolOnboardingDraft,
                previewReseller: allocation,
              },
          registeredSchoolRecord: matchedSchool || prev.registeredSchoolRecord,
          accountOnboarding: {
            ...prev.accountOnboarding,
            school: { ...prev.accountOnboarding?.school, verified: true, label: "Verified School Account" },
          },
          schoolOnboardingSteps: {
            ...prev.schoolOnboardingSteps,
            verification: { status: STEP_STATES.COMPLETED, owner: "admin", updatedAt: "Verified by Admin" },
            reseller: {
              status: resellerAssigned ? STEP_STATES.COMPLETED : STEP_STATES.WAITING,
              owner: resellerAssigned ? "school" : "admin",
              updatedAt: resellerAssigned ? allocation.resellerName : "Unassigned Queue",
            },
            classes:
              prev.schoolOnboardingSteps?.classes?.status === STEP_STATES.BLOCKED
                ? { status: STEP_STATES.NOT_STARTED, updatedAt: null }
                : prev.schoolOnboardingSteps?.classes,
            staff:
              prev.schoolOnboardingSteps?.staff?.status === STEP_STATES.BLOCKED
                ? { status: STEP_STATES.NOT_STARTED, updatedAt: null }
                : prev.schoolOnboardingSteps?.staff,
          },
          platformQueues: {
            ...prev.platformQueues,
            pendingSchoolVerifications: Math.max(0, (prev.platformQueues?.pendingSchoolVerifications || 1) - 1),
          },
          auditTrail: appendAudit(
            prev,
            "Vikram Malhotra (Platform Admin)",
            "admin",
            `Verified ${matchedSchool?.name || "school"} and assigned reseller ${allocation?.resellerName || "Partner"} (${allocation?.level || "Territory Match"}).`
          ),
        };
      });
      if (approved) toast.success("School verified and authorized reseller assigned.");
      else toast.warning("School verification returned for corrections.");
    },
    [persist, workflowState.schoolOnboardingDraft]
  );

  const activateSchoolByEmail = useCallback(
    (email) => {
      if (!email) return;
      const targetEmail = String(email).trim().toLowerCase();
      persist((prev) => {
        const list = prev.registeredSchools || (prev.registeredSchoolRecord ? [prev.registeredSchoolRecord] : []);
        const acc = (prev.registeredAccounts || []).find(
          (a) => a.email.toLowerCase() === targetEmail && a.role === "school"
        );
        const match =
          list.find((s) => s.email?.toLowerCase() === targetEmail) ||
          (acc?.schoolName ? list.find((s) => s.name === acc.schoolName) : null);

        if (!match) {
          const builtInDemoEmails = [
            "principal@dpsrkp.edu.in",
            "principal@dpsrkp.net",
            "m.krishnan@dpsrkp.edu.in",
          ];
          if (builtInDemoEmails.includes(targetEmail)) {
            const baseExisting = buildScenarioState("existing_school");
            return {
              ...baseExisting,
              registeredAccounts: prev.registeredAccounts || [],
              registeredSchools: prev.registeredSchools || [],
              registeredSchoolRecord: null,
            };
          }
          return prev;
        }

        const isVerified = match.verificationStatus === "verified";
        const hasReseller = Boolean(match.assignedResellerId);
        const baseNew = buildScenarioState("new_school");

        return {
          ...prev,
          scenario: "new_school",
          registeredSchoolRecord: match,
          schoolOnboardingDraft: {
            ...baseNew.schoolOnboardingDraft,
            schoolName: match.name,
            udise: match.udise,
            board: match.board,
            address: match.address,
            city: match.city,
            district: match.district,
            state: match.state,
            pincode: match.pincode,
            principalName: match.principalName,
            principalEmail: match.email,
            principalPhone: match.phone,
            termsAccepted: true,
            verificationDocName: match.certificateDoc || "Submitted Document.pdf",
            previewReseller: hasReseller
              ? {
                  matched: true,
                  resellerId: match.assignedResellerId,
                  resellerName: match.assignedResellerName,
                  level: match.allocationType,
                  zone: match.zone,
                }
              : null,
          },
          schoolOnboardingSteps: {
            ...baseNew.schoolOnboardingSteps,
            welcome: { status: STEP_STATES.COMPLETED, updatedAt: "Completed" },
            profile: { status: STEP_STATES.COMPLETED, updatedAt: "Saved & locked" },
            verification: {
              status: isVerified ? STEP_STATES.COMPLETED : STEP_STATES.WAITING,
              owner: isVerified ? "admin" : "admin",
              updatedAt: isVerified ? "Verified by Admin" : "Awaiting Platform Admin",
            },
            reseller: {
              status: hasReseller
                ? STEP_STATES.COMPLETED
                : isVerified
                ? STEP_STATES.WAITING
                : STEP_STATES.BLOCKED,
              owner: hasReseller ? "school" : "admin",
              updatedAt: hasReseller ? match.assignedResellerName : "Unassigned Queue",
            },
            classes: isVerified
              ? { status: STEP_STATES.NOT_STARTED, updatedAt: null }
              : { status: STEP_STATES.BLOCKED, updatedAt: null },
            staff: isVerified
              ? { status: STEP_STATES.NOT_STARTED, updatedAt: null }
              : { status: STEP_STATES.BLOCKED, updatedAt: null },
          },
        };
      });
    },
    [persist]
  );

  const finalizeSchoolOnboarding = useCallback(() => {
    persist((prev) => ({
      ...prev,
      schoolSetupComplete: true,
      schoolOnboardingSteps: {
        ...prev.schoolOnboardingSteps,
        review: { status: STEP_STATES.COMPLETED, updatedAt: "Reviewed & confirmed" },
        complete: { status: STEP_STATES.COMPLETED, updatedAt: "Setup Complete" },
      },
      auditTrail: appendAudit(
        prev,
        "School Admin",
        "school",
        "Completed first-time school onboarding setup. Campus ready to create ID card orders."
      ),
    }));
    toast.success("School onboarding completed! You can now create ID card orders.");
  }, [persist]);

  const addSchoolClass = useCallback(
    ({ grade, sections = ["A"], classTeacher = "Assigned Class Teacher" }) => {
      const id = `CLS-${String(grade).replace(/[^a-zA-Z0-9]/g, "").toUpperCase() || Date.now().toString().slice(-4)}`;
      const newCls = {
        id,
        grade: String(grade).trim(),
        sections: Array.isArray(sections) ? sections : [sections],
        classTeacher: classTeacher || "Assigned Class Teacher",
        totalStudents: 0,
        completedCount: 0,
        photoCount: 0,
        idCardStatus: "Collecting Data",
      };
      persist((prev) => {
        const list = prev.customClasses || [];
        const updatedClasses = [newCls, ...list.filter((c) => c.id !== id)];
        const activeId = prev.registeredSchoolRecord?.id;
        return {
          ...prev,
          customClasses: updatedClasses,
          registeredSchoolRecord: prev.registeredSchoolRecord
            ? { ...prev.registeredSchoolRecord, classesCount: updatedClasses.length }
            : prev.registeredSchoolRecord,
          registeredSchools: (prev.registeredSchools || []).map((s) =>
            s.id === activeId ? { ...s, classesCount: updatedClasses.length } : s
          ),
          schoolOnboardingSteps: {
            ...prev.schoolOnboardingSteps,
            classes: { status: STEP_STATES.COMPLETED, updatedAt: `${updatedClasses.length} classes configured` },
          },
          auditTrail: appendAudit(
            prev,
            prev.schoolOnboardingDraft?.principalName || "School Admin",
            "school",
            `Added class "${newCls.grade}" (Sections: ${newCls.sections.join(", ")}) assigned to ${newCls.classTeacher}.`
          ),
        };
      });
      toast.success(`Class "${newCls.grade}" saved to campus roster.`);
      return newCls;
    },
    [persist]
  );

  const inviteTeacherStaff = useCallback(
    ({ name, email, role = "Class Teacher", scope = "Class 6A", assignedClasses }) => {
      const normalizedEmail = String(email).trim().toLowerCase();
      const newStaff = {
        id: `STF-${Date.now().toString().slice(-4)}`,
        name: String(name).trim(),
        email: normalizedEmail,
        role,
        scope,
        assignedClasses: assignedClasses || [scope],
        status: "invited",
        invitedAt: "Just now",
      };
      persist((prev) => {
        const updatedStaff = [
          newStaff,
          ...(prev.customStaff || []).filter((s) => s.email?.toLowerCase() !== normalizedEmail),
        ];
        const filteredAccs = (prev.registeredAccounts || []).filter(
          (acc) => acc.email.toLowerCase() !== normalizedEmail || acc.role !== "teacher"
        );
        return {
          ...prev,
          customStaff: updatedStaff,
          registeredAccounts: [
            {
              role: "teacher",
              email: normalizedEmail,
              password: "Teacher@2026",
              name: newStaff.name,
              schoolName: prev.schoolOnboardingDraft?.schoolName || "",
              createdAt: "Invited just now",
            },
            ...filteredAccs,
          ],
          schoolOnboardingSteps: {
            ...prev.schoolOnboardingSteps,
            staff: { status: STEP_STATES.COMPLETED, updatedAt: `${updatedStaff.length} staff active/invited` },
          },
          auditTrail: appendAudit(
            prev,
            prev.schoolOnboardingDraft?.principalName || "School Admin",
            "school",
            `Invited teacher ${newStaff.name} (${normalizedEmail}) scoped strictly to ${scope}.`
          ),
        };
      });
      toast.success(`Invited ${newStaff.name} (${scope}).`);
      return newStaff;
    },
    [persist]
  );

  const addRosterStudent = useCallback(
    (studentPayload) => {
      const stuId = `STU-${Date.now().toString().slice(-5)}`;
      const grade = studentPayload.classGrade || "Class 6";
      const section = studentPayload.section || "A";
      const newStudent = {
        id: stuId,
        name: String(studentPayload.name || "").trim(),
        admissionNo:
          studentPayload.admissionNo || `ICR-2026-${Math.floor(1000 + Math.random() * 8999)}`,
        rollNo: String(studentPayload.rollNo || "1"),
        classId: studentPayload.classId || `cls-${grade.replace(/[^a-zA-Z0-9]/g, "").toLowerCase()}`,
        classGrade: grade,
        section,
        dob: studentPayload.dob || "15 Aug 2014",
        gender: studentPayload.gender || "Not Specified",
        bloodGroup: studentPayload.bloodGroup || "B+",
        emergencyContact: studentPayload.emergencyContact || "+91 98110 00000",
        fatherName: studentPayload.fatherName || "Parent / Guardian",
        photoStatus: studentPayload.photoStatus || "approved",
        consentStatus: studentPayload.consentStatus || "verified",
        consentType: "digital",
        completionStatus: "complete",
        lastUpdated: "Just now",
      };
      persist((prev) => {
        const updatedStudents = [newStudent, ...(prev.customStudents || [])];
        const updatedClasses = (prev.customClasses || []).map((c) => {
          if (c.grade === grade || c.id === studentPayload.classId) {
            return {
              ...c,
              totalStudents: (c.totalStudents || 0) + 1,
              completedCount: (c.completedCount || 0) + 1,
              photoCount:
                newStudent.photoStatus === "approved" ? (c.photoCount || 0) + 1 : c.photoCount || 0,
            };
          }
          return c;
        });
        const activeId = prev.registeredSchoolRecord?.id;
        return {
          ...prev,
          customStudents: updatedStudents,
          customClasses: updatedClasses,
          registeredSchoolRecord: prev.registeredSchoolRecord
            ? { ...prev.registeredSchoolRecord, studentCount: updatedStudents.length }
            : prev.registeredSchoolRecord,
          registeredSchools: (prev.registeredSchools || []).map((s) =>
            s.id === activeId ? { ...s, studentCount: updatedStudents.length } : s
          ),
          schoolOnboardingSteps: {
            ...prev.schoolOnboardingSteps,
            collection: {
              status: STEP_STATES.COMPLETED,
              owner: "teacher",
              updatedAt: `${updatedStudents.length} student records`,
            },
            consent: {
              status: STEP_STATES.COMPLETED,
              updatedAt: `${updatedStudents.length} verified`,
            },
          },
          auditTrail: appendAudit(
            prev,
            "Class Teacher",
            "teacher",
            `Enrolled student ${newStudent.name} (${grade}-${section}, Adm ${newStudent.admissionNo}).`
          ),
        };
      });
      toast.success(`Student ${newStudent.name} enrolled in ${grade}-${section}.`);
      return newStudent;
    },
    [persist]
  );

  const createOrder = useCallback(
    (orderPayload) => {
      const isDraft = Boolean(orderPayload.saveAsDraft);
      const id =
        orderPayload.existingDraftId ||
        `ORD-2026-${String(Math.floor(200 + Math.random() * 799))}`;
      const principalActor =
        workflowState.schoolOnboardingDraft?.principalName || "School Admin";
      const cost = calculateOrderCost(orderPayload.templateId, orderPayload.studentCount || 0);
      const newOrder = {
        id,
        batchId: `BAT-2026-${id.slice(-3)}`,
        orderName: orderPayload.orderName,
        academicSession: orderPayload.academicSession || "2026-27",
        schoolId: workflowState.registeredSchoolRecord?.id || "SCH-000101",
        schoolName:
          workflowState.schoolOnboardingDraft?.schoolName ||
          workflowState.registeredSchoolRecord?.name ||
          "Delhi Public School, R.K. Puram",
        resellerId: orderPayload.resellerId || "ICR-RS-000001",
        resellerName: orderPayload.resellerName || "Apex ID Solutions Pvt Ltd",
        classes: orderPayload.classes || [],
        studentCount: orderPayload.studentCount || 0,
        templateId: orderPayload.templateId || "TPL-APEX-02",
        templateName: orderPayload.templateName || "DPS Modern Premium Vertical",
        unitPrice: cost.unitPrice,
        subtotal: cost.subtotal,
        gstAmount: cost.gstAmount,
        totalCost: cost.totalCost,
        formattedTotal: cost.formattedTotal,
        templateVersion: "v1.0 (Draft Snapshot)",
        datasetVersion: "v1 (Pending Teacher Submit)",
        sharingGrantId: orderPayload.sharingGrantId || "GRP-2026-001",
        cardMaterial: orderPayload.cardMaterial || "30 mil Composite PVC (CR80)",
        finish: orderPayload.finish || "Matte Anti-Scratch Lamination + QR",
        deliveryMode: orderPayload.deliveryMode || "Campus Delivery",
        createdAt: "Just now",
        lastActivity: isDraft
          ? "Saved as draft by School Admin"
          : "Order submitted; awaiting teacher student data completion",
        currentStageKey: isDraft ? "order_created" : "teacher_data_entry",
        nextRole: isDraft ? "school" : "teacher",
        statusCategory: isDraft ? "draft" : "in_progress",
        blocker: null,
        frozen: false,
        history: [
          {
            stage: "order_created",
            actor: `${principalActor} (School Admin)`,
            timestamp: "Just now",
            note: isDraft
              ? `Order saved as draft (${cost.formattedTotal})`
              : `Order launched (${cost.quantity} cards · ${cost.formattedTotal}); assigned to class teachers`,
          },
        ],
      };

      persist((prev) => {
        const filtered = (prev.orders || []).filter((o) => o.id !== id);
        return {
          ...prev,
          orders: [newOrder, ...filtered],
          auditTrail: appendAudit(
            prev,
            `${principalActor} (School Admin)`,
            "school",
            `${isDraft ? "Saved draft order" : "Created new ID card order"} ${newOrder.id} (${newOrder.orderName}, ${newOrder.studentCount} cards, ${cost.formattedTotal}).`
          ),
        };
      });

      toast.success(
        isDraft
          ? `Draft order ${id} saved safely.`
          : `Order ${id} (${cost.formattedTotal}) created and routed to teachers.`
      );
      return newOrder;
    },
    [persist, workflowState.schoolOnboardingDraft?.schoolName, workflowState.schoolOnboardingDraft?.principalName, workflowState.registeredSchoolRecord?.id, workflowState.registeredSchoolRecord?.name]
  );

  const advanceOrderStage = useCallback(
    (orderId, targetStageKey, actorLabel, note) => {
      persist((prev) => {
        const nextOrders = (prev.orders || []).map((ord) => {
          if (ord.id !== orderId) return ord;

          const stageIndex = ORDER_LIFECYCLE_STAGES.findIndex((s) => s.key === targetStageKey);
          const stageMeta = ORDER_LIFECYCLE_STAGES[stageIndex] || ORDER_LIFECYCLE_STAGES[0];
          const nextStage = ORDER_LIFECYCLE_STAGES[stageIndex + 1] || null;

          // Map category cleanly
          let statusCategory = "in_progress";
          if (targetStageKey === "delivered") statusCategory = "delivered";
          else if (targetStageKey === "packaged_dispatched") statusCategory = "dispatched";
          else if (
            targetStageKey === "released_to_plant" ||
            targetStageKey === "prepress_validated" ||
            targetStageKey === "printing_in_progress" ||
            targetStageKey === "qc_passed"
          ) {
            statusCategory = "manufacturing";
          } else if (
            targetStageKey === "school_data_approved" ||
            targetStageKey === "proof_approved"
          ) {
            statusCategory = "awaiting_approval";
          }

          const shouldFreeze =
            ord.frozen ||
            ["proof_approved", "released_to_plant", "prepress_validated", "printing_in_progress", "qc_passed", "packaged_dispatched", "delivered"].includes(
              targetStageKey
            );

          return {
            ...ord,
            currentStageKey: targetStageKey,
            nextRole: targetStageKey === "delivered" ? null : stageMeta.owner,
            statusCategory,
            frozen: shouldFreeze,
            blocker: null,
            lastActivity: note || `Completed step: ${stageMeta.label}`,
            trackingNumber:
              targetStageKey === "packaged_dispatched" || targetStageKey === "delivered"
                ? ord.trackingNumber || `BLU-${Math.floor(10000000 + Math.random() * 89999999)}`
                : ord.trackingNumber,
            history: [
              {
                stage: targetStageKey,
                actor: actorLabel || ROLE_LABELS[stageMeta.owner],
                timestamp: "Just now",
                note: note || `Moved to ${stageMeta.label}`,
              },
              ...(ord.history || []),
            ],
          };
        });

        return {
          ...prev,
          orders: nextOrders,
          auditTrail: appendAudit(
            prev,
            actorLabel || "Workflow Engine",
            "workflow",
            `Order ${orderId} updated: ${note || targetStageKey}.`
          ),
        };
      });
      toast.success(`Order ${orderId} progressed cleanly.`);
    },
    [persist]
  );

  const flagOrderException = useCallback(
    (orderId, blocker, actorLabel) => {
      persist((prev) => ({
        ...prev,
        orders: (prev.orders || []).map((ord) =>
          ord.id !== orderId
            ? ord
            : {
                ...ord,
                statusCategory: "blocked",
                nextRole: blocker.responsibleRole,
                blocker,
                lastActivity: `Blocked: ${blocker.title}`,
                history: [
                  {
                    stage: ord.currentStageKey,
                    actor: actorLabel || "Quality Reviewer",
                    timestamp: "Just now",
                    note: `Exception flagged: ${blocker.reason}`,
                  },
                  ...(ord.history || []),
                ],
              }
        ),
        auditTrail: appendAudit(
          prev,
          actorLabel || "Workflow Engine",
          "exception",
          `Flagged exception on ${orderId}: ${blocker.title}.`
        ),
      }));
      toast.warning(`Exception recorded on ${orderId}. Assigned to ${ROLE_LABELS[blocker.responsibleRole] || blocker.responsibleRole}.`);
    },
    [persist]
  );

  const getNextAction = useCallback(
    (role) => computeNextActionForRole(role, workflowState),
    [workflowState]
  );

  return (
    <WorkflowContext.Provider
      value={{
        hydrated,
        workflowState,
        onboardingProgress: calculateOnboardingProgress(workflowState.schoolOnboardingSteps),
        calculateOrderProgress,
        getNextAction,
        switchScenario,
        markStepViewed,
        saveOnboardingDraft,
        submitVerificationForAdmin,
        adminApproveVerification,
        finalizeSchoolOnboarding,
        registerUserAccount,
        activateSchoolByEmail,
        addSchoolClass,
        inviteTeacherStaff,
        syncAcceptedTeacherInvitation,
        recordTeacherBatchSubmission,
        addRosterStudent,
        createOrder,
        advanceOrderStage,
        flagOrderException,
      }}
    >
      {children}
    </WorkflowContext.Provider>
  );
}

export function useWorkflow() {
  const ctx = useContext(WorkflowContext);
  if (!ctx) {
    throw new Error("useWorkflow must be used within a WorkflowProvider");
  }
  return ctx;
}

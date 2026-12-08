"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import teacherService from "@/services/teacherService";
import schoolService from "@/services/schoolService";
import { useWorkflow } from "@/context/WorkflowContext";
import { AUTH_CHANGED_EVENT, getAuthSession } from "@/services/authService";
import GoogleFormCollectionPanel from "@/components/teacher/GoogleFormCollectionPanel";
import {
  Search,
  Plus,
  Camera,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  ClipboardList,
  Users,
  ArrowLeft,
} from "@/components/ui/icons";

const EMPTY_LIST = [];

function TeacherStudentsContent() {
  const searchParams = useSearchParams();
  const isGoogleFormsMode = searchParams.get("mode") === "google-form";

  const { workflowState, addRosterStudent } = useWorkflow();
  const isCustomSchool = Boolean(workflowState && workflowState.scenario !== "existing_school");
  const customClasses = workflowState?.customClasses || EMPTY_LIST;
  const customStudents = workflowState?.customStudents || EMPTY_LIST;

  const [authSession, setAuthSession] = useState(null);
  const [selectedClass, setSelectedClass] = useState("class-6a");
  const [legacyStudents, setLegacyStudents] = useState(EMPTY_LIST);
  const [legacyAllStudents, setLegacyAllStudents] = useState(EMPTY_LIST);
  const [defaultAssignedClasses, setDefaultAssignedClasses] = useState(EMPTY_LIST);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const syncAuth = () => setAuthSession(getAuthSession());
    syncAuth();
    teacherService.getAssignedClasses().then((cls) => setDefaultAssignedClasses(cls || EMPTY_LIST));
    window.addEventListener(AUTH_CHANGED_EVENT, syncAuth);
    return () => window.removeEventListener(AUTH_CHANGED_EVENT, syncAuth);
  }, []);

  const activeSchoolId =
    authSession?.schoolId ||
    workflowState?.registeredSchoolRecord?.id ||
    "SCH-000101";
  const activeSchoolName =
    authSession?.schoolName ||
    workflowState?.schoolOnboardingDraft?.schoolName ||
    workflowState?.registeredSchoolRecord?.name ||
    "Delhi Public School, R.K. Puram";

  const scopedAssignedClasses = useMemo(() => {
    if (
      authSession?.role === "teacher" &&
      Array.isArray(authSession.assignedClasses) &&
      authSession.assignedClasses.length > 0
    ) {
      return authSession.assignedClasses.map((c, idx) => {
        const parts = String(c.label || "").split("-").map((s) => s.trim());
        return {
          id: c.id || `cls-${idx + 1}`,
          grade: c.grade || parts[0] || c.label || "Class 6",
          section: c.section || parts[1] || "A",
          academicYear: "2026-27",
        };
      });
    }
    if (isCustomSchool && customClasses.length > 0) {
      return customClasses.map((c) => ({
        id: c.id,
        grade: c.grade,
        section: c.sections?.[0] || "A",
        academicYear: "2026-27",
      }));
    }
    if (defaultAssignedClasses.length > 0) {
      return defaultAssignedClasses;
    }
    return [
      { id: "class-6a", grade: "Class 6", section: "A", academicYear: "2026-27" },
      { id: "class-6b", grade: "Class 6", section: "B", academicYear: "2026-27" },
    ];
  }, [authSession, isCustomSchool, customClasses, defaultAssignedClasses]);

  const effectiveSelectedClass = useMemo(() => {
    if (isCustomSchool) {
      if (
        selectedClass === "all" ||
        scopedAssignedClasses.some((c) => c.grade === selectedClass || c.id === selectedClass)
      ) {
        return selectedClass;
      }
      return "all";
    }
    if (scopedAssignedClasses.some((c) => c.id === selectedClass)) {
      return selectedClass;
    }
    return scopedAssignedClasses[0]?.id || "class-6a";
  }, [isCustomSchool, scopedAssignedClasses, selectedClass]);

  // Fetch legacy roster only when not in custom school mode
  useEffect(() => {
    if (isCustomSchool) return;
    let cancelled = false;
    const legacyClass =
      effectiveSelectedClass === "all"
        ? scopedAssignedClasses[0]?.id || "class-6a"
        : effectiveSelectedClass;

    Promise.all([
      teacherService.getStudentsByClass("class-6a"),
      teacherService.getStudentsByClass("class-6b"),
    ]).then(([a, b]) => {
      if (!cancelled) setLegacyAllStudents([...a, ...b]);
    });

    teacherService
      .getStudentsByClass(legacyClass, {
        search: searchQuery,
        status: statusFilter,
      })
      .then((data) => {
        if (!cancelled) setLegacyStudents(data);
      });

    return () => {
      cancelled = true;
    };
  }, [isCustomSchool, effectiveSelectedClass, searchQuery, statusFilter, refreshTick, scopedAssignedClasses]);

  const allRosterStudents = useMemo(
    () => (isCustomSchool ? customStudents : legacyAllStudents),
    [isCustomSchool, customStudents, legacyAllStudents]
  );

  const students = useMemo(() => {
    if (!isCustomSchool) return legacyStudents;
    return customStudents.filter((s) => {
      const matchCls =
        effectiveSelectedClass === "all" || s.classGrade === effectiveSelectedClass;
      const matchSearch =
        !searchQuery.trim() ||
        s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.admissionNo?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus =
        statusFilter === "all" || s.completionStatus === statusFilter;
      return matchCls && matchSearch && matchStatus;
    });
  }, [isCustomSchool, customStudents, legacyStudents, effectiveSelectedClass, searchQuery, statusFilter]);

  const activeClassMeta = useMemo(() => {
    if (effectiveSelectedClass === "all") {
      return scopedAssignedClasses[0] || { id: "class-6a", grade: "Class 6", section: "A", academicYear: "2026-27" };
    }
    return (
      scopedAssignedClasses.find(
        (c) => c.id === effectiveSelectedClass || c.grade === effectiveSelectedClass
      ) ||
      scopedAssignedClasses[0] || { id: "class-6a", grade: "Class 6", section: "A", academicYear: "2026-27" }
    );
  }, [scopedAssignedClasses, effectiveSelectedClass]);

  const handleImportVerifiedStudent = async (payload) => {
    if (isCustomSchool) {
      const created = addRosterStudent({
        ...payload,
        photoStatus: "missing",
        consentStatus: "pending",
      });
      setRefreshTick((t) => t + 1);
      return created;
    }

    const created = await teacherService.createStudent({
      ...payload,
      photoStatus: "missing",
    });
    await schoolService.createStudent({
      ...payload,
      photoUrl: null,
      photoStatus: "missing",
    });
    setRefreshTick((t) => t + 1);
    return created;
  };

  const assignedTeacherName =
    authSession?.name ||
    (isCustomSchool
      ? (workflowState?.customStaff || EMPTY_LIST).find((s) => s.role !== "School Admin")?.name || "Assigned Teacher"
      : "Meera Krishnan");

  return (
    <AppShell role="teacher">
      <PageContainer
        title={isGoogleFormsMode ? "Google Forms Collection" : "Assigned Students"}
        subtitle={
          isGoogleFormsMode
            ? "Configure your form, share it with parents, and review submitted responses."
            : "Manage student records and collect details for your assigned classes."
        }
        actions={
          isGoogleFormsMode ? (
            <Link
              href="/teacher/students"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-hover)] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
              <span>Student Roster</span>
            </Link>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/teacher/students?mode=google-form"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-hover)] transition-colors"
              >
                <ClipboardList className="w-3.5 h-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
                <span>Google Forms</span>
              </Link>
              <Link
                href="/teacher/import"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-hover)] transition-colors"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
                <span>Import CSV</span>
              </Link>
              <Link
                href="/teacher/students/new"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] rounded-lg transition-colors"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Add Student</span>
              </Link>
            </div>
          )
        }
      >
        <div className="space-y-5">
          {/* Compact Class Context Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-[var(--border-subtle)] text-xs">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[var(--text-muted)]">
              <div className="flex items-center gap-2">
                <span>Class:</span>
                {scopedAssignedClasses.length > 1 || isCustomSchool ? (
                  <select
                    aria-label="Select assigned class"
                    value={effectiveSelectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="h-7 px-2.5 rounded-md bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:border-[#9CA3AF] cursor-pointer"
                  >
                    {isCustomSchool && !isGoogleFormsMode && (
                      <option value="all">All Assigned Classes ({customStudents.length})</option>
                    )}
                    {scopedAssignedClasses.map((cls) => (
                      <option key={cls.id} value={isCustomSchool ? cls.grade : cls.id}>
                        {cls.grade} – Sec {cls.section}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="font-medium text-[var(--text-primary)]">
                    {activeClassMeta.grade} – Sec {activeClassMeta.section}
                  </span>
                )}
              </div>

              <div>
                School: <span className="font-medium text-[var(--text-primary)]">{activeSchoolName}</span>
              </div>

              <div>
                Session: <span className="font-medium text-[var(--text-primary)]">{activeClassMeta.academicYear || "2026–27"}</span>
              </div>
            </div>

            <div className="text-[11px] text-[var(--text-muted)]">
              Class Teacher: <span className="font-medium text-[var(--text-primary)]">{assignedTeacherName}</span>
            </div>
          </div>

          {isGoogleFormsMode ? (
            <GoogleFormCollectionPanel
              schoolId={activeSchoolId}
              schoolName={activeSchoolName}
              teacherName={assignedTeacherName}
              assignedClasses={scopedAssignedClasses}
              selectedClassId={activeClassMeta.id}
              onSelectClassId={(clsId) => {
                if (isCustomSchool) {
                  const found = scopedAssignedClasses.find((c) => c.id === clsId);
                  setSelectedClass(found ? found.grade : clsId);
                } else {
                  setSelectedClass(clsId);
                }
              }}
              existingRoster={allRosterStudents}
              onImportStudentToSystem={handleImportVerifiedStudent}
            />
          ) : (
            <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
              {/* Roster Header & Inline Controls */}
              <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-[13px] font-semibold text-[var(--text-primary)]">
                    Student Roster ({students.length})
                  </h3>

                  <div
                    role="tablist"
                    aria-label="Filter students by status"
                    className="inline-flex items-center bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-full p-0.5 gap-0.5 text-[11px]"
                  >
                    {[
                      { id: "all", label: "All" },
                      { id: "complete", label: "Ready" },
                      { id: "incomplete", label: "Incomplete" },
                    ].map((tab) => {
                      const active = statusFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setStatusFilter(tab.id)}
                          className={`px-2.5 py-0.5 rounded-full font-medium transition-colors cursor-pointer ${
                            active
                              ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs"
                              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search name or admission no..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-8 pl-8 pr-3 text-xs bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#9CA3AF]"
                  />
                </div>
              </div>

              {/* Roster Table */}
              {students.length === 0 ? (
                <div className="px-6 py-12 text-center space-y-2">
                  <Users className="w-6 h-6 text-[var(--text-muted)] mx-auto" strokeWidth={1.5} />
                  <p className="text-xs font-medium text-[var(--text-primary)]">
                    No students found for this class view
                  </p>
                  <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto">
                    Add students individually using Add Student above, import a CSV file, or open Google Forms to collect details from parents.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[var(--bg-workspace)] border-b border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-muted)]">
                        <th className="py-2.5 px-4">Roll</th>
                        <th className="py-2.5 px-3">Student Name</th>
                        <th className="py-2.5 px-3">Admission No</th>
                        <th className="py-2.5 px-3">Blood Group</th>
                        <th className="py-2.5 px-3">Parent Contact</th>
                        <th className="py-2.5 px-3">Photo</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {students.map((student) => (
                        <tr key={student.id} className="hover:bg-[var(--bg-hover)] transition-colors">
                          <td className="py-3 px-4 font-mono tabular-nums font-medium text-[var(--text-muted)]">
                            {student.rollNo}
                          </td>
                          <td className="py-3 px-3 font-semibold text-[var(--text-primary)]">
                            {student.name}
                          </td>
                          <td className="py-3 px-3 font-mono text-[var(--text-muted)]">
                            {student.admissionNo}
                          </td>
                          <td className="py-3 px-3">
                            {student.bloodGroup ? (
                              <span className="font-mono text-[var(--text-primary)] bg-[var(--bg-secondary)] border border-[var(--border-subtle)] px-1.5 py-0.5 rounded text-[11px]">
                                {student.bloodGroup}
                              </span>
                            ) : (
                              <span className="text-red-700 dark:text-red-400 text-[11px]">Missing</span>
                            )}
                          </td>
                          <td className="py-3 px-3 font-mono text-[var(--text-secondary)]">
                            {student.emergencyContact}
                          </td>
                          <td className="py-3 px-3">
                            {student.photoUrl || student.photoStatus === "approved" ? (
                              <span className="text-emerald-700 dark:text-emerald-400 font-medium text-[11px] inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Attached</span>
                              </span>
                            ) : (
                              <span className="text-amber-700 dark:text-amber-400 font-medium text-[11px] inline-flex items-center gap-1">
                                <AlertCircle className="w-3.5 h-3.5" />
                                <span>Missing</span>
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <StatusChip
                              status={student.completionStatus === "complete" ? "approved" : "rejected"}
                              label={student.completionStatus === "complete" ? "Ready" : "Incomplete"}
                            />
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Link
                                href={`/teacher/students/${student.id}/photo`}
                                className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-lg border border-[var(--border-subtle)] transition-colors"
                                title="Capture Photo"
                                aria-label={`Capture photo for ${student.name}`}
                              >
                                <Camera className="w-3.5 h-3.5" />
                              </Link>
                              <Link
                                href={`/teacher/students/${student.id}`}
                                className="px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] bg-[var(--bg-workspace)] rounded-lg border border-[var(--border-subtle)] transition-colors"
                              >
                                Edit
                              </Link>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </div>
      </PageContainer>
    </AppShell>
  );
}

export default function TeacherStudentsPage() {
  return (
    <Suspense fallback={null}>
      <TeacherStudentsContent />
    </Suspense>
  );
}

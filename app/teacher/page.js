"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import teacherService from "@/services/teacherService";
import { useWorkflow } from "@/context/WorkflowContext";
import {
  AUTH_CHANGED_EVENT,
  getAuthSession,
  hasTeacherPermission,
} from "@/services/authService";
import { TEACHER_PERMISSION_OPTIONS } from "@/services/invitationService";
import {
  GFORM_CHANGED_EVENT,
  computeCollectionStats,
} from "@/services/googleFormCollectionService";
import {
  Camera,
  WifiOff,
  ClipboardList,
  UserPlus,
  AlertCircle,
  ChevronRight,
} from "@/components/ui/icons";

export default function TeacherDashboardPage() {
  const { workflowState } = useWorkflow();
  const [authSession, setAuthSession] = useState(null);
  const isCustomSchool =
    workflowState && workflowState.scenario !== "existing_school";
  const [profile, setProfile] = useState(null);
  const [assignedClasses, setAssignedClasses] = useState([]);
  const [incompleteCount, setIncompleteCount] = useState(0);
  const [correctionsCount, setCorrectionsCount] = useState(0);
  const [isOffline, setIsOffline] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [gformStats, setGformStats] = useState({
    configuredFormsCount: 0,
    totalReceived: 0,
    pendingSubmissions: 0,
    incompleteResponses: 0,
    verifiedCount: 0,
  });

  useEffect(() => {
    const syncAuth = () => setAuthSession(getAuthSession());
    const syncGforms = () => {
      const sess = getAuthSession();
      const sId =
        sess?.schoolId ||
        workflowState?.registeredSchoolRecord?.id ||
        "SCH-000101";
      setGformStats(computeCollectionStats({ schoolId: sId }));
    };
    syncAuth();
    syncGforms();
    window.addEventListener(AUTH_CHANGED_EVENT, syncAuth);
    window.addEventListener(GFORM_CHANGED_EVENT, syncGforms);
    window.addEventListener("storage", syncAuth);
    window.addEventListener("storage", syncGforms);
    return () => {
      window.removeEventListener(AUTH_CHANGED_EVENT, syncAuth);
      window.removeEventListener(GFORM_CHANGED_EVENT, syncGforms);
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("storage", syncGforms);
    };
  }, [workflowState?.registeredSchoolRecord?.id]);

  const isAuthenticatedTeacher = authSession?.role === "teacher";
  const grantedPermissions = isAuthenticatedTeacher
    ? authSession.permissions || []
    : TEACHER_PERMISSION_OPTIONS.map((p) => p.key);
  const canCapturePhotos =
    !isAuthenticatedTeacher || hasTeacherPermission(authSession, "capture_photos");
  const canEditRecords =
    !isAuthenticatedTeacher ||
    hasTeacherPermission(authSession, "edit_student_records");

  useEffect(() => {
    Promise.all([
      teacherService.getProfile(),
      teacherService.getAssignedClasses(),
      teacherService.getIncompleteRecords(),
      teacherService.getCorrections(),
      teacherService.getSyncQueue(),
    ]).then(([prof, classes, incomplete, corrections, sync]) => {
      if (isAuthenticatedTeacher) {
        const sessionSchoolName =
          authSession.schoolName ||
          (isCustomSchool
            ? workflowState.schoolOnboardingDraft?.schoolName ||
              workflowState.registeredSchoolRecord?.name
            : prof?.schoolName) ||
          "Assigned School Campus";

        const sessionClassList = Array.isArray(authSession.assignedClasses)
          ? authSession.assignedClasses
          : [];

        const sourceClasses = isCustomSchool
          ? workflowState.customClasses || []
          : classes;
        const scopedClasses =
          sessionClassList.length > 0
            ? sessionClassList.map((assigned, idx) => {
                const labelText =
                  assigned.label ||
                  `${assigned.grade || ""} ${assigned.section || ""}`.trim();
                const matchedMock = sourceClasses.find(
                  (c) =>
                    c.id === assigned.id ||
                    (labelText
                      .toLowerCase()
                      .includes(String(c.grade || "").toLowerCase()) &&
                      (!c.section ||
                        labelText
                          .toLowerCase()
                          .includes(String(c.section || "").toLowerCase())))
                );
                if (matchedMock) {
                  return {
                    ...matchedMock,
                    academicYear: matchedMock.academicYear || "2026-27",
                    section:
                      matchedMock.section ||
                      matchedMock.sections?.[0] ||
                      assigned.section ||
                      "A",
                    totalStudents: matchedMock.totalStudents ?? 0,
                    completedCount: matchedMock.completedCount ?? 0,
                    photoCount: matchedMock.photoCount ?? 0,
                    consentCount: matchedMock.consentCount ?? 0,
                    incompleteCount: matchedMock.incompleteCount ?? 0,
                  };
                }
                const parts = labelText.split("-").map((s) => s.trim());
                return {
                  id: assigned.id || `cls-assigned-${idx + 1}`,
                  grade: assigned.grade || parts[0] || labelText || "Assigned Class",
                  section: assigned.section || parts[1] || "A",
                  academicYear: "2026-27",
                  totalStudents: 0,
                  completedCount: 0,
                  photoCount: 0,
                  consentCount: 0,
                  incompleteCount: 0,
                  status: "incomplete",
                };
              })
            : sourceClasses;

        const scopedClassIds = new Set(scopedClasses.map((c) => c.id));
        const scopedIncomplete = isCustomSchool
          ? 0
          : incomplete.filter(
              (s) => scopedClassIds.size === 0 || scopedClassIds.has(s.classId)
            ).length;
        const scopedCorrections = isCustomSchool
          ? 0
          : corrections.filter((c) => c.status === "pending_correction").length;

        setProfile({
          ...prof,
          name: authSession.name || prof?.name || "Assigned Class Teacher",
          schoolName: sessionSchoolName,
        });
        setAssignedClasses(scopedClasses);
        setIncompleteCount(scopedIncomplete);
        setCorrectionsCount(scopedCorrections);
      } else if (isCustomSchool) {
        const invited = (workflowState.customStaff || []).find(
          (s) => s.role !== "School Admin"
        );
        const schoolTitle =
          workflowState.schoolOnboardingDraft?.schoolName ||
          workflowState.registeredSchoolRecord?.name ||
          "New School Campus";
        setProfile({
          ...prof,
          name: invited?.name || "Assigned Class Teacher",
          schoolName: schoolTitle,
        });
        setAssignedClasses(workflowState.customClasses || []);
        setIncompleteCount(0);
        setCorrectionsCount(0);
      } else {
        setProfile(prof);
        setAssignedClasses(classes);
        setIncompleteCount(incomplete.length);
        setCorrectionsCount(
          corrections.filter((c) => c.status === "pending_correction").length
        );
      }
      setIsOffline(sync.isOffline);
      setIsLoading(false);
    });
  }, [
    isCustomSchool,
    isAuthenticatedTeacher,
    authSession,
    workflowState?.customClasses,
    workflowState?.customStaff,
    workflowState?.schoolOnboardingDraft?.schoolName,
    workflowState?.registeredSchoolRecord?.name,
  ]);

  if (isLoading) {
    return (
      <AppShell role="teacher">
        <PageContainer title="Teacher Workspace">
          <div className="py-10 text-center text-xs text-[var(--text-muted)]">
            Loading classroom cohorts...
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  const totalStudents = isCustomSchool
    ? (workflowState.customStudents || []).length
    : assignedClasses.reduce((acc, c) => acc + c.totalStudents, 0);
  const totalPhotos = isCustomSchool
    ? (workflowState.customStudents || []).filter(
        (s) => s.photoStatus === "approved"
      ).length
    : assignedClasses.reduce((acc, c) => acc + c.photoCount, 0);
  const photoPercent =
    totalStudents > 0
      ? Math.round((totalPhotos / totalStudents) * 100)
      : isCustomSchool
      ? 0
      : 88;
  const attentionTotal =
    incompleteCount + gformStats.incompleteResponses + correctionsCount;

  const permissionLabels = grantedPermissions.map(
    (permKey) =>
      TEACHER_PERMISSION_OPTIONS.find((p) => p.key === permKey)?.label || permKey
  );

  return (
    <AppShell role="teacher">
      <PageContainer
        title="Classroom Workspace"
        subtitle={profile?.schoolName || "DPS R.K. Puram"}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {canEditRecords && (
              <Link href="/teacher/students/new">
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<UserPlus className="w-3.5 h-3.5" />}
                >
                  Manual Entry
                </Button>
              </Link>
            )}
            <Link href="/teacher/students?mode=google-form">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<ClipboardList className="w-3.5 h-3.5" />}
              >
                Google Forms{gformStats.totalReceived > 0 ? ` (${gformStats.totalReceived})` : ""}
              </Button>
            </Link>
            {canCapturePhotos && (
              <Link href="/teacher/photos">
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Camera className="w-3.5 h-3.5" />}
                >
                  Photo Studio
                </Button>
              </Link>
            )}
          </div>
        }
      >
        <div className="space-y-5">
          {isOffline && (
            <div className="px-4 py-2.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl flex items-center justify-between gap-2 text-xs text-[var(--text-primary)]">
              <div className="flex items-center gap-2">
                <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Offline mode active. Edits are saved locally to sync later.</span>
              </div>
              <Link
                href="/teacher/sync"
                className="font-medium text-[var(--text-primary)] hover:underline shrink-0"
              >
                Sync queue →
              </Link>
            </div>
          )}

          {attentionTotal > 0 && (
            <div className="px-4 py-2.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[var(--text-primary)]">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  {incompleteCount + gformStats.incompleteResponses} incomplete records and{" "}
                  {correctionsCount} correction requests need attention
                </span>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <Link
                  href="/teacher/incomplete"
                  className="font-medium text-[var(--text-primary)] hover:underline"
                >
                  Fix incomplete
                </Link>
                {correctionsCount > 0 && (
                  <Link
                    href="/teacher/corrections"
                    className="font-medium text-[var(--text-primary)] hover:underline"
                  >
                    Corrections ({correctionsCount})
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* Compact Student Collection Summary */}
          <div className="grid grid-cols-3 gap-4 py-3.5 px-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Students</div>
              <div className="text-lg font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                {totalStudents}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Photos Verified</div>
              <div className="text-lg font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                {photoPercent}%
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Form Responses</div>
              <div className="text-lg font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                {gformStats.totalReceived}
              </div>
            </div>
          </div>

          {/* Primary Focus: Assigned Classes */}
          <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
            <div className="px-4 pt-4 pb-2.5 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Assigned Classes ({assignedClasses.length})
              </h2>
              <Link
                href="/teacher/students"
                className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                All students →
              </Link>
            </div>

            {assignedClasses.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  title="No classes assigned yet"
                  description="Your school administrator will assign class sections to your account."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                      <th className="px-4 py-2.5">Class</th>
                      <th className="px-4 py-2.5">Photos</th>
                      <th className="px-4 py-2.5">Incomplete</th>
                      <th className="px-4 py-2.5">Students</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-4 py-2.5 w-24 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                    {assignedClasses.map((cohort) => {
                      const isDone =
                        cohort.status === "submitted" ||
                        cohort.status === "ready_for_submission";
                      return (
                        <tr
                          key={cohort.id}
                          className="hover:bg-[var(--bg-hover)] transition-colors"
                        >
                          <td className="px-4 py-3 font-medium text-[var(--text-primary)]">
                            {cohort.grade} - Sec {cohort.section}
                          </td>
                          <td className="px-4 py-3 text-[var(--text-primary)] tabular-nums">
                            {cohort.photoCount}/{cohort.totalStudents}
                          </td>
                          <td className="px-4 py-3 text-[var(--text-muted)] tabular-nums">
                            {cohort.incompleteCount || 0}
                          </td>
                          <td className="px-4 py-3 font-medium text-[var(--text-primary)] tabular-nums">
                            {cohort.totalStudents}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 font-medium ${
                                isDone
                                  ? "text-emerald-700 dark:text-emerald-400"
                                  : "text-blue-700 dark:text-blue-400"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  isDone ? "bg-emerald-600" : "bg-blue-600"
                                }`}
                              />
                              <span>
                                {cohort.status === "submitted"
                                  ? "Submitted"
                                  : cohort.status === "ready_for_submission"
                                  ? "Ready"
                                  : "In Progress"}
                              </span>
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <Link
                              href={`/teacher/classes/${cohort.id}`}
                              className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                            >
                              <span>Open</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Subtle Access Scope Line */}
          <div className="text-[11px] text-[var(--text-muted)]">
            Permissions: {permissionLabels.join(" · ")}
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}

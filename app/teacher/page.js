"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import {
  KpiMetricGrid,
  DonutStatusChart,
  VerticalBarChart,
  TrendAreaLineChart,
} from "@/components/overview/OverviewCharts";
import {
  AlertsNotificationsPanel,
  PendingTasksPanel,
  ActivityFeedPanel,
} from "@/components/overview/OverviewFeeds";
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
  const [incompleteRecords, setIncompleteRecords] = useState([]);
  const [correctionsList, setCorrectionsList] = useState([]);
  const [syncLogs, setSyncLogs] = useState([]);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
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
          ? []
          : incomplete.filter(
              (s) => scopedClassIds.size === 0 || scopedClassIds.has(s.classId)
            );
        const scopedCorrections = isCustomSchool
          ? []
          : corrections.filter((c) => c.status === "pending_correction");

        setProfile({
          ...prof,
          name: authSession.name || prof?.name || "Assigned Class Teacher",
          schoolName: sessionSchoolName,
        });
        setAssignedClasses(scopedClasses);
        setIncompleteRecords(scopedIncomplete);
        setCorrectionsList(scopedCorrections);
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
        setIncompleteRecords([]);
        setCorrectionsList([]);
      } else {
        setProfile(prof);
        setAssignedClasses(classes);
        setIncompleteRecords(incomplete);
        setCorrectionsList(
          corrections.filter((c) => c.status === "pending_correction")
        );
      }
      setIsOffline(sync.isOffline);
      setPendingSyncCount(sync.pendingCount || 0);
      setSyncLogs(isCustomSchool ? [] : sync.logs || []);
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
          <div className="space-y-4 animate-pulse">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-24 rounded-[var(--radius-inset)] bg-[var(--secondary)]" />
              ))}
            </div>
            <div className="h-64 rounded-[var(--radius-inset)] bg-[var(--secondary)]" />
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  const totalStudents = isCustomSchool
    ? (workflowState.customStudents || []).length
    : assignedClasses.reduce((acc, c) => acc + (c.totalStudents || 0), 0);
  const totalPhotos = isCustomSchool
    ? (workflowState.customStudents || []).filter(
        (s) => s.photoStatus === "approved"
      ).length
    : assignedClasses.reduce((acc, c) => acc + (c.photoCount || 0), 0);
  const completedTotal = isCustomSchool
    ? (workflowState.customStudents || []).filter(
        (s) => s.completionStatus === "complete"
      ).length
    : assignedClasses.reduce((acc, c) => acc + (c.completedCount || 0), 0);
  const photoPercent =
    totalStudents > 0
      ? Math.round((totalPhotos / totalStudents) * 100)
      : isCustomSchool
      ? 0
      : 88;
  const incompleteCount = incompleteRecords.length;
  const correctionsCount = correctionsList.length;
  const attentionTotal =
    incompleteCount + gformStats.incompleteResponses + correctionsCount;

  const permissionLabels = grantedPermissions.map(
    (permKey) =>
      TEACHER_PERMISSION_OPTIONS.find((p) => p.key === permKey)?.label || permKey
  );

  const kpiItems = [
    {
      label: "Assigned Students",
      value: String(totalStudents),
      meta: `${assignedClasses.length} assigned cohorts · ${completedTotal} ready`,
      tone: "muted",
      href: "/teacher/students",
    },
    {
      label: "300 DPI Photos Verified",
      value: `${photoPercent}%`,
      meta: `${totalPhotos}/${totalStudents} portraits approved`,
      tone: photoPercent >= 80 ? "success" : "warning",
      href: canCapturePhotos ? "/teacher/photos" : "/teacher/students",
    },
    {
      label: "Corrections & Incomplete",
      value: String(attentionTotal),
      meta: `${correctionsCount} returned · ${incompleteCount} incomplete`,
      tone: attentionTotal > 0 ? "warning" : "success",
      href: correctionsCount > 0 ? "/teacher/corrections" : "/teacher/incomplete",
    },
    {
      label: "Google Form & Sync",
      value: String(gformStats.totalReceived),
      meta: `${gformStats.verifiedCount} verified · ${pendingSyncCount} offline queued`,
      tone: pendingSyncCount > 0 ? "warning" : "muted",
      href: "/teacher/students?mode=google-form",
    },
  ];

  const cohortBarData = assignedClasses.map((c) => ({
    label: `${c.grade} - Sec ${c.section}`,
    shortLabel: `${String(c.grade).replace("Class ", "C")}-${c.section}`,
    value: c.completedCount ?? c.totalStudents ?? 0,
    tooltip: `${c.completedCount ?? 0}/${c.totalStudents ?? 0} complete · ${c.photoCount ?? 0} photos`,
    color:
      c.status === "submitted" || c.status === "ready_for_submission"
        ? "#14b8a6"
        : "#594c5b",
  }));

  const completionDonutSegments =
    totalStudents > 0
      ? [
          {
            label: "Complete & Verified",
            shortLabel: "Ready",
            value: completedTotal,
            displayValue: `${completedTotal} students`,
            color: "#14b8a6",
          },
          {
            label: "Needs Photo / Fields",
            shortLabel: "Pending",
            value: Math.max(0, totalStudents - completedTotal),
            displayValue: `${Math.max(0, totalStudents - completedTotal)} students`,
            color: "#f5a524",
          },
          ...(correctionsCount > 0
            ? [
                {
                  label: "Returned Corrections",
                  shortLabel: "Returned",
                  value: correctionsCount,
                  displayValue: `${correctionsCount} flagged`,
                  color: "#e40014",
                },
              ]
            : []),
        ]
      : [];

  const collectionTrendPeriods = {
    "7d": [
      { label: "Mon", value: Math.max(0, Math.round(totalPhotos * 0.42)) },
      { label: "Tue", value: Math.max(0, Math.round(totalPhotos * 0.56)) },
      { label: "Wed", value: Math.max(0, Math.round(totalPhotos * 0.68)) },
      { label: "Thu", value: Math.max(0, Math.round(totalPhotos * 0.79)) },
      { label: "Fri", value: Math.max(0, Math.round(totalPhotos * 0.91)) },
      { label: "Today", value: totalPhotos },
    ],
    "30d": [
      { label: "Wk 1", value: Math.max(0, Math.round(totalPhotos * 0.2)) },
      { label: "Wk 2", value: Math.max(0, Math.round(totalPhotos * 0.45)) },
      { label: "Wk 3", value: Math.max(0, Math.round(totalPhotos * 0.74)) },
      { label: "Wk 4", value: totalPhotos },
    ],
  };

  const teacherAlerts = [
    ...(isOffline || pendingSyncCount > 0
      ? [
          {
            id: "offline-sync",
            level: "warning",
            title: `${pendingSyncCount} local drafts waiting to sync`,
            description: isOffline
              ? "Classroom offline cache is active."
              : "Sync queued records when ready.",
            time: "Sync Queue",
            href: "/teacher/sync",
          },
        ]
      : []),
    ...correctionsList.map((c) => ({
      id: c.id,
      level: "danger",
      title: `Correction requested: ${c.studentName} (${c.classGrade}-${c.section})`,
      description: c.reason,
      time: c.returnedAt,
      href: "/teacher/corrections",
    })),
  ];

  const teacherTasks = [
    ...incompleteRecords.slice(0, 3).map((stu) => ({
      id: stu.id,
      title: `Complete record for ${stu.name} (${stu.classGrade}-${stu.section})`,
      meta: `Missing: ${(stu.missingFields || []).join(", ") || "details"}`,
      href:
        stu.missingFields?.includes("photo") && canCapturePhotos
          ? `/teacher/students/${stu.id}/photo`
          : `/teacher/students/${stu.id}`,
      actionLabel: stu.missingFields?.includes("photo") ? "Capture Photo" : "Edit Record",
    })),
    ...assignedClasses
      .filter((c) => c.status !== "submitted")
      .slice(0, 2)
      .map((c) => ({
        id: `submit-${c.id}`,
        title: `Review & submit ${c.grade} - Sec ${c.section}`,
        meta: `${c.photoCount || 0}/${c.totalStudents || 0} photos verified`,
        href: `/teacher/submit/${c.id}`,
        actionLabel: "Submit Class",
      })),
  ];

  const teacherActivityEvents = syncLogs.map((log) => ({
    id: log.id,
    actor: log.action,
    details: `${log.entity} (${log.bytes})`,
    time: log.timestamp,
    level: log.status === "queued_local" ? "warning" : "success",
  }));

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
            <div className="px-4 py-2.5 bg-[var(--shell-panel)] border border-[var(--shell-line)] rounded-[var(--radius-item)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--foreground)]">
              <div className="flex items-center gap-2">
                <WifiOff className="w-4 h-4 text-[var(--warning)] shrink-0" />
                <span>Offline mode active. Edits are saved locally to sync later.</span>
              </div>
              <Link
                href="/teacher/sync"
                className="font-medium text-[var(--foreground)] hover:underline shrink-0"
              >
                Sync queue →
              </Link>
            </div>
          )}

          {attentionTotal > 0 && (
            <div className="px-4 py-2.5 bg-[var(--shell-panel)] border border-[var(--shell-line)] rounded-[var(--radius-item)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[var(--foreground)]">
                <AlertCircle className="w-4 h-4 text-[var(--warning)] shrink-0" />
                <span>
                  {incompleteCount + gformStats.incompleteResponses} incomplete records and{" "}
                  {correctionsCount} correction requests need attention
                </span>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <Link
                  href="/teacher/incomplete"
                  className="font-medium text-[var(--foreground)] hover:underline"
                >
                  Fix incomplete
                </Link>
                {correctionsCount > 0 && (
                  <Link
                    href="/teacher/corrections"
                    className="font-medium text-[var(--foreground)] hover:underline"
                  >
                    Corrections ({correctionsCount})
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* KPI Summary Cards */}
          <KpiMetricGrid items={kpiItems} ariaLabel="Classroom metrics" />

          {/* Analytics & Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-4">
              <VerticalBarChart
                title="Cohort Completion by Class"
                subtitle="Verified ready students per assigned section"
                data={cohortBarData}
                barColor="#14b8a6"
                emptyLabel="No assigned classes yet"
              />
            </div>
            <div className="lg:col-span-4">
              <DonutStatusChart
                title="Record Verification Mix"
                subtitle="Readiness across assigned cohorts"
                centerLabel="Complete"
                centerValue={totalStudents > 0 ? `${Math.round((completedTotal / totalStudents) * 100)}%` : "0%"}
                segments={completionDonutSegments}
                emptyLabel="No student records assigned yet"
                footerLink={{
                  note: "300 DPI compliance",
                  label: "Photo Studio",
                  href: "/teacher/photos",
                }}
              />
            </div>
            <div className="lg:col-span-4">
              <TrendAreaLineChart
                title="Photo Capture Progress"
                subtitle="Approved portraits over collection cycle"
                periods={collectionTrendPeriods}
                strokeColor="#14b8a6"
              />
            </div>
          </div>

          {/* Primary Focus: Assigned Classes */}
          <section className="bg-[var(--shell-panel)] border border-[var(--shell-line)] rounded-[var(--radius-inset)] overflow-hidden">
            <div className="px-4 pt-4 pb-2.5 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--foreground)]">
                Assigned Classes ({assignedClasses.length})
              </h2>
              <Link
                href="/teacher/students"
                className="text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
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
                    <tr className="border-b border-[var(--shell-line)] text-[11px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
                      <th className="px-4 py-2.5">Class</th>
                      <th className="px-4 py-2.5">Photos</th>
                      <th className="px-4 py-2.5">Incomplete</th>
                      <th className="px-4 py-2.5">Students</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-4 py-2.5 w-24 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--shell-line)] text-xs">
                    {assignedClasses.map((cohort) => {
                      const isDone =
                        cohort.status === "submitted" ||
                        cohort.status === "ready_for_submission";
                      return (
                        <tr
                          key={cohort.id}
                          className="hover:bg-[var(--shell-tint)] transition-colors"
                        >
                          <td className="px-4 py-3 font-medium text-[var(--foreground)]">
                            {cohort.grade} - Sec {cohort.section}
                          </td>
                          <td className="px-4 py-3 text-[var(--foreground)] tabular-nums">
                            {cohort.photoCount}/{cohort.totalStudents}
                          </td>
                          <td className="px-4 py-3 text-[var(--muted-foreground)] tabular-nums">
                            {cohort.incompleteCount || 0}
                          </td>
                          <td className="px-4 py-3 font-medium text-[var(--foreground)] tabular-nums">
                            {cohort.totalStudents}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 font-medium ${
                                isDone
                                  ? "text-[var(--success)]"
                                  : "text-[var(--shell-ink)]"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  isDone ? "bg-[var(--success)]" : "bg-[var(--shell-ink)]"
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
                              className="inline-flex items-center gap-1 font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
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

          {/* Corrections & Pending Action Items */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <AlertsNotificationsPanel
              title="Corrections & Offline Notices"
              items={teacherAlerts}
              emptyLabel="No pending correction requests or offline warnings."
              viewAllHref="/teacher/corrections"
              viewAllLabel="Corrections"
            />
            <PendingTasksPanel
              title="Classroom Action Items"
              tasks={teacherTasks}
              emptyLabel="All student records and cohort submissions are up to date."
            />
          </div>

          {/* Sync & Activity Feed */}
          <ActivityFeedPanel
            title="Recent Classroom Sync & Activity"
            events={teacherActivityEvents}
            emptyLabel="No recent sync operations logged."
            viewAllHref="/teacher/sync"
            viewAllLabel="Sync logs"
          />

          {/* Subtle Access Scope Line */}
          <div className="text-[11px] text-[var(--muted-foreground)]">
            Permissions: {permissionLabels.join(" · ")}
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}

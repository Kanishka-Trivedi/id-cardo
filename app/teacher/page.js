"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import BentoDashboardTemplate from "@/components/dashboard/BentoDashboardTemplate";
import NextActionBanner from "@/components/guided/NextActionBanner";
import teacherService from "@/services/teacherService";
import { useWorkflow } from "@/context/WorkflowContext";
import {
  Camera,
  WifiOff,
  Wifi,
} from "lucide-react";
import {
  UsersThreeIcon,
  WarningIcon,
  BuildingIcon,
  SealCheckIcon,
} from "@phosphor-icons/react";

export default function TeacherDashboardPage() {
  const { workflowState } = useWorkflow();
  const isCustomSchool = workflowState && workflowState.scenario !== "existing_school";
  const [profile, setProfile] = useState(null);
  const [assignedClasses, setAssignedClasses] = useState([]);
  const [incompleteCount, setIncompleteCount] = useState(0);
  const [correctionsCount, setCorrectionsCount] = useState(0);
  const [isOffline, setIsOffline] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      teacherService.getProfile(),
      teacherService.getAssignedClasses(),
      teacherService.getIncompleteRecords(),
      teacherService.getCorrections(),
      teacherService.getSyncQueue(),
    ]).then(([prof, classes, incomplete, corrections, sync]) => {
      if (isCustomSchool) {
        const invited = (workflowState.customStaff || []).find((s) => s.role !== "School Admin");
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
        setCorrectionsCount(corrections.filter((c) => c.status === "pending_correction").length);
      }
      setIsOffline(sync.isOffline);
      setIsLoading(false);
    });
  }, [isCustomSchool, workflowState?.customClasses, workflowState?.customStaff, workflowState?.schoolOnboardingDraft?.schoolName, workflowState?.registeredSchoolRecord?.name]);

  const handleToggleOfflineSimulation = () => {
    teacherService.toggleOfflineMode(!isOffline).then((state) => {
      setIsOffline(state);
    });
  };

  if (isLoading) {
    return (
      <AppShell role="teacher">
        <PageContainer title="Classroom Operations Hub">
          <div className="p-8 text-center text-xs text-slate-500">
            Loading assigned classroom cohorts...
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell role="teacher">
      <PageContainer
        title="Classroom Operations & Photo Studio"
        subtitle={`Welcome, ${profile?.name || "Teacher"}. Manage your assigned student cohorts, photo verification, and school submissions.`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/teacher/photos"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-700 rounded-lg shadow-xs transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Camera Studio</span>
            </Link>
          </div>
        }
      >
        {/* OFFLINE ENGINE SIMULATION BANNER */}
        {isOffline && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-xs text-amber-900 shadow-xs">
            <div className="flex items-center gap-2">
              <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Offline Mode Enabled:</strong> Student record edits and
                camera captures are being safely queued in local browser
                storage (IndexedDB cache) and will sync once reconnected.
              </span>
            </div>
            <Link
              href="/teacher/sync"
              className="px-2.5 py-1 bg-amber-200/80 hover:bg-amber-300 rounded font-semibold text-[11px] text-amber-900 shrink-0"
            >
              View Sync Queue
            </Link>
          </div>
        )}

        {(() => {
          const totalStudents = isCustomSchool
            ? (workflowState.customStudents || []).length
            : assignedClasses.reduce((acc, c) => acc + c.totalStudents, 0);
          const totalCompleted = isCustomSchool
            ? (workflowState.customStudents || []).length
            : assignedClasses.reduce((acc, c) => acc + c.completedCount, 0);
          const totalPhotos = isCustomSchool
            ? (workflowState.customStudents || []).filter((s) => s.photoStatus === "approved").length
            : assignedClasses.reduce((acc, c) => acc + c.photoCount, 0);
          const readyPercent = totalStudents > 0 ? Math.round((totalCompleted / totalStudents) * 100) : isCustomSchool ? 0 : 84;
          const photoPercent = totalStudents > 0 ? Math.round((totalPhotos / totalStudents) * 100) : isCustomSchool ? 0 : 88;

          return (
            <BentoDashboardTemplate
              banner={<NextActionBanner role="teacher" />}
              kpis={[
                {
                  category: "Assignments",
                  title: "Assigned Cohorts",
                  metricLabel: "Strict class boundary",
                  value: `${assignedClasses.length} Classes`,
                  delta: profile?.schoolName || "DPS R.K. Puram",
                  tone: "cyan",
                  icon: BuildingIcon,
                  iconSize: 32,
                  href: "/teacher/students",
                },
                {
                  category: "Enrollment",
                  title: "Total Students",
                  metricLabel: "Across assigned sections",
                  value: String(totalStudents),
                  delta: `${totalCompleted} complete`,
                  tone: "blue",
                  icon: UsersThreeIcon,
                  iconSize: 32,
                  href: "/teacher/students",
                },
                {
                  category: "Action Needed",
                  title: "Missing Details",
                  metricLabel: "Photo or blood group",
                  value: String(incompleteCount),
                  delta: "Needs update",
                  deltaTone: incompleteCount > 0 ? "rose" : "emerald",
                  tone: "rose",
                  icon: WarningIcon,
                  iconSize: 32,
                  href: "/teacher/incomplete",
                },
                {
                  category: "Admin Review",
                  title: "Correction Requests",
                  metricLabel: "Returned by Principal",
                  value: String(correctionsCount),
                  delta: correctionsCount > 0 ? "Review notes" : "All clear",
                  deltaTone: correctionsCount > 0 ? "amber" : "emerald",
                  tone: "amber",
                  icon: SealCheckIcon,
                  iconSize: 32,
                  href: "/teacher/corrections",
                },
              ]}
              performance={{
                title: "Cohort Verification Progress",
                defaultPeriod: "Today",
                periods: {
                  Today: {
                    metrics: [
                      { value: String(totalPhotos), label: "Photos Captured", trend: `${photoPercent}% coverage`, trendTone: "emerald" },
                      { value: `${readyPercent}%`, label: "Roster Complete", trend: "300 DPI ready", trendTone: "emerald" },
                      { value: String(incompleteCount), label: "Incomplete Rows", trend: "Pending capture", trendTone: "amber" },
                    ],
                    progressLabel: "Overall Cohort Sign-Off Readiness",
                    progressPercent: readyPercent,
                  },
                  "This Week": {
                    metrics: [
                      { value: String(totalStudents), label: "Students Assigned", trend: "Classes 6A & 6B", trendTone: "blue" },
                      { value: `${photoPercent}%`, label: "Photo Pass Rate", trend: "+9% this week", trendTone: "emerald" },
                      { value: String(correctionsCount), label: "Open Corrections", trend: "Admin feedback", trendTone: "amber" },
                    ],
                    progressLabel: "Weekly Classroom Target",
                    progressPercent: photoPercent,
                  },
                  "This Month": {
                    metrics: [
                      { value: "2", label: "Active Sections", trend: "2026-27 Cycle", trendTone: "emerald" },
                      { value: "100%", label: "Schema Synced", trend: "School Form", trendTone: "emerald" },
                      { value: isOffline ? "Offline" : "Online", label: "Storage Sync", trend: "IndexedDB safe", trendTone: "blue" },
                    ],
                    progressLabel: "Monthly Readiness SLA",
                    progressPercent: 92,
                  },
                },
                activities: [
                  { text: `Captured 3:4 passport portraits for Class 6A cohort`, badge: "Cleared", tone: "emerald" },
                  { text: `${incompleteCount} student records missing photo or blood group`, badge: "Review", tone: "amber" },
                  { text: `${correctionsCount} admin correction note queued for follow-up`, badge: "Action", tone: "blue" },
                ],
                secondaryAction: {
                  label: "Import CSV Roster",
                  href: "/teacher/import",
                },
                primaryAction: {
                  label: "Open Photo Studio",
                  href: "/teacher/photos",
                },
              }}
              allocation={{
                title: "Portrait Capture Allocation",
                tone: "emerald",
                periods: {
                  week: { percent: photoPercent, delta: "+7.4% captures this week", footerValue: `${totalPhotos} / ${totalStudents} photos` },
                  month: { percent: readyPercent, delta: "+12% records verified", footerValue: `${totalCompleted} / ${totalStudents} verified` },
                  year: { percent: 94, delta: "Academic Cycle 2026-27", footerValue: `${assignedClasses.length} Assigned Classes` },
                },
                footerLabel: "Studio Queue",
                avatars: ["MK", "AS", "6A"],
                membersLabel: "Faculty Capture",
              }}
              breakdown={{
                title: "Student Record Readiness Mix",
                periods: {
                  week: {
                    centerLabel: "Students",
                    centerValue: String(totalStudents),
                    segments: [
                      { label: "Complete & Ready", displayValue: String(totalCompleted), share: `${readyPercent}%`, rawValue: totalCompleted, tone: "emerald" },
                      { label: "Incomplete Fields", displayValue: String(incompleteCount), share: `${Math.max(1, 100 - readyPercent)}%`, rawValue: Math.max(1, incompleteCount), tone: "amber" },
                      { label: "Admin Corrections", displayValue: String(correctionsCount), share: `${correctionsCount} items`, rawValue: Math.max(1, correctionsCount), tone: "rose" },
                    ],
                  },
                  month: {
                    centerLabel: "Photos",
                    centerValue: `${photoPercent}%`,
                    segments: [
                      { label: "300 DPI Approved", displayValue: String(totalPhotos), share: `${photoPercent}%`, rawValue: totalPhotos, tone: "emerald" },
                      { label: "Awaiting Retake", displayValue: String(Math.max(1, totalStudents - totalPhotos)), share: `${Math.max(1, 100 - photoPercent)}%`, rawValue: Math.max(1, totalStudents - totalPhotos), tone: "amber" },
                      { label: "Synced Offline Drafts", displayValue: "2", share: "Local", rawValue: 2, tone: "blue" },
                    ],
                  },
                  year: {
                    centerLabel: "Cohorts",
                    centerValue: String(assignedClasses.length),
                    segments: [
                      { label: "Submitted Cohorts", displayValue: String(assignedClasses.filter((c) => c.status === "submitted").length), share: "50%", rawValue: 50, tone: "emerald" },
                      { label: "In Progress", displayValue: String(assignedClasses.filter((c) => c.status !== "submitted").length), share: "50%", rawValue: 50, tone: "blue" },
                      { label: "Rejected", displayValue: "0", share: "0%", rawValue: 1, tone: "amber" },
                    ],
                  },
                },
              }}
              queue={{
                title: "My Assigned Classroom Cohorts",
                recordLabel: "cohorts",
                searchPlaceholder: "Search grade, section, or academic year...",
                primaryAction: {
                  label: "Add Student",
                  href: "/teacher/students/new",
                },
                secondaryHref: "/teacher/drafts",
                secondaryLabel: "Offline Drafts",
                columns: ["Cohort ID", "Grade & Section", "Academic Cycle", "Readiness", "Photos", "Students", "Status"],
                statusOptions: [
                  { value: "submitted", label: "Submitted" },
                  { value: "ready", label: "Ready for Sign-off" },
                  { value: "incomplete", label: "In Progress" },
                ],
                rows: assignedClasses.map((cohort) => {
                  const pct = cohort.totalStudents > 0 ? Math.round((cohort.completedCount / cohort.totalStudents) * 100) : 0;
                  const statusKey =
                    cohort.status === "submitted"
                      ? "submitted"
                      : cohort.status === "ready_for_submission"
                      ? "ready"
                      : "incomplete";
                  return {
                    id: cohort.id,
                    code: cohort.id.toUpperCase(),
                    subCode: `${cohort.consentCount}/${cohort.totalStudents} consents`,
                    entity: `${cohort.grade} - Sec ${cohort.section}`,
                    entitySub: profile?.schoolName || "DPS R.K. Puram",
                    avatar: cohort.section || "CL",
                    scope: cohort.academicYear,
                    scopeSub: `${cohort.incompleteCount} incomplete`,
                    stage: "Data Entry",
                    progress: pct,
                    stageTone: pct === 100 ? "emerald" : "cyan",
                    tag: `${cohort.photoCount}/${cohort.totalStudents} photos`,
                    tagTone: "cyan",
                    metric: `${cohort.totalStudents}`,
                    statusKey,
                    statusLabel:
                      statusKey === "submitted"
                        ? "Submitted"
                        : statusKey === "ready"
                        ? "Ready"
                        : "Pending",
                    statusTone: statusKey === "submitted" || statusKey === "ready" ? "emerald" : "amber",
                    statusSub: "Principal queue",
                    href: `/teacher/classes/${cohort.id}`,
                  };
                }),
              }}
            />
          );
        })()}
      </PageContainer>
    </AppShell>
  );
}

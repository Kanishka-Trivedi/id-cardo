"use client";

import React, { useState, useEffect } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import Button from "@/components/ui/Button";
import BentoDashboardTemplate from "@/components/dashboard/BentoDashboardTemplate";
import NextActionBanner from "@/components/guided/NextActionBanner";
import { useWorkflow } from "@/context/WorkflowContext";
import { schoolService } from "@/services/schoolService";
import {
  Plus,
  FileSpreadsheet,
  CheckCircle2,
  Info,
} from "lucide-react";
import {
  UsersThreeIcon,
  SealCheckIcon,
  CameraIcon,
  FactoryIcon,
} from "@phosphor-icons/react";
import Link from "next/link";

export default function SchoolOverviewPage() {
  const { workflowState } = useWorkflow();
  const [profile, setProfile] = useState(null);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    schoolService.getProfile().then((data) => setProfile(data));
    schoolService.getClasses().then((data) => setClasses(data));
    schoolService.getStudents().then((data) => setStudents(data));
    schoolService.getAuditLogs().then((data) => setAuditLogs(data));
  }, []);

  if (!profile) return null;

  const isCustomNewSchool = workflowState && workflowState.scenario !== "existing_school";
  const draft = workflowState?.schoolOnboardingDraft || {};
  const regSchool = workflowState?.registeredSchoolRecord || {};

  const effectiveProfile = isCustomNewSchool
    ? {
        ...profile,
        name: draft.schoolName || regSchool.name || "New School Campus",
        totalStudents: 0,
        assignedReseller: {
          id: regSchool.assignedResellerId || draft.previewReseller?.resellerId || "PENDING",
          name: regSchool.assignedResellerName || draft.previewReseller?.resellerName || "Pending Admin Allocation",
          matchType: regSchool.allocationType || draft.previewReseller?.level || "Awaiting Verification",
        },
      }
    : profile;

  const effectiveClasses = isCustomNewSchool ? (workflowState?.customClasses || []) : classes;
  const effectiveStudents = isCustomNewSchool ? (workflowState?.customStudents || []) : students;
  const customTotalStudents = isCustomNewSchool ? effectiveStudents.length : profile.totalStudents;
  const effectiveProfileFinal = isCustomNewSchool
    ? {
        ...effectiveProfile,
        totalStudents: customTotalStudents,
      }
    : effectiveProfile;
  const effectiveLogs = isCustomNewSchool
    ? (workflowState?.auditTrail || []).map((a) => ({
        actor: a.actor,
        details: a.action,
        time: a.timestamp,
      }))
    : auditLogs;

  const activeOrdersList = workflowState?.orders || [];
  const verifiedConsentCount = effectiveStudents.filter(
    (s) => s.consentStatus === "verified" || s.consentStatus === "paper_signed"
  ).length;
  const consentPercentage = isCustomNewSchool
    ? effectiveStudents.length > 0
      ? Math.round((verifiedConsentCount / effectiveStudents.length) * 100)
      : 0
    : effectiveStudents.length > 0
    ? Math.round((verifiedConsentCount / effectiveStudents.length) * 100)
    : 94;
  const approvedPhotosCount = effectiveStudents.filter((s) => s.photoStatus === "approved").length;
  const photoPercentage = isCustomNewSchool
    ? effectiveStudents.length > 0
      ? Math.round((approvedPhotosCount / effectiveStudents.length) * 100)
      : 0
    : effectiveStudents.length > 0
    ? Math.round((approvedPhotosCount / effectiveStudents.length) * 100)
    : 85;

  return (
    <AppShell initialRole="school">
      <PageContainer
        title={isCustomNewSchool ? `${effectiveProfile.name} Command Center` : "School Administrative Command Center"}
        subtitle={
          isCustomNewSchool
            ? `UDISE: ${draft.udise || "New Campus"} • Assigned Partner: ${effectiveProfile.assignedReseller.name}. Complete your guided setup to begin collecting student records and launching ID card orders.`
            : "Manage student datasets, supervise teacher submissions, verify parent DPDP consents, and coordinate ID card manufacturing with your assigned partner."
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/school/import">
              <Button variant="secondary" size="sm" leftIcon={<FileSpreadsheet className="w-3.5 h-3.5" />}>
                Import CSV
              </Button>
            </Link>
            <Link href="/school/students">
              <Button variant="primary" size="sm" className="bg-blue-600 hover:bg-blue-700" leftIcon={<Plus className="w-3.5 h-3.5" />}>
                Add Student
              </Button>
            </Link>
          </div>
        }
      >
        {/* Synthetic Demonstration Notice */}
        <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-amber-950">
          <div className="flex items-center gap-2 font-medium">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Fictional Enterprise Demonstration Dataset:</strong> Student profiles, enrollment records, and school parameters are synthetic enterprise mocks for UI/UX validation.
            </span>
          </div>
          <span className="font-mono text-[10px] bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded font-bold uppercase shrink-0">
            Demo Mock
          </span>
        </div>

        {/* Global Toast */}
        {toast && (
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs sm:text-sm flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
              <span>{toast}</span>
            </div>
            <button type="button" onClick={() => setToast(null)} className="text-xs font-bold text-blue-700 hover:underline">
              Dismiss
            </button>
          </div>
        )}

        <BentoDashboardTemplate
          banner={<NextActionBanner role="school" />}
          kpis={[
            {
              category: "Enrollment",
              title: "Total Students",
              metricLabel: `Across ${effectiveClasses.length} grades & sections`,
              value: String(effectiveProfileFinal.totalStudents),
              delta: isCustomNewSchool ? (effectiveStudents.length > 0 ? "Roster synced" : "Awaiting setup") : "+4.2% verified",
              tone: "blue",
              icon: UsersThreeIcon,
              iconSize: 32,
              href: effectiveStudents.length > 0 || !isCustomNewSchool ? "/school/students" : "/school/onboarding",
            },
            {
              category: "Compliance",
              title: "Parent Consent",
              metricLabel: "DPDP Act digital & paper",
              value: `${consentPercentage}%`,
              delta: `${verifiedConsentCount}/${effectiveStudents.length || 0} signed`,
              tone: "emerald",
              icon: SealCheckIcon,
              iconSize: 32,
              href: "/school/students",
            },
            {
              category: "Pre-Press",
              title: "Photos Approved",
              metricLabel: "300 DPI portrait check",
              value: `${photoPercentage}%`,
              delta: `${approvedPhotosCount} ready`,
              tone: "violet",
              icon: CameraIcon,
              iconSize: 32,
              href: "/school/photos",
            },
            {
              category: "Manufacturing",
              title: "Active Plant Orders",
              metricLabel: isCustomNewSchool
                ? "Complete setup to launch order"
                : "ORD-2026-0089 at plant",
              value: isCustomNewSchool ? `${activeOrdersList.length} Batches` : "1 Batch",
              delta: "Assigned: " + (effectiveProfile.assignedReseller?.id || "PENDING"),
              tone: "amber",
              icon: FactoryIcon,
              iconSize: 32,
              href: "/school/orders",
            },
          ]}
          performance={{
            title: "Campus ID Readiness",
            defaultPeriod: "Today",
            periods: {
              Today: {
                metrics: [
                  { value: String(effectiveClasses.length), label: "Active Grades", trend: isCustomNewSchool ? "Configure classes" : "Roster synced", trendTone: isCustomNewSchool ? "amber" : "emerald" },
                  { value: `${consentPercentage}%`, label: "DPDP Consent", trend: isCustomNewSchool ? "Not started" : "Act Sec 9 OK", trendTone: isCustomNewSchool ? "amber" : "emerald" },
                  { value: `${photoPercentage}%`, label: "Photo QC Pass", trend: "300 DPI check", trendTone: "blue" },
                ],
                progressLabel: "Campus Submission Progress",
                progressPercent: Math.round((consentPercentage + photoPercentage) / 2),
              },
              "This Week": {
                metrics: [
                  { value: String(effectiveStudents.length), label: "Records Audited", trend: isCustomNewSchool ? "No records yet" : "+18 added", trendTone: isCustomNewSchool ? "amber" : "emerald" },
                  { value: isCustomNewSchool ? "0" : "1", label: "Proofs Pending", trend: isCustomNewSchool ? "Setup stage" : "Class 6 Batch", trendTone: "amber" },
                  { value: isCustomNewSchool ? "Verified" : "100%", label: "Reseller Partner", trend: effectiveProfile.assignedReseller?.name, trendTone: "emerald" },
                ],
                progressLabel: "Weekly Sign-off Readiness",
                progressPercent: isCustomNewSchool ? 33 : 88,
              },
              "This Month": {
                metrics: [
                  { value: String(effectiveProfile.totalStudents), label: "Target Enrollment", trend: "Session 26-27", trendTone: "emerald" },
                  { value: isCustomNewSchool ? "Pending" : "94%", label: "Verification Rate", trend: isCustomNewSchool ? "New onboarding" : "+6.2% MoM", trendTone: "emerald" },
                  { value: String(activeOrdersList.length), label: "Active Batches", trend: isCustomNewSchool ? "No dispatch yet" : "BlueDart Active", trendTone: "emerald" },
                ],
                progressLabel: "Academic Cycle Completion",
                progressPercent: isCustomNewSchool ? 33 : 91,
              },
            },
            activities: effectiveLogs.slice(0, 3).map((l) => ({
              text: `${l.actor}: ${l.details}`,
              badge: l.time,
              tone: "blue",
            })),
            secondaryAction: {
              label: "Data Sharing Grants",
              href: "/school/sharing",
            },
            primaryAction: {
              label: isCustomNewSchool ? "Continue Setup" : "Review & Freeze Proofs",
              href: isCustomNewSchool ? "/school/onboarding" : "/school/proofs",
            },
          }}
          allocation={{
            title: "Grade Data Readiness",
            tone: "emerald",
            periods: {
              week: { percent: photoPercentage, delta: isCustomNewSchool ? "Setup in progress" : "+5.1% portrait completion", footerValue: effectiveProfile.assignedReseller?.name || "Awaiting Partner" },
              month: { percent: consentPercentage, delta: isCustomNewSchool ? "Awaiting consent policy" : "+8.4% DPDP consent rate", footerValue: effectiveProfile.assignedReseller?.matchType || "PIN Match" },
              year: { percent: isCustomNewSchool ? 33 : 94, delta: "Academic Cycle 2026-27", footerValue: `${effectiveProfile.totalStudents} Students` },
            },
            footerLabel: "Assigned Partner",
            avatars: ["SA", "TE", "RS"],
            membersLabel: "Principal & Staff",
          }}
          breakdown={{
            title: "Student Consent & Photo Mix",
            periods: {
              week: {
                centerLabel: "Students",
                centerValue: String(effectiveProfile.totalStudents),
                segments: isCustomNewSchool
                  ? [
                      { label: "Onboarding Setup", displayValue: "33%", share: "33%", rawValue: 33, tone: "blue" },
                      { label: "Pending Config", displayValue: "67%", share: "67%", rawValue: 67, tone: "amber" },
                    ]
                  : [
                      { label: "Consent Verified", displayValue: `${consentPercentage}%`, share: `${consentPercentage}%`, rawValue: consentPercentage, tone: "emerald" },
                      { label: "300 DPI Photos Approved", displayValue: `${photoPercentage}%`, share: `${photoPercentage}%`, rawValue: photoPercentage, tone: "blue" },
                      { label: "Pending Review", displayValue: `${Math.max(4, 100 - photoPercentage)}%`, share: `${Math.max(4, 100 - photoPercentage)}%`, rawValue: Math.max(4, 100 - photoPercentage), tone: "amber" },
                    ],
              },
              month: {
                centerLabel: "Students",
                centerValue: String(effectiveProfile.totalStudents),
                segments: isCustomNewSchool
                  ? [{ label: "Awaiting Student Roster", displayValue: "0", share: "100%", rawValue: 100, tone: "amber" }]
                  : [
                      { label: "Digital Parent Consent", displayValue: "82%", share: "82%", rawValue: 82, tone: "emerald" },
                      { label: "Paper Signed Consent", displayValue: "12%", share: "12%", rawValue: 12, tone: "blue" },
                      { label: "Awaiting Guardian", displayValue: "6%", share: "6%", rawValue: 6, tone: "amber" },
                    ],
              },
              year: {
                centerLabel: "Cycle",
                centerValue: "2026-27",
                segments: isCustomNewSchool
                  ? [{ label: "Initial Campus Setup", displayValue: "Active", share: "100%", rawValue: 100, tone: "blue" }]
                  : [
                      { label: "Ready for Print", displayValue: "86%", share: "86%", rawValue: 86, tone: "emerald" },
                      { label: "In Proof Sign-off", displayValue: "9%", share: "9%", rawValue: 9, tone: "blue" },
                      { label: "Data Corrections", displayValue: "5%", share: "5%", rawValue: 5, tone: "amber" },
                    ],
              },
            },
          }}
          queue={{
            title: "Grade & Class ID Card Queue",
            recordLabel: "grades",
            searchPlaceholder: "Search grade, teacher, or status...",
            primaryAction: {
              label: isCustomNewSchool ? "Complete Guided Setup" : "Manage Classes",
              href: isCustomNewSchool ? "/school/onboarding" : "/school/classes",
            },
            secondaryHref: "/school/approvals",
            secondaryLabel: "Teacher Approvals",
            columns: ["Class ID", "Grade & Teacher", "Sections", "Readiness", "Flow Stage", "Students", "Status"],
            statusOptions: [
              { value: "ready", label: "Approved / Ready" },
              { value: "progress", label: "In Progress" },
            ],
            rows: effectiveClasses.map((cls) => {
              const readyLike = /approved|ready|print/i.test(cls.idCardStatus || "");
              return {
                id: cls.id,
                code: cls.id.toUpperCase(),
                subCode: `PIN ${draft.pincode || effectiveProfile.pincode || "110022"}`,
                entity: cls.grade,
                entitySub: `Lead: ${cls.classTeacher}`,
                avatar: cls.grade.slice(0, 2).toUpperCase(),
                scope: cls.sections.join(", "),
                scopeSub: `${cls.sections.length} sections`,
                stage: cls.idCardStatus || "Collecting Data",
                progress: readyLike ? 95 : 68,
                stageTone: readyLike ? "emerald" : "blue",
                tag: "Cohort",
                tagTone: "blue",
                metric: `${cls.totalStudents} Students`,
                statusKey: readyLike ? "ready" : "progress",
                statusLabel: readyLike ? "Ready" : "Active",
                statusTone: readyLike ? "emerald" : "amber",
                statusSub: "Academic 26-27",
                href: "/school/classes",
              };
            }),
          }}
        />
      </PageContainer>
    </AppShell>
  );
}

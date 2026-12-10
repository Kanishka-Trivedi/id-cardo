"use client";

import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import {
  KpiMetricGrid,
  DonutStatusChart,
  VerticalBarChart,
  HorizontalBarChart,
} from "@/components/overview/OverviewCharts";
import {
  AlertsNotificationsPanel,
  PendingTasksPanel,
  ActivityFeedPanel,
} from "@/components/overview/OverviewFeeds";
import { useWorkflow } from "@/context/WorkflowContext";
import { schoolService } from "@/services/schoolService";
import {
  GFORM_CHANGED_EVENT,
  computeCollectionStats,
} from "@/services/googleFormCollectionService";
import {
  Plus,
  Search,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
} from "@/components/ui/icons";

export default function SchoolOverviewPage() {
  const { workflowState, getNextAction } = useWorkflow();
  const [profile, setProfile] = useState(null);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [proofs, setProofs] = useState([]);
  const [reprints, setReprints] = useState([]);
  const [sharingGroups, setSharingGroups] = useState([]);
  const [photoQcItems, setPhotoQcItems] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState("classes");
  const [searchTerm, setSearchTerm] = useState("");
  const [gformStats, setGformStats] = useState({
    totalReceived: 0,
    verifiedCount: 0,
    incompleteResponses: 0,
    perClassProgress: [],
  });

  const loadSchoolData = () => {
    return Promise.all([
      schoolService.getProfile(),
      schoolService.getClasses(),
      schoolService.getStudents(),
      schoolService.getAuditLogs(),
      schoolService.getProofs(),
      schoolService.getReprints(),
      schoolService.getSharingGroups(),
      schoolService.getPhotoQCItems(),
    ]).then(([prof, cls, stu, logs, prf, rep, grp, pqc]) => {
      setProfile(prof);
      setClasses(cls);
      setStudents(stu);
      setAuditLogs(logs);
      setProofs(prf);
      setReprints(rep);
      setSharingGroups(grp);
      setPhotoQcItems(pqc);
      setIsLoading(false);
      setIsRefreshing(false);
    });
  };

  useEffect(() => {
    loadSchoolData();
  }, []);

  useEffect(() => {
    const syncGforms = () => {
      const sId = workflowState?.registeredSchoolRecord?.id || "SCH-000101";
      setGformStats(computeCollectionStats({ schoolId: sId }));
    };
    syncGforms();
    window.addEventListener(GFORM_CHANGED_EVENT, syncGforms);
    window.addEventListener("storage", syncGforms);
    return () => {
      window.removeEventListener(GFORM_CHANGED_EVENT, syncGforms);
      window.removeEventListener("storage", syncGforms);
    };
  }, [workflowState?.registeredSchoolRecord?.id]);

  const nextAction = getNextAction("school");

  const isCustomNewSchool =
    workflowState && workflowState.scenario !== "existing_school";
  const draft = workflowState?.schoolOnboardingDraft || {};
  const regSchool = workflowState?.registeredSchoolRecord || {};

  const effectiveProfile = profile
    ? isCustomNewSchool
      ? {
          ...profile,
          name: draft.schoolName || regSchool.name || "New School Campus",
          totalStudents: 0,
          assignedReseller: {
            id:
              regSchool.assignedResellerId ||
              draft.previewReseller?.resellerId ||
              "PENDING",
            name:
              regSchool.assignedResellerName ||
              draft.previewReseller?.resellerName ||
              "Pending Admin Allocation",
          },
        }
      : profile
    : null;

  const effectiveClasses = isCustomNewSchool
    ? workflowState?.customClasses || []
    : classes;
  const effectiveStudents = isCustomNewSchool
    ? workflowState?.customStudents || []
    : students;

  const filteredClasses = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return effectiveClasses;
    return effectiveClasses.filter((cls) =>
      [cls.grade, cls.classTeacher, ...(cls.sections || [])]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [effectiveClasses, searchTerm]);

  if (isLoading || !effectiveProfile) {
    return (
      <AppShell initialRole="school">
        <PageContainer title="School Operations">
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

  const totalStudentsCount = isCustomNewSchool
    ? effectiveStudents.length
    : effectiveProfile.totalStudents;
  const verifiedConsentCount = effectiveStudents.filter(
    (s) => s.consentStatus === "verified" || s.consentStatus === "paper_signed"
  ).length;
  const pendingConsentCount = Math.max(0, effectiveStudents.length - verifiedConsentCount);
  const consentPercentage =
    effectiveStudents.length > 0
      ? Math.round((verifiedConsentCount / effectiveStudents.length) * 100)
      : isCustomNewSchool
      ? 0
      : 94;

  const approvedPhotosCount = effectiveStudents.filter(
    (s) => s.photoStatus === "approved"
  ).length;
  const pendingPhotosCount = Math.max(0, effectiveStudents.length - approvedPhotosCount);
  const photoPercentage =
    effectiveStudents.length > 0
      ? Math.round((approvedPhotosCount / effectiveStudents.length) * 100)
      : isCustomNewSchool
      ? 0
      : 85;

  const activeOrders = workflowState?.orders || [];
  const pendingProofs = isCustomNewSchool
    ? []
    : proofs.filter((p) => p.status === "pending_approval");
  const flaggedPhotos = isCustomNewSchool
    ? []
    : photoQcItems.filter((q) => q.qcStatus !== "approved");
  const pendingReprints = isCustomNewSchool
    ? []
    : reprints.filter((r) => r.status === "pending_batch");
  const activeGrants = isCustomNewSchool ? [] : sharingGroups;

  const effectiveLogs = isCustomNewSchool
    ? (workflowState?.auditTrail || []).map((a) => ({
        id: a.id,
        actor: a.actor,
        details: a.action,
        time: a.timestamp,
        category: a.role,
      }))
    : auditLogs;

  const kpiItems = [
    {
      label: "Students Enrolled",
      value: totalStudentsCount.toLocaleString("en-IN"),
      meta: `${effectiveClasses.length} configured classes · ${effectiveProfile.currentAcademicYear || "2026-27"}`,
      tone: "muted",
      href: "/school/students",
    },
    {
      label: "DPDP Consent Verified",
      value: `${consentPercentage}%`,
      meta: `${verifiedConsentCount} verified · ${pendingConsentCount} pending`,
      tone: consentPercentage >= 80 ? "success" : "warning",
      href: "/school/approvals",
    },
    {
      label: "300 DPI Photo Readiness",
      value: `${photoPercentage}%`,
      meta: `${flaggedPhotos.length} QC flags awaiting review`,
      tone: flaggedPhotos.length > 0 ? "warning" : "success",
      href: "/school/photos",
    },
    {
      label: "Active Orders & Forms",
      value: String(activeOrders.length),
      meta:
        gformStats.totalReceived > 0
          ? `${gformStats.totalReceived} Google Form responses received`
          : `${pendingProofs.length} proofs awaiting sign-off`,
      tone: pendingProofs.length > 0 ? "warning" : "muted",
      href: "/school/orders",
    },
  ];

  const classBarData = effectiveClasses.slice(0, 6).map((cls) => {
    const matchedFormProg = (gformStats.perClassProgress || []).find(
      (p) =>
        p.classGrade?.toLowerCase() === cls.grade?.toLowerCase() ||
        p.classId === cls.id
    );
    const total = (cls.totalStudents || 0) + (matchedFormProg?.imported || 0);
    return {
      label: cls.grade,
      shortLabel: cls.grade.replace("Class ", "C"),
      value: total,
      tooltip: `${total} students · ${cls.idCardStatus || "Active"}`,
      color: /approved|ready|print/i.test(cls.idCardStatus || "")
        ? "#14b8a6"
        : "#594c5b",
    };
  });

  const compliancePeriods = {
    Consent: {
      centerLabel: "Verified",
      centerValue: `${consentPercentage}%`,
      segments:
        effectiveStudents.length > 0
          ? [
              {
                label: "Verified Consent",
                shortLabel: "Verified",
                value: verifiedConsentCount,
                displayValue: `${verifiedConsentCount} students`,
                color: "#14b8a6",
              },
              {
                label: "Pending Parent Sign",
                shortLabel: "Pending",
                value: pendingConsentCount,
                displayValue: `${pendingConsentCount} students`,
                color: "#f5a524",
              },
            ]
          : [],
    },
    Photos: {
      centerLabel: "300 DPI",
      centerValue: `${photoPercentage}%`,
      segments:
        effectiveStudents.length > 0
          ? [
              {
                label: "Approved 300 DPI",
                shortLabel: "Approved",
                value: approvedPhotosCount,
                displayValue: `${approvedPhotosCount} photos`,
                color: "#14b8a6",
              },
              {
                label: "Missing / Retake Needed",
                shortLabel: "Pending",
                value: pendingPhotosCount,
                displayValue: `${pendingPhotosCount} photos`,
                color: "#e40014",
              },
            ]
          : [],
    },
  };

  const pipelineRows = [
    {
      label: "Configured Classes",
      value: effectiveClasses.length,
      percent: Math.min(100, effectiveClasses.length * 15),
      displayValue: `${effectiveClasses.length} cohorts`,
      color: "#594c5b",
    },
    {
      label: "DPDP Guardian Consent",
      value: consentPercentage,
      percent: consentPercentage,
      displayValue: `${consentPercentage}%`,
      color: "#14b8a6",
    },
    {
      label: "Print-Ready 300 DPI Photos",
      value: photoPercentage,
      percent: photoPercentage,
      displayValue: `${photoPercentage}%`,
      color: "#14b8a6",
    },
    {
      label: "Active Sharing Grants",
      value: activeGrants.length,
      percent: Math.min(100, activeGrants.length * 35),
      displayValue: `${activeGrants.length} active`,
      color: "#f5a524",
    },
  ];

  const schoolAlerts = [
    ...(pendingProofs.map((prf) => ({
      id: prf.id,
      level: "warning",
      title: `Digital proof sign-off required (${prf.id})`,
      description: `${prf.batchName} · ${prf.totalCards} cards from ${prf.resellerName}`,
      time: prf.submittedAt,
      href: "/school/proofs",
    }))),
    ...(flaggedPhotos.slice(0, 2).map((q) => ({
      id: q.id,
      level: "danger",
      title: `Photo QC flag: ${q.studentName} (${q.classGrade || "Student"})`,
      description: q.issue || "Requires daylight retake at 300 DPI",
      time: "QC Check",
      href: "/school/photos",
    }))),
    ...(pendingReprints.map((r) => ({
      id: r.id,
      level: "warning",
      title: `Reprint request: ${r.studentName} (${r.classGrade})`,
      description: `${r.reason} · ${r.feeAmount}`,
      time: r.requestedAt,
      href: "/school/orders",
    }))),
  ];

  const schoolTasks = [
    ...(nextAction
      ? [
          {
            id: "next-action",
            title: nextAction.title,
            meta: `Responsible: ${nextAction.responsibleRole || "School Admin"}`,
            href: nextAction.actionRoute || "/school/onboarding",
            actionLabel: nextAction.actionLabel || "Continue",
          },
        ]
      : []),
    ...(pendingProofs.length > 0
      ? [
          {
            id: "approve-proofs",
            title: `Inspect & sign off ${pendingProofs.length} digital card proof`,
            meta: `Watermarked CR80 layout · Reseller: ${effectiveProfile.assignedReseller?.name || "Partner"}`,
            href: "/school/proofs",
            actionLabel: "Review Proof",
          },
        ]
      : []),
    ...(gformStats.incompleteResponses > 0
      ? [
          {
            id: "gform-verify",
            title: `Verify ${gformStats.incompleteResponses} incoming Google Form submissions`,
            meta: `${gformStats.totalReceived} total form responses collected`,
            href: "/school/students",
            actionLabel: "Review Roster",
          },
        ]
      : []),
    {
      id: "sharing-grants",
      title: `Manage ${activeGrants.length} active reseller data sharing grants`,
      meta: `Assigned partner: ${effectiveProfile.assignedReseller?.name || "Pending"}`,
      href: "/school/sharing",
      actionLabel: "Data Sharing",
    },
  ];

  return (
    <AppShell initialRole="school">
      <PageContainer
        title={isCustomNewSchool ? effectiveProfile.name : "School Operations"}
        subtitle={`${effectiveProfile.name} · UDISE ${effectiveProfile.udise || "Pending"} · Partner: ${effectiveProfile.assignedReseller?.name || "Unassigned"}`}
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIsRefreshing(true);
                loadSchoolData();
              }}
              title="Refresh campus metrics"
              aria-label="Refresh campus metrics"
              className="w-8 h-8 rounded-full inline-flex items-center justify-center border border-[var(--shell-line)] bg-[var(--shell-sheet)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--shell-tint)] transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            </button>
            <Link href="/school/students">
              <Button variant="secondary" size="sm">
                Students Roster
              </Button>
            </Link>
            <Link
              href={
                isCustomNewSchool && !workflowState?.schoolSetupComplete
                  ? "/school/onboarding"
                  : "/school/orders/new"
              }
            >
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="w-3.5 h-3.5" />}
              >
                {isCustomNewSchool && !workflowState?.schoolSetupComplete
                  ? "Guided Setup"
                  : "New Order"}
              </Button>
            </Link>
          </div>
        }
      >
        <div className="space-y-5">
          {/* Priority Workflow Strip */}
          {nextAction && (
            <div className="px-4 py-2.5 bg-[var(--shell-panel)] border border-[var(--shell-line)] rounded-[var(--radius-item)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[var(--foreground)]">
                {nextAction.status === "ready" ? (
                  <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-[var(--warning)] shrink-0" />
                )}
                <span>{nextAction.title}</span>
              </div>
              <Link
                href={nextAction.actionRoute}
                className="font-medium text-[var(--foreground)] hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <span>{nextAction.actionLabel}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {/* KPI Summary Cards */}
          <KpiMetricGrid items={kpiItems} ariaLabel="School operational metrics" />

          {/* Analytics & Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-5">
              <VerticalBarChart
                title="Enrolled Students by Class"
                subtitle="Cohort capacity & active collection"
                data={classBarData}
                barColor="#594c5b"
                emptyLabel="Configure classes to compare cohort counts"
              />
            </div>
            <div className="lg:col-span-4">
              <DonutStatusChart
                title="Compliance & Photo Mix"
                subtitle="Switch between Consent & Photo QC"
                periods={compliancePeriods}
                emptyLabel="No student records collected yet"
                footerLink={{
                  note: "DPDP Parental Consent Engine",
                  label: "Approvals",
                  href: "/school/approvals",
                }}
              />
            </div>
            <div className="lg:col-span-3">
              <HorizontalBarChart
                title="Campus Readiness"
                subtitle="Pre-order readiness indicators"
                rows={pipelineRows}
                footerLink={{
                  note: "Setup progress",
                  label: "Guided Setup",
                  href: "/school/onboarding",
                }}
              />
            </div>
          </div>

          {/* Primary Content Tabs: Class Readiness vs Orders & Proofs */}
          <section className="bg-[var(--shell-panel)] border border-[var(--shell-line)] rounded-[var(--radius-inset)] overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--shell-line)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-4 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setActiveTab("classes")}
                  className={`pb-0.5 border-b-2 transition-colors cursor-pointer ${
                    activeTab === "classes"
                      ? "border-[var(--foreground)] text-[var(--foreground)] font-semibold"
                      : "border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  }`}
                >
                  Class Readiness ({effectiveClasses.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("orders")}
                  className={`pb-0.5 border-b-2 transition-colors cursor-pointer ${
                    activeTab === "orders"
                      ? "border-[var(--foreground)] text-[var(--foreground)] font-semibold"
                      : "border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  }`}
                >
                  Orders & Delivery ({activeOrders.length})
                </button>
              </div>

              {activeTab === "classes" && (
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[var(--muted-foreground)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Filter grade or teacher..."
                    className="w-full sm:w-52 pl-8 pr-3 py-1.5 text-xs bg-[var(--shell-tint)] border border-[var(--shell-line)] rounded-full text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none"
                  />
                </div>
              )}
            </div>

            {activeTab === "classes" ? (
              filteredClasses.length === 0 ? (
                <div className="p-8">
                  <EmptyState
                    title="No classes configured"
                    description="Configure classes and sections to begin collecting student details."
                    actionLabel="Manage Classes"
                    actionHref="/school/classes"
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--shell-line)] text-[11px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
                        <th className="px-4 py-2.5">Grade</th>
                        <th className="px-4 py-2.5">Sections</th>
                        <th className="px-4 py-2.5">Collection Stage</th>
                        <th className="px-4 py-2.5">Students</th>
                        <th className="px-4 py-2.5">Status</th>
                        <th className="px-4 py-2.5 w-10" aria-label="Open" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--shell-line)] text-xs">
                      {filteredClasses.map((cls) => {
                        const readyLike = /approved|ready|print/i.test(
                          cls.idCardStatus || ""
                        );
                        const matchedFormProg = (
                          gformStats.perClassProgress || []
                        ).find(
                          (p) =>
                            p.classGrade?.toLowerCase() ===
                              cls.grade?.toLowerCase() || p.classId === cls.id
                        );
                        const stageText = matchedFormProg
                          ? `Forms: ${matchedFormProg.received} received · ${
                              matchedFormProg.verified + matchedFormProg.imported
                            } verified`
                          : cls.idCardStatus || "Collecting Data";

                        return (
                          <tr
                            key={cls.id}
                            className="hover:bg-[var(--shell-tint)] transition-colors"
                          >
                            <td className="px-4 py-3">
                              <div className="font-medium text-[var(--foreground)]">
                                {cls.grade}
                              </div>
                              <div className="text-[11px] text-[var(--muted-foreground)] mt-0.5">
                                {cls.classTeacher || "Unassigned"}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-[var(--foreground)]">
                              {(cls.sections || []).join(", ") || "All"}
                            </td>
                            <td className="px-4 py-3 text-[var(--muted-foreground)]">
                              {stageText}
                            </td>
                            <td className="px-4 py-3 font-medium text-[var(--foreground)] tabular-nums">
                              {(cls.totalStudents || 0) +
                                (matchedFormProg?.imported || 0)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1.5 font-medium ${
                                  readyLike
                                    ? "text-[var(--success)]"
                                    : "text-[var(--brand-text)]"
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    readyLike
                                      ? "bg-[var(--success)]"
                                      : "bg-[var(--warning)]"
                                  }`}
                                />
                                <span>{readyLike ? "Ready" : "Active"}</span>
                              </span>
                            </td>
                            <td className="px-3 py-3 text-right">
                              <Link
                                href="/school/classes"
                                title={`Open ${cls.grade}`}
                                aria-label={`Open ${cls.grade}`}
                                className="inline-flex items-center justify-center w-7 h-7 rounded-full text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--shell-tint)] transition-colors"
                              >
                                <ChevronRight className="w-4 h-4" />
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )
            ) : activeOrders.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  title="No active manufacturing orders"
                  description="Freeze an approved proof or launch a new batch order."
                  actionLabel="Create Order"
                  actionHref="/school/orders/new"
                />
              </div>
            ) : (
              <div className="divide-y divide-[var(--shell-line)]">
                {activeOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="px-4 py-3 flex items-center justify-between gap-4 text-xs hover:bg-[var(--shell-tint)] transition-colors"
                  >
                    <div>
                      <div className="font-medium text-[var(--foreground)]">
                        {ord.id} · {ord.batchName || "ID Card Order"}
                      </div>
                      <div className="text-[11px] text-[var(--muted-foreground)] mt-0.5">
                        {ord.cardCount || ord.totalQuantity || 0} cards ·{" "}
                        {ord.statusLabel || ord.stage}
                      </div>
                    </div>
                    <Link
                      href="/school/orders"
                      className="text-xs font-medium text-[var(--foreground)] hover:underline shrink-0"
                    >
                      Inspect →
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Alerts + Pending Tasks */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <AlertsNotificationsPanel
              title="Campus Alerts & Approvals"
              items={schoolAlerts}
              viewAllHref="/school/approvals"
              viewAllLabel="Approvals"
            />
            <PendingTasksPanel
              title="Pending Actions"
              tasks={schoolTasks}
            />
          </div>

          {/* Chronological Campus Activity */}
          <ActivityFeedPanel
            title="Recent Campus Activity"
            events={effectiveLogs.slice(0, 5)}
            viewAllHref="/school/activity"
            viewAllLabel="Full audit log"
          />
        </div>
      </PageContainer>
    </AppShell>
  );
}

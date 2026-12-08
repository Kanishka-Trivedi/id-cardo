"use client";

import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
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
} from "@/components/ui/icons";

export default function SchoolOverviewPage() {
  const { workflowState, getNextAction } = useWorkflow();
  const [profile, setProfile] = useState(null);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [activeTab, setActiveTab] = useState("classes");
  const [searchTerm, setSearchTerm] = useState("");
  const [gformStats, setGformStats] = useState({
    totalReceived: 0,
    verifiedCount: 0,
    incompleteResponses: 0,
    perClassProgress: [],
  });

  useEffect(() => {
    schoolService.getProfile().then((data) => setProfile(data));
    schoolService.getClasses().then((data) => setClasses(data));
    schoolService.getStudents().then((data) => setStudents(data));
    schoolService.getAuditLogs().then((data) => setAuditLogs(data));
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

  if (!effectiveProfile) {
    return (
      <AppShell initialRole="school">
        <PageContainer title="School Operations">
          <div className="py-10 text-center text-xs text-[var(--text-muted)]">
            Loading campus workspace...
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
  const consentPercentage =
    effectiveStudents.length > 0
      ? Math.round((verifiedConsentCount / effectiveStudents.length) * 100)
      : isCustomNewSchool
      ? 0
      : 94;
  const approvedPhotosCount = effectiveStudents.filter(
    (s) => s.photoStatus === "approved"
  ).length;
  const photoPercentage =
    effectiveStudents.length > 0
      ? Math.round((approvedPhotosCount / effectiveStudents.length) * 100)
      : isCustomNewSchool
      ? 0
      : 85;
  const activeOrders = workflowState?.orders || [];
  const effectiveLogs = isCustomNewSchool
    ? (workflowState?.auditTrail || []).map((a) => ({
        actor: a.actor,
        details: a.action,
        time: a.timestamp,
      }))
    : auditLogs;

  return (
    <AppShell initialRole="school">
      <PageContainer
        title={isCustomNewSchool ? effectiveProfile.name : "School Operations"}
        actions={
          <div className="flex items-center gap-2">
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
          {/* Compact Contextual Alert */}
          {nextAction && (
            <div className="px-4 py-2.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[var(--text-primary)]">
                {nextAction.status === "ready" ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                )}
                <span>{nextAction.title}</span>
              </div>
              <Link
                href={nextAction.actionRoute}
                className="font-medium text-[var(--text-primary)] hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <span>{nextAction.actionLabel}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {/* Compact Campus Readiness Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3.5 px-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Students Enrolled</div>
              <div className="text-lg font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                {totalStudentsCount}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">DPDP Consent</div>
              <div className="text-lg font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                {consentPercentage}%
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">300 DPI Photos</div>
              <div className="text-lg font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                {photoPercentage}%
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">
                {gformStats.totalReceived > 0 ? "Form Responses" : "Active Orders"}
              </div>
              <div className="text-lg font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                {gformStats.totalReceived > 0
                  ? gformStats.totalReceived
                  : activeOrders.length}
              </div>
            </div>
          </div>

          {/* Primary Content Tabs: Class Readiness vs Orders & Proofs */}
          <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-4 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setActiveTab("classes")}
                  className={`pb-0.5 border-b-2 transition-colors cursor-pointer ${
                    activeTab === "classes"
                      ? "border-[#18181B] dark:border-[#F4F4F5] text-[var(--text-primary)] font-semibold"
                      : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  Class Readiness ({effectiveClasses.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("orders")}
                  className={`pb-0.5 border-b-2 transition-colors cursor-pointer ${
                    activeTab === "orders"
                      ? "border-[#18181B] dark:border-[#F4F4F5] text-[var(--text-primary)] font-semibold"
                      : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  Orders & Delivery ({activeOrders.length})
                </button>
              </div>

              {activeTab === "classes" && (
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Filter grade or teacher..."
                    className="w-full sm:w-52 pl-8 pr-3 py-1.5 text-xs bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#9CA3AF]"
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
                      <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                        <th className="px-4 py-2.5">Grade</th>
                        <th className="px-4 py-2.5">Sections</th>
                        <th className="px-4 py-2.5">Collection Stage</th>
                        <th className="px-4 py-2.5">Students</th>
                        <th className="px-4 py-2.5">Status</th>
                        <th className="px-4 py-2.5 w-10" aria-label="Open" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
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
                              matchedFormProg.verified +
                              matchedFormProg.imported
                            } verified`
                          : cls.idCardStatus || "Collecting Data";

                        return (
                          <tr
                            key={cls.id}
                            className="hover:bg-[var(--bg-hover)] transition-colors"
                          >
                            <td className="px-4 py-3">
                              <div className="font-medium text-[var(--text-primary)]">
                                {cls.grade}
                              </div>
                              <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                                {cls.classTeacher || "Unassigned"}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-[var(--text-primary)]">
                              {(cls.sections || []).join(", ") || "All"}
                            </td>
                            <td className="px-4 py-3 text-[var(--text-muted)]">
                              {stageText}
                            </td>
                            <td className="px-4 py-3 font-medium text-[var(--text-primary)] tabular-nums">
                              {(cls.totalStudents || 0) +
                                (matchedFormProg?.imported || 0)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1.5 font-medium ${
                                  readyLike
                                    ? "text-emerald-700 dark:text-emerald-400"
                                    : "text-amber-700 dark:text-amber-400"
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    readyLike ? "bg-emerald-600" : "bg-amber-500"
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
                                className="inline-flex items-center justify-center w-7 h-7 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors"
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
              <div className="divide-y divide-[var(--border-subtle)]">
                {activeOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="px-4 py-3 flex items-center justify-between gap-4 text-xs hover:bg-[var(--bg-hover)] transition-colors"
                  >
                    <div>
                      <div className="font-medium text-[var(--text-primary)]">
                        {ord.id} · {ord.batchName || "ID Card Order"}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                        {ord.cardCount || ord.totalQuantity || 0} cards ·{" "}
                        {ord.statusLabel || ord.stage}
                      </div>
                    </div>
                    <Link
                      href="/school/orders"
                      className="text-xs font-medium text-[var(--text-primary)] hover:underline shrink-0"
                    >
                      Inspect →
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Compact Recent Campus Log */}
          {effectiveLogs.length > 0 && (
            <section className="pt-1 space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  Recent Activity
                </h2>
                <Link
                  href="/school/activity"
                  className="text-xs font-medium text-[var(--text-primary)] hover:underline"
                >
                  View all →
                </Link>
              </div>
              <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
                {effectiveLogs.slice(0, 3).map((l, idx) => (
                  <div
                    key={idx}
                    className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                  >
                    <span className="text-[var(--text-primary)]">
                      {l.actor}: {l.details}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] shrink-0">
                      {l.time}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </PageContainer>
    </AppShell>
  );
}

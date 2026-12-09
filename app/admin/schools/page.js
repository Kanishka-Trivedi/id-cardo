"use client";

import React, { useState, useEffect, useMemo } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { platformService } from "@/services/platformService";
import { MOCK_RESELLERS } from "@/data/mockResellersData";
import { useWorkflow } from "@/context/WorkflowContext";
import {
  Building2,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  MapPin,
  RefreshCw,
  X,
  ChevronRight,
} from "@/components/ui/icons";

export default function AdminSchoolsPage() {
  const { workflowState, adminApproveVerification } = useWorkflow();
  const [activeTab, setActiveTab] = useState("all");
  const [schools, setSchools] = useState([]);
  const [search, setSearch] = useState("");
  const [zoneFilter, setZoneFilter] = useState("all");
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [reassignModalTarget, setReassignModalTarget] = useState(null);
  const [reassignResellerId, setReassignResellerId] = useState("");
  const [reassignReason, setReassignReason] = useState("");
  const [toast, setToast] = useState(null);

  const fetchSchools = () => {
    platformService.getSchools().then((data) => {
      const regList =
        workflowState?.registeredSchools?.length > 0
          ? workflowState.registeredSchools
          : workflowState?.registeredSchoolRecord
          ? [workflowState.registeredSchoolRecord]
          : [];
      const uniqueReg = regList.filter(
        (reg) => reg && !data.some((s) => s.id === reg.id)
      );
      setSchools([...uniqueReg, ...data]);
    });
  };

  useEffect(() => {
    fetchSchools();
  }, [workflowState?.registeredSchools, workflowState?.registeredSchoolRecord]);

  const filteredSchools = useMemo(() => {
    return schools.filter((s) => {
      if (activeTab === "verification" && s.verificationStatus !== "pending_verification") return false;
      if (activeTab === "unassigned" && s.verificationStatus !== "unassigned") return false;
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        const matchName = s.name.toLowerCase().includes(q);
        const matchUdise = s.udise.includes(q);
        const matchCity = s.city.toLowerCase().includes(q);
        const matchPin = s.pincode.includes(q);
        if (!matchName && !matchUdise && !matchCity && !matchPin) return false;
      }
      if (zoneFilter !== "all" && s.zone !== zoneFilter) return false;
      return true;
    });
  }, [schools, activeTab, search, zoneFilter]);

  const stats = useMemo(() => {
    const total = schools.length;
    const verified = schools.filter((s) => s.verificationStatus === "verified").length;
    const pending = schools.filter((s) => s.verificationStatus === "pending_verification").length;
    const unassigned = schools.filter((s) => s.verificationStatus === "unassigned").length;
    return { total, verified, pending, unassigned };
  }, [schools]);

  const handleVerify = async (schoolId, approved) => {
    const regList =
      workflowState?.registeredSchools?.length > 0
        ? workflowState.registeredSchools
        : workflowState?.registeredSchoolRecord
        ? [workflowState.registeredSchoolRecord]
        : [];
    if (regList.some((s) => s.id === schoolId)) {
      await adminApproveVerification(
        approved,
        approved ? "" : "Returned from Platform Admin verification queue",
        null,
        schoolId
      );
      setIsDossierOpen(false);
      setToast({
        type: "success",
        text: approved
          ? "Newly registered school verified and territory allocation confirmed."
          : "Institution verification rejected.",
      });
      setTimeout(() => setToast(null), 4000);
      return;
    }

    platformService.verifySchool(schoolId, approved).then(() => {
      adminApproveVerification(approved, approved ? "" : "Returned from Platform Admin verification queue");
      fetchSchools();
      setIsDossierOpen(false);
      setToast({
        type: "success",
        text: approved
          ? "Institution verified and territory auto-allocation confirmed."
          : "Institution verification rejected.",
      });
      setTimeout(() => setToast(null), 4000);
    });
  };

  const handleReassignSubmit = async (e) => {
    e.preventDefault();
    if (!reassignResellerId || !reassignReason.trim()) return;

    const regList =
      workflowState?.registeredSchools?.length > 0
        ? workflowState.registeredSchools
        : workflowState?.registeredSchoolRecord
        ? [workflowState.registeredSchoolRecord]
        : [];
    if (regList.some((s) => s.id === reassignModalTarget?.id)) {
      const selectedReseller = MOCK_RESELLERS.find((r) => r.id === reassignResellerId);
      await adminApproveVerification(
        true,
        "",
        selectedReseller
          ? {
              matched: true,
              resellerId: selectedReseller.id,
              resellerName: selectedReseller.name,
              zone: selectedReseller.primaryZone || "Regional Territory",
              level: `Manual Administrative Allocation (${reassignReason.trim()})`,
            }
          : null,
        reassignModalTarget.id
      );
      setReassignModalTarget(null);
      setReassignResellerId("");
      setReassignReason("");
      setToast({
        type: "success",
        text: `School verified & allocated to ${selectedReseller?.name || reassignResellerId}.`,
      });
      setTimeout(() => setToast(null), 5000);
      return;
    }

    platformService
      .reassignSchool(reassignModalTarget.id, reassignResellerId, reassignReason.trim())
      .then(() => {
        fetchSchools();
        setReassignModalTarget(null);
        setReassignResellerId("");
        setReassignReason("");
        setToast({
          type: "success",
          text: "School reassigned and logged in immutable audit trail.",
        });
        setTimeout(() => setToast(null), 5000);
      });
  };

  return (
    <AppShell initialRole="admin">
      <PageContainer
        title="Schools & Verification"
        actions={
          <button
            type="button"
            onClick={fetchSchools}
            title="Refresh schools list"
            aria-label="Refresh schools list"
            className="w-8 h-8 inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        }
      >
        <div className="space-y-5">
          {toast && (
            <div className="px-3.5 py-2 rounded-lg text-xs bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>{toast.text}</span>
              </div>
              <button type="button" onClick={() => setToast(null)} className="text-xs font-medium hover:underline cursor-pointer">
                Dismiss
              </button>
            </div>
          )}

          {/* Separated 4 Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`text-left bg-[var(--bg-card)] border rounded-xl px-4 py-3.5 transition-colors cursor-pointer ${
                activeTab === "all" ? "border-[#18181B] dark:border-[#F4F4F5]" : "border-[var(--border-subtle)] hover:border-[var(--text-muted)]"
              }`}
            >
              <div className="text-[11px] font-medium text-[var(--text-muted)]">Total Institutions</div>
              <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">{stats.total}</div>
              <div className="text-[11px] text-[var(--text-muted)] mt-1">Across 28 states & UTs</div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("verification")}
              className={`text-left bg-[var(--bg-card)] border rounded-xl px-4 py-3.5 transition-colors cursor-pointer ${
                activeTab === "verification" ? "border-[#18181B] dark:border-[#F4F4F5]" : "border-[var(--border-subtle)] hover:border-[var(--text-muted)]"
              }`}
            >
              <div className="text-[11px] font-medium text-[var(--text-muted)]">Pending Verification</div>
              <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">{stats.pending}</div>
              <div className="text-[11px] text-amber-700 dark:text-amber-400 mt-1">Awaiting credential review</div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("unassigned")}
              className={`text-left bg-[var(--bg-card)] border rounded-xl px-4 py-3.5 transition-colors cursor-pointer ${
                activeTab === "unassigned" ? "border-[#18181B] dark:border-[#F4F4F5]" : "border-[var(--border-subtle)] hover:border-[var(--text-muted)]"
              }`}
            >
              <div className="text-[11px] font-medium text-[var(--text-muted)]">Unassigned Queue</div>
              <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">{stats.unassigned}</div>
              <div className="text-[11px] text-red-700 dark:text-red-400 mt-1">Manual allocation required</div>
            </button>

            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl px-4 py-3.5">
              <div className="text-[11px] font-medium text-[var(--text-muted)]">Verified Active</div>
              <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">{stats.verified}</div>
              <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1">Operational schools</div>
            </div>
          </div>

          {/* Schools Directory Table */}
          <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
              <div
                role="tablist"
                aria-label="Filter schools by queue"
                className="inline-flex items-center bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-lg p-1 gap-0.5 overflow-x-auto max-w-full text-xs"
              >
                {[
                  { key: "all", label: "All Institutions", count: stats.total },
                  { key: "verification", label: "Verification Queue", count: stats.pending },
                  { key: "unassigned", label: "Unassigned Queue", count: stats.unassigned },
                ].map((t) => {
                  const isActive = activeTab === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(t.key)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md whitespace-nowrap font-medium transition-colors cursor-pointer border ${
                        isActive
                          ? "bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-subtle)] shadow-2xs"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)] border-transparent"
                      }`}
                    >
                      <span>{t.label}</span>
                      <span
                        className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-md text-[11px] tabular-nums border ${
                          isActive
                            ? "bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-primary)]"
                            : "bg-transparent border-[var(--border-subtle)] text-[var(--text-muted)]"
                        }`}
                      >
                        {t.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    placeholder="Search name, UDISE, city..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full sm:w-56 pl-8 pr-3 py-1.5 text-xs bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#9CA3AF]"
                  />
                </div>

                <select
                  value={zoneFilter}
                  onChange={(e) => setZoneFilter(e.target.value)}
                  className="py-1.5 px-2.5 text-xs bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] focus:outline-none focus:border-[#9CA3AF] cursor-pointer"
                >
                  <option value="all">All Zones</option>
                  <option value="North Zone">North Zone</option>
                  <option value="West Zone">West Zone</option>
                  <option value="South Zone">South Zone</option>
                  <option value="East Zone">East Zone</option>
                </select>
              </div>
            </div>

            {filteredSchools.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={Building2}
                  title="No Institutions Found"
                  description="No schools match the selected filters."
                  primaryAction={{
                    label: "Reset Filters",
                    onClick: () => {
                      setSearch("");
                      setZoneFilter("all");
                      setActiveTab("all");
                    },
                  }}
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-muted)] uppercase tracking-wider">
                      <th className="py-2.5 px-4">Institution</th>
                      <th className="py-2.5 px-4">Location & PIN</th>
                      <th className="py-2.5 px-4">Assigned Partner</th>
                      <th className="py-2.5 px-4">Students</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {filteredSchools.map((school) => {
                      const isVerified = school.verificationStatus === "verified";
                      const isPending = school.verificationStatus === "pending_verification";
                      const dotClass = isVerified ? "bg-emerald-600" : isPending ? "bg-amber-500" : "bg-red-600";
                      const textClass = isVerified ? "text-emerald-700 dark:text-emerald-400" : isPending ? "text-amber-700 dark:text-amber-400" : "text-red-700 dark:text-red-400";

                      return (
                        <tr
                          key={school.id}
                          className="hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                          onClick={() => {
                            setSelectedSchool(school);
                            setIsDossierOpen(true);
                          }}
                        >
                          <td className="py-3 px-4">
                            <div className="font-medium text-[var(--text-primary)]">{school.name}</div>
                            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                              UDISE {school.udise} · {school.board}
                            </div>
                          </td>

                          <td className="py-3 px-4">
                            <div className="text-[var(--text-primary)]">{school.city}, {school.state}</div>
                            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                              PIN {school.pincode} · {school.zone}
                            </div>
                          </td>

                          <td className="py-3 px-4">
                            {school.assignedResellerId ? (
                              <div>
                                <div className="font-medium text-[var(--text-primary)]">{school.assignedResellerName}</div>
                                <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{school.assignedResellerId}</div>
                              </div>
                            ) : (
                              <span className="text-red-700 dark:text-red-400 font-medium">Unassigned Hold</span>
                            )}
                          </td>

                          <td className="py-3 px-4 font-medium text-[var(--text-primary)] tabular-nums">
                            {school.studentCount.toLocaleString()}
                          </td>

                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1.5 font-medium ${textClass}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
                              <span>{isVerified ? "Verified" : isPending ? "Pending Review" : "Unassigned Hold"}</span>
                            </span>
                          </td>

                          <td className="py-3 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <div className="inline-flex items-center gap-2">
                              {school.verificationStatus === "unassigned" && (
                                <button
                                  type="button"
                                  onClick={() => setReassignModalTarget(school)}
                                  className="text-xs font-medium text-[var(--text-primary)] hover:underline cursor-pointer"
                                >
                                  Allocate
                                </button>
                              )}
                              {school.verificationStatus === "verified" && (
                                <button
                                  type="button"
                                  onClick={() => setReassignModalTarget(school)}
                                  className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                                >
                                  Reassign
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedSchool(school);
                                  setIsDossierOpen(true);
                                }}
                                title={`Inspect ${school.name}`}
                                aria-label={`Inspect ${school.name}`}
                                className="inline-flex items-center justify-center w-7 h-7 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                              >
                                <ChevronRight className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </PageContainer>

      {/* School Detail Dossier Drawer */}
      {isDossierOpen && selectedSchool && (
        <div
          className="fixed inset-0 z-50 overflow-hidden bg-black/45 animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-4 sm:pl-10">
            <div className="w-screen max-w-xl bg-[var(--bg-card)] shadow-2xl border-l border-[var(--border-subtle)] sm:rounded-l-2xl overflow-hidden flex flex-col animate-in slide-in-from-right duration-200">
              <div className="px-6 pt-5 pb-4 border-b border-[var(--border-subtle)] flex items-start justify-between gap-4 shrink-0">
                <div className="space-y-1.5 min-w-0">
                  <h2 className="text-lg font-semibold text-[var(--text-primary)] tracking-tight leading-snug truncate">
                    {selectedSchool.name}
                  </h2>
                  <div className="flex items-center gap-x-3 gap-y-1 flex-wrap text-xs text-[var(--text-muted)]">
                    <span className="tabular-nums">UDISE {selectedSchool.udise}</span>
                    <span className="text-[var(--text-muted)]">·</span>
                    <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)]">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          selectedSchool.verificationStatus === "verified"
                            ? "bg-emerald-600"
                            : selectedSchool.verificationStatus === "pending_verification"
                            ? "bg-amber-500"
                            : "bg-red-600"
                        }`}
                      />
                      {selectedSchool.verificationStatus === "verified"
                        ? "Verified"
                        : selectedSchool.verificationStatus === "pending_verification"
                        ? "Pending Review"
                        : selectedSchool.verificationStatus === "unassigned"
                        ? "Unassigned Hold"
                        : selectedSchool.verificationStatus}
                    </span>
                    {selectedSchool.zone && (
                      <>
                        <span className="text-[var(--text-muted)]">·</span>
                        <span>{selectedSchool.zone}</span>
                      </>
                    )}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {selectedSchool.city}, {selectedSchool.state} · PIN {selectedSchool.pincode}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsDossierOpen(false)}
                  className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer shrink-0"
                  aria-label="Close dossier"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
                <div className="rounded-2xl bg-[var(--bg-workspace)] border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                  <div className="px-4 py-3 flex items-center justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Board Affiliation</span>
                    <span className="font-medium text-[var(--text-primary)] text-right">
                      {selectedSchool.board} ({selectedSchool.affiliationNo})
                    </span>
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Principal / Head</span>
                    <span className="font-medium text-[var(--text-primary)] text-right">
                      {selectedSchool.principalName}
                    </span>
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Contact Email</span>
                    <span className="font-medium text-[var(--text-primary)] text-right">
                      {selectedSchool.email}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-[var(--bg-workspace)] border border-[var(--border-subtle)] p-4 space-y-2">
                  <div className="font-semibold text-[var(--text-primary)]">Territory Allocation</div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Assigned Partner</span>
                    <span className="font-medium text-[var(--text-primary)] text-right">
                      {selectedSchool.assignedResellerName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Allocation Rule</span>
                    <span className="font-medium text-[var(--text-primary)] text-right">
                      {selectedSchool.allocationType}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-[var(--bg-workspace)] border border-[var(--border-subtle)] p-4 space-y-2">
                  <div className="font-semibold text-[var(--text-primary)]">
                    Government Recognition Document
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[var(--text-primary)] font-medium truncate">
                      {selectedSchool.certificateDoc}
                    </span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-medium shrink-0">
                      Verified Attachment
                    </span>
                  </div>
                </div>

                {selectedSchool.verificationStatus === "pending_verification" && (
                  <div className="p-4 bg-[var(--bg-workspace)] rounded-2xl border border-[var(--border-subtle)] space-y-3">
                    <div className="font-semibold text-[var(--text-primary)]">
                      Pending Administrative Sign-Off
                    </div>
                    <p className="text-[var(--text-muted)] leading-relaxed">
                      Confirming verification activates the school account and authorizes deterministic territory allocation.
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <Button
                        variant="primary"
                        size="sm"
                        className="flex-1 text-xs rounded-lg"
                        onClick={() => handleVerify(selectedSchool.id, true)}
                      >
                        Approve & Allocate Reseller
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="text-xs text-red-700 dark:text-red-400 rounded-lg"
                        onClick={() => handleVerify(selectedSchool.id, false)}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              <div className="px-6 py-3.5 bg-[var(--bg-workspace)] border-t border-[var(--border-subtle)] flex items-center justify-between shrink-0">
                <Button
                  variant="secondary"
                  size="sm"
                  className="rounded-lg"
                  onClick={() => {
                    setIsDossierOpen(false);
                    setReassignModalTarget(selectedSchool);
                  }}
                >
                  Reassign Partner
                </Button>
                <Button variant="ghost" size="sm" className="rounded-lg" onClick={() => setIsDossierOpen(false)}>
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reassign School Modal */}
      {reassignModalTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-[var(--bg-card)] rounded-xl shadow-xl border border-[var(--border-subtle)] overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  {reassignModalTarget.verificationStatus === "unassigned" ? "Allocate Reseller Partner" : "Reassign School Partner"}
                </h3>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                  {reassignModalTarget.name} ({reassignModalTarget.city}, {reassignModalTarget.state})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReassignModalTarget(null)}
                className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleReassignSubmit} className="p-5 space-y-3.5 text-xs">
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Administrative reassignments record previous partner, new partner, and mandatory operational reason in the audit ledger.
              </p>

              <div className="space-y-1">
                <label className="font-medium text-[var(--text-primary)] text-xs">
                  Authorized Reseller Partner <span className="text-red-700 dark:text-red-400">*</span>
                </label>
                <select
                  value={reassignResellerId}
                  onChange={(e) => setReassignResellerId(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-[var(--border-subtle)] text-xs bg-[var(--bg-workspace)] text-[var(--text-primary)] focus:outline-none focus:border-[#9CA3AF]"
                  required
                >
                  <option value="">-- Choose Authorized Reseller --</option>
                  {MOCK_RESELLERS.map((r) => (
                    <option key={r.id} value={r.id} disabled={r.status === "suspended"}>
                      {r.name} ({r.id}) — {r.primaryZone} {r.status === "suspended" ? "(SUSPENDED)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-medium text-[var(--text-primary)] text-xs">
                  Operational Reason <span className="text-red-700 dark:text-red-400">*</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="Enter reason for manual allocation or reassignment..."
                  value={reassignReason}
                  onChange={(e) => setReassignReason(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[var(--text-primary)] text-xs focus:outline-none focus:border-[#9CA3AF]"
                  required
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-[var(--border-subtle)]">
                <Button variant="ghost" size="sm" type="button" onClick={() => setReassignModalTarget(null)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  disabled={!reassignResellerId || !reassignReason.trim()}
                >
                  Confirm Allocation
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}

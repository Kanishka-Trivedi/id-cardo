"use client";

import React, { useState, useEffect, useMemo } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import StatusChip from "@/components/ui/StatusChip";
import EmptyState from "@/components/ui/EmptyState";
import { platformService } from "@/services/platformService";
import { MOCK_RESELLERS } from "@/data/mockResellersData";
import { useWorkflow } from "@/context/WorkflowContext";
import {
  Building2,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  FileText,
  MapPin,
  RefreshCw,
  X,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  UserCheck,
  Download,
  Info,
} from "lucide-react";

export default function AdminSchoolsPage() {
  const { workflowState, adminApproveVerification } = useWorkflow();
  const [activeTab, setActiveTab] = useState("all"); // 'all' | 'verification' | 'unassigned'
  const [schools, setSchools] = useState([]);
  const [search, setSearch] = useState("");
  const [zoneFilter, setZoneFilter] = useState("all");
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [reassignModalTarget, setReassignModalTarget] = useState(null); // school object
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
      const uniqueReg = regList.filter((reg) => reg && !data.some((s) => s.id === reg.id));
      setSchools([...uniqueReg, ...data]);
    });
  };

  useEffect(() => {
    fetchSchools();
  }, [workflowState?.registeredSchools, workflowState?.registeredSchoolRecord]);

  // Filtered lists
  const filteredSchools = useMemo(() => {
    return schools.filter((s) => {
      // Tab filter
      if (activeTab === "verification" && s.verificationStatus !== "pending_verification") return false;
      if (activeTab === "unassigned" && s.verificationStatus !== "unassigned") return false;

      // Search
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        const matchName = s.name.toLowerCase().includes(q);
        const matchUdise = s.udise.includes(q);
        const matchCity = s.city.toLowerCase().includes(q);
        const matchPin = s.pincode.includes(q);
        if (!matchName && !matchUdise && !matchCity && !matchPin) return false;
      }

      // Zone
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
          ? "Newly registered school verified! Territory auto-allocation confirmed and School Admin unlocked."
          : "Institution verification rejected. Notification sent to institution principal.",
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
          ? "Institution verified successfully. Territory auto-allocation confirmed."
          : "Institution verification rejected. Notification sent to institution principal.",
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
          text: `School reassigned successfully. Assignment history logged in immutable audit trail.`,
        });
        setTimeout(() => setToast(null), 5000);
      });
  };

  return (
    <AppShell initialRole="admin">
      <PageContainer
        title="Institution Directory & Verification Governance"
        subtitle="Oversight of nationwide schools, credential verification dossiers, UDISE validation, and deterministic reseller territory allocations."
        badge={
          <div className="flex items-center gap-2">
            <RoleBadge role="admin" />
          </div>
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              onClick={fetchSchools}
            >
              Refresh
            </Button>
          </div>
        }
      >
        {/* Synthetic Demonstration Notice */}
        <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-amber-950">
          <div className="flex items-center gap-2 font-medium">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Fictional Enterprise Demonstration Dataset:</strong> Indian schools, UDISE numbers, and affiliation documents are synthetic mocks for platform UI/UX verification.
            </span>
          </div>
          <span className="font-mono text-[10px] bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded font-bold uppercase shrink-0">
            Mock Data
          </span>
        </div>

        {/* Global Toast */}
        {toast && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{toast.text}</span>
            </div>
            <button type="button" onClick={() => setToast(null)} className="text-xs font-bold text-emerald-700 hover:underline">
              Dismiss
            </button>
          </div>
        )}

        {/* KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <Card
            className={`p-4 cursor-pointer hover:shadow-xs transition-all ${
              activeTab === "all" ? "ring-2 ring-violet-500 bg-violet-50/10" : ""
            }`}
            onClick={() => setActiveTab("all")}
          >
            <div className="text-xs font-semibold text-slate-500 uppercase">Total Institutions</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Across 28 states & UTs</div>
          </Card>

          <Card
            className={`p-4 cursor-pointer hover:shadow-xs transition-all ${
              activeTab === "verification" ? "ring-2 ring-violet-500 bg-violet-50/10" : ""
            }`}
            onClick={() => setActiveTab("verification")}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Pending Verification</span>
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{stats.pending}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Awaiting credential review</div>
          </Card>

          <Card
            className={`p-4 cursor-pointer hover:shadow-xs transition-all ${
              activeTab === "unassigned" ? "ring-2 ring-violet-500 bg-violet-50/10" : ""
            }`}
            onClick={() => setActiveTab("unassigned")}
          >
            <div className="text-xs font-semibold text-slate-500 uppercase">Unassigned Queue</div>
            <div className="text-2xl font-bold text-rose-600 mt-1">{stats.unassigned}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Manual allocation required</div>
          </Card>

          <Card className="p-4">
            <div className="text-xs font-semibold text-slate-500 uppercase">Verified Active</div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{stats.verified}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Operational schools</div>
          </Card>
        </div>

        {/* View Tabs & Filter Bar */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* View Tabs */}
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab("all")}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                  activeTab === "all" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                All Institutions ({stats.total})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("verification")}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "verification" ? "bg-white text-amber-700 shadow-xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Verification Queue ({stats.pending})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("unassigned")}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "unassigned" ? "bg-white text-rose-700 shadow-xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Unassigned Queue ({stats.unassigned})
              </button>
            </div>

            {/* Filter controls */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search name, UDISE, city..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="text-xs sm:text-sm pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 w-48 sm:w-64"
                />
              </div>

              <select
                value={zoneFilter}
                onChange={(e) => setZoneFilter(e.target.value)}
                className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="all">All Zones</option>
                <option value="North Zone">North Zone</option>
                <option value="West Zone">West Zone</option>
                <option value="South Zone">South Zone</option>
                <option value="East Zone">East Zone</option>
              </select>
            </div>
          </div>
        </div>

        {/* Schools Table */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
          {filteredSchools.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No Institutions Found"
              description="No schools match the selected filters or verification queue state."
              primaryAction={{
                label: "Reset Filters",
                onClick: () => {
                  setSearch("");
                  setZoneFilter("all");
                  setActiveTab("all");
                },
              }}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    <th className="py-3 px-4">Institution Name & UDISE</th>
                    <th className="py-3 px-4">Location & PIN</th>
                    <th className="py-3 px-4">Assigned Reseller Partner</th>
                    <th className="py-3 px-4 text-center">Students</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredSchools.map((school) => (
                    <tr
                      key={school.id}
                      className="hover:bg-slate-50/70 transition-colors group cursor-pointer"
                      onClick={() => {
                        setSelectedSchool(school);
                        setIsDossierOpen(true);
                      }}
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 group-hover:text-violet-600 transition-colors">
                          {school.name}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 mt-0.5 flex items-center gap-2">
                          <span className="font-semibold text-slate-700">UDISE: {school.udise}</span>
                          <span>· Board: {school.board}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        <div className="flex items-center gap-1 font-medium text-slate-800">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{school.city}, {school.state}</span>
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                          PIN: {school.pincode} ({school.zone})
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-xs">
                        {school.assignedResellerId ? (
                          <div>
                            <div className="font-semibold text-slate-800">{school.assignedResellerName}</div>
                            <div className="font-mono text-[10px] text-violet-700 bg-violet-50 px-1 py-0.2 rounded w-fit mt-0.5">
                              {school.assignedResellerId}
                            </div>
                          </div>
                        ) : (
                          <div className="text-rose-600 font-semibold flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Unassigned Fallback Queue</span>
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span className="font-bold text-slate-800 text-xs sm:text-sm">
                          {school.studentCount.toLocaleString()}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                            school.verificationStatus === "verified"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : school.verificationStatus === "pending_verification"
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : "bg-rose-50 text-rose-700 border border-rose-200"
                          }`}
                        >
                          {school.verificationStatus === "verified"
                            ? "Verified"
                            : school.verificationStatus === "pending_verification"
                            ? "Pending Review"
                            : "Unassigned Queue"}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedSchool(school);
                              setIsDossierOpen(true);
                            }}
                          >
                            Inspect
                          </Button>

                          {school.verificationStatus === "unassigned" && (
                            <Button
                              variant="primary"
                              size="sm"
                              className="bg-violet-600 hover:bg-violet-700 text-xs"
                              onClick={() => setReassignModalTarget(school)}
                            >
                              Allocate Reseller
                            </Button>
                          )}

                          {school.verificationStatus === "verified" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-xs text-slate-500 hover:text-violet-600"
                              onClick={() => setReassignModalTarget(school)}
                            >
                              Reassign
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </PageContainer>

      {/* School Detail Dossier Drawer */}
      {isDossierOpen && selectedSchool && (
        <div
          className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
        >
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-xl bg-white shadow-2xl border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-200">
              {/* Header */}
              <div className="px-6 py-5 bg-slate-900 text-white shrink-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <span className="font-mono text-xs font-bold text-violet-300 bg-violet-950/80 px-2 py-0.5 rounded border border-violet-700/80">
                      UDISE: {selectedSchool.udise}
                    </span>
                    <h2 className="text-lg font-bold text-white tracking-tight">{selectedSchool.name}</h2>
                    <div className="text-xs text-slate-400">
                      {selectedSchool.city}, {selectedSchool.state} · PIN {selectedSchool.pincode}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsDossierOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs sm:text-sm">
                {/* Status card */}
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Verification Status:</span>
                    <span className="font-bold text-slate-900 uppercase">{selectedSchool.verificationStatus}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Board Affiliation:</span>
                    <span className="font-semibold text-slate-800">{selectedSchool.board} ({selectedSchool.affiliationNo})</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Principal / Head:</span>
                    <span className="font-semibold text-slate-800">{selectedSchool.principalName}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Contact Email:</span>
                    <span className="font-mono text-slate-700">{selectedSchool.email}</span>
                  </div>
                </div>

                {/* Reseller Territory Mapping */}
                <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-violet-600" />
                    Territory Allocation
                  </div>
                  <div className="text-xs text-slate-600">
                    Assigned Partner: <strong className="text-slate-900">{selectedSchool.assignedResellerName}</strong>
                  </div>
                  <div className="text-xs text-slate-600">
                    Allocation Rule: <span className="font-mono text-slate-700">{selectedSchool.allocationType}</span>
                  </div>
                </div>

                {/* Uploaded Affiliation Document */}
                <div className="p-3.5 bg-violet-50/60 rounded-xl border border-violet-200 space-y-2">
                  <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-violet-700" />
                    Uploaded Government Recognition Document
                  </div>
                  <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-slate-200 text-xs">
                    <span className="font-mono text-slate-700 truncate">{selectedSchool.certificateDoc}</span>
                    <Button variant="ghost" size="sm" className="text-violet-600 hover:text-violet-700">
                      View Document
                    </Button>
                  </div>
                </div>

                {/* Pending Verification Actions */}
                {selectedSchool.verificationStatus === "pending_verification" && (
                  <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 space-y-3">
                    <div className="font-bold text-amber-900 text-xs flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-amber-700" />
                      Pending Administrative Sign-Off
                    </div>
                    <p className="text-xs text-amber-800 leading-relaxed">
                      Confirming verification activates the school account and authorizes deterministic territory allocation.
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <Button
                        variant="primary"
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700 text-xs flex-1"
                        onClick={() => handleVerify(selectedSchool.id, true)}
                      >
                        Approve & Allocate Reseller
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="text-xs text-rose-600 hover:bg-rose-50"
                        onClick={() => handleVerify(selectedSchool.id, false)}
                      >
                        Reject Submission
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setIsDossierOpen(false);
                    setReassignModalTarget(selectedSchool);
                  }}
                >
                  Reassign Reseller Partner
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setIsDossierOpen(false)}>
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reassign School Modal (A-11 / Flow 14) */}
      {reassignModalTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {reassignModalTarget.verificationStatus === "unassigned" ? "Allocate Reseller Partner" : "Reassign School Partner"}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Institution: <strong>{reassignModalTarget.name}</strong> ({reassignModalTarget.city}, {reassignModalTarget.state})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReassignModalTarget(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleReassignSubmit} className="space-y-3.5 text-xs sm:text-sm">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 leading-relaxed">
                Administrative reassignments record previous reseller, new reseller, timestamp, and mandatory operational justification in the immutable assignment audit ledger.
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 text-xs">
                  Select New Authorized Reseller Partner <span className="text-rose-500">*</span>
                </label>
                <select
                  value={reassignResellerId}
                  onChange={(e) => setReassignResellerId(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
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
                <label className="font-semibold text-slate-700 text-xs">
                  Operational Reason for Reassignment <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Territory boundary realignment requested by school principal; or resolving unassigned fallback queue."
                  value={reassignReason}
                  onChange={(e) => setReassignReason(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-violet-500"
                  required
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <Button variant="ghost" size="sm" type="button" onClick={() => setReassignModalTarget(null)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  className="bg-violet-600 hover:bg-violet-700"
                  disabled={!reassignResellerId || !reassignReason.trim()}
                >
                  Confirm Reassignment
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}

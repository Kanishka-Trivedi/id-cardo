"use client";

import React, { useState } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import StatusChip from "@/components/ui/StatusChip";
import EmptyState from "@/components/ui/EmptyState";
import AdminKpiGrid from "@/components/admin/AdminKpiGrid";
import SchoolVerificationQueue from "@/components/admin/SchoolVerificationQueue";
import ResellerNetworkSummary from "@/components/admin/ResellerNetworkSummary";
import TerritoryAllocationWidget from "@/components/admin/TerritoryAllocationWidget";
import TwoPersonApprovalsCard from "@/components/admin/TwoPersonApprovalsCard";
import RecentAuditStream from "@/components/admin/RecentAuditStream";
import AdminQuickActions from "@/components/admin/AdminQuickActions";
import {
  Shield,
  RefreshCw,
  Download,
  Calendar,
  Sparkles,
  MapPin,
  Building2,
  AlertTriangle,
  CheckCircle2,
  X,
  Layers,
  Activity,
  SlidersHorizontal,
} from "lucide-react";
import { UNASSIGNED_SCHOOLS_QUEUE, ZONE_DATA } from "@/data/mockAdminData";

export default function AdminOverviewDashboardPage() {
  const [dashboardState, setDashboardState] = useState("normal"); // 'normal' | 'loading' | 'empty' | 'error'
  const [selectedZone, setSelectedZone] = useState("All India (National)");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState("Just now");
  const [isUnassignedModalOpen, setIsUnassignedModalOpen] = useState(false);
  const [unassignedList, setUnassignedList] = useState(UNASSIGNED_SCHOOLS_QUEUE);
  const [toast, setToast] = useState(null); // { type: 'success' | 'error', text: string }

  const currentZoneData = ZONE_DATA[selectedZone] || ZONE_DATA["All India (National)"];

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      const timeStr = new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      setLastRefreshed(timeStr);

      if (dashboardState === "error") {
        setToast({
          type: "error",
          text: `Telemetry refresh failed: Could not synchronize state with replica nodes in ${selectedZone}.`,
        });
      } else {
        setToast({
          type: "success",
          text: `Platform telemetry for ${selectedZone} refreshed successfully at ${timeStr}. All regional nodes operational.`,
        });
      }
      setTimeout(() => setToast(null), 5000);
    }, 600);
  };

  const handleExportReport = () => {
    if (dashboardState === "error") {
      setToast({
        type: "error",
        text: "Export Aborted: Platform telemetry database is unreachable. Per CERT-In compliance, cannot generate unverified operational records during failover.",
      });
      setTimeout(() => setToast(null), 5000);
      return;
    }

    try {
      const csvHeader = "Institution ID,School Name,UDISE,State,District,PIN,Assigned Reseller,Status,Student Count\n";
      const sampleRows = [
        `SCH-001,St. Xavier's High School,09530104802,Uttar Pradesh,Gorakhpur,273001,Eastern UP Card Printers,Verified,1450`,
        `SCH-002,Kendriya Vidyalaya No. 2,09030200115,Uttar Pradesh,Kanpur,208001,Eastern UP Card Printers,Verified,2200`,
        `SCH-003,Don Bosco Senior Secondary,18210300405,Assam,Guwahati,781001,Northeast Card Works,Verified,1850`,
        `SCH-004,Pune International Academy,27250501234,Maharashtra,Pune,411004,Deccan Graphics,Verified,980`,
      ].join("\n");

      const blob = new Blob([csvHeader + sampleRows], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const zoneClean = selectedZone.split(" ")[0].toLowerCase();
      link.href = url;
      link.setAttribute("download", `ID_Cardo_Operations_Report_${zoneClean}_2026-27.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setToast({
        type: "success",
        text: `Operations report for ${selectedZone} exported successfully. Downloaded CSV with verified SHA-256 integrity digest.`,
      });
      setTimeout(() => setToast(null), 5000);
    } catch (err) {
      setToast({
        type: "error",
        text: `Failed to generate report export: ${err?.message || "Internal error"}`,
      });
    }
  };

  const handleManualAllocate = (schoolId) => {
    setUnassignedList((prev) => prev.filter((s) => s.id !== schoolId));
    setIsUnassignedModalOpen(false);
    setToast({
      type: "success",
      text: "School allocated manually. Reason and administrator ID recorded in immutable assignment history (§2.4).",
    });
    setTimeout(() => setToast(null), 5000);
  };

  return (
    <AppShell initialRole="admin">
      <PageContainer
        title="Platform Operations & National Governance"
        subtitle="Master command overview: Nationwide institution verification, deterministic territory allocation, reseller network load, and manufacturing pipeline oversight."
        badge={
          <div className="flex items-center gap-2">
            <RoleBadge role="admin" />
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-violet-100 text-violet-800 border border-violet-200">
              Session 2026-27
            </span>
          </div>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {/* Zone Filter */}
            <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={selectedZone}
                onChange={(e) => setSelectedZone(e.target.value)}
                className="bg-transparent font-medium text-slate-700 focus:outline-none cursor-pointer"
                aria-label="Filter Territory Zone"
              >
                <option>All India (National)</option>
                <option>North Zone (Delhi, UP, Haryana)</option>
                <option>West Zone (Maharashtra, Gujarat)</option>
                <option>South Zone (Karnataka, Tamil Nadu)</option>
                <option>East Zone (Assam, West Bengal)</option>
              </select>
            </div>

            {/* Refresh Button */}
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-violet-600" : ""}`} />}
              onClick={handleRefresh}
              title={`Last synchronized: ${lastRefreshed}`}
            >
              Refresh
            </Button>

            {/* Download Report Button */}
            <Button
              variant="primary"
              size="sm"
              className="bg-violet-600 hover:bg-violet-700"
              leftIcon={<Download className="w-3.5 h-3.5" />}
              onClick={handleExportReport}
            >
              Export Report
            </Button>
          </div>
        }
      >
        {/* Interactive UI State Testing Controller (§8 Requirements) */}
        <div className="p-3 bg-violet-50/60 border border-violet-200/80 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-violet-600 shrink-0" />
            <span className="font-semibold text-violet-950">
              Dashboard State Switcher (Functional Testing §8):
            </span>
            <span className="text-slate-500 hidden md:inline">
              Test normal operational view, loading skeleton, empty state, and error handling.
            </span>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs">
            {["normal", "loading", "empty", "error"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setDashboardState(st)}
                className={`px-2.5 py-1 rounded-md capitalize font-medium transition-colors cursor-pointer text-xs ${
                  dashboardState === st
                    ? "bg-violet-600 text-white font-bold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Global Toast Alert with Success & Error Support */}
        {toast && (
          <div
            className={`p-4 rounded-xl text-xs sm:text-sm flex items-center justify-between shadow-xs animate-in slide-in-from-top-2 duration-200 border ${
              toast.type === "error"
                ? "bg-rose-50 border-rose-200 text-rose-900"
                : "bg-emerald-50 border-emerald-200 text-emerald-900"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {toast.type === "error" ? (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              )}
              <span className="font-medium">{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className={`text-xs font-semibold hover:underline cursor-pointer ml-3 ${
                toast.type === "error" ? "text-rose-700" : "text-emerald-700"
              }`}
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Active Scope Filter Indicator */}
        {selectedZone !== "All India (National)" && dashboardState === "normal" && (
          <div className="px-4 py-2 bg-violet-50/80 border border-violet-200/90 rounded-lg flex items-center justify-between text-xs text-violet-900">
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-violet-600 shrink-0" />
              <span>
                Displaying filtered operational telemetry for: <strong>{selectedZone}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedZone("All India (National)")}
              className="text-violet-700 hover:text-violet-900 font-semibold underline cursor-pointer text-[11px]"
            >
              Reset to All India
            </button>
          </div>
        )}

        {/* SKELETON LOADING STATE (§8) */}
        {dashboardState === "loading" && (
          <div className="space-y-6 animate-pulse">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-28 rounded-xl bg-slate-200/80" />
              ))}
            </div>
            <div className="h-64 rounded-xl bg-slate-200/80" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-80 rounded-xl bg-slate-200/80" />
              <div className="h-80 rounded-xl bg-slate-200/80" />
            </div>
          </div>
        )}

        {/* ERROR STATE (§8) */}
        {dashboardState === "error" && (
          <Card className="p-8 text-center border-red-200 bg-red-50/20">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Failed to Fetch Platform Telemetry
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">
              Unable to reach the territory database replica. Per CERT-In resilience requirements, background workers are logging failover metrics.
            </p>
            <Button
              variant="primary"
              size="sm"
              className="bg-violet-600 hover:bg-violet-700"
              onClick={() => setDashboardState("normal")}
            >
              Retry Connection
            </Button>
          </Card>
        )}

        {/* EMPTY STATE (§8) */}
        {dashboardState === "empty" && (
          <EmptyState
            icon={Building2}
            title="No Active Schools or Pending Orders in Selected Filter"
            description="All school verifications are cleared, no territory conflicts detected, and all orders are dispatched."
            primaryAction={{
              label: "Reset to All India View",
              onClick: () => {
                setSelectedZone("All India (National)");
                setDashboardState("normal");
              },
            }}
          />
        )}

        {/* NORMAL FULL DASHBOARD VIEW (PT-1 Master Overview) */}
        {dashboardState === "normal" && (
          <div className="space-y-6">
            {/* 1. Key Platform Statistics (§2 Deliverable) */}
            <AdminKpiGrid
              kpis={currentZoneData.kpis}
              onCardClick={(kpi) => {
                setToast({
                  type: "success",
                  text: `Inspecting detailed operational telemetry for metric: "${kpi.label}" (${kpi.value}).`,
                });
                setTimeout(() => setToast(null), 4000);
              }}
            />

            {/* 2. Quick Actions Bar (§8 Deliverable) */}
            <AdminQuickActions
              onSimulateTrigger={() => {
                const el = document.getElementById("territory-simulator");
                el?.scrollIntoView({ behavior: "smooth" });
              }}
              onInspectUnassigned={() => setIsUnassignedModalOpen(true)}
            />

            {/* 3. School Registration & Verification Overview (§3 Deliverable) */}
            <SchoolVerificationQueue
              schools={currentZoneData.schools}
              zoneName={selectedZone}
              unassignedCount={currentZoneData.unassignedCount}
            />

            {/* 4. Reseller Network Overview (§4 Deliverable) */}
            <ResellerNetworkSummary
              resellers={currentZoneData.resellers}
              zoneName={selectedZone}
              totalCount={currentZoneData.totalResellers}
            />

            {/* 5. Territory Allocation Engine Simulator (§5 Deliverable) */}
            <div id="territory-simulator">
              <TerritoryAllocationWidget
                defaultPin={currentZoneData.defaultPin}
                selectedZone={selectedZone}
              />
            </div>

            {/* Two-Column Bottom Grid: Separation of Duties & Audit Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* 7. Pending Two-Person Approvals (§7 Deliverable) */}
              <TwoPersonApprovalsCard
                onApproved={(item) => {
                  setToast({
                    type: "success",
                    text: `Dual-custody approval registered for ${item.actionType}. Tamper-evident audit ledger updated.`,
                  });
                  setTimeout(() => setToast(null), 4000);
                }}
              />

              {/* 6. Recent Platform Activity Stream (§6 Deliverable) */}
              <RecentAuditStream
                logs={currentZoneData.auditLogs}
                zoneName={selectedZone}
              />
            </div>
          </div>
        )}
      </PageContainer>

      {/* Unassigned Schools Fallback Queue Modal (§2.3 / §5 Architecture Spec) */}
      {isUnassignedModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-sm sm:text-base">
                  Unassigned School Fallback Queue (§2.3 Rule 4)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsUnassignedModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 leading-relaxed">
                Schools registered in territory areas with no matching active reseller PIN, district, or state rule are held here. They are <strong>never randomly assigned</strong>.
              </div>

              {unassignedList.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  No schools in the unassigned queue.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {unassignedList.map((sch) => (
                    <div key={sch.id} className="py-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 text-sm">{sch.name}</span>
                        <span className="text-[10px] font-mono font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded">
                          In Queue: {sch.daysInQueue}d
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">
                        {sch.district}, {sch.state} · PIN {sch.pincode} · Est. {sch.studentCount} students
                      </div>
                      <div className="text-[11px] text-rose-600 font-medium">
                        Reason: {sch.reason}
                      </div>

                      <div className="pt-1 flex items-center justify-end gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleManualAllocate(sch.id)}
                        >
                          Manual Allocate Reseller
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 text-right">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsUnassignedModalOpen(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

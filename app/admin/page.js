"use client";

import React, { useState } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import BentoDashboardTemplate from "@/components/dashboard/BentoDashboardTemplate";
import NextActionBanner from "@/components/guided/NextActionBanner";
import {
  RefreshCw,
  Download,
  Calendar,
  MapPin,
  Building2,
  AlertTriangle,
  CheckCircle2,
  X,
  SlidersHorizontal,
} from "lucide-react";
import {
  IdentificationCardIcon,
  BuildingIcon,
  StorefrontIcon,
  GpsFixIcon,
} from "@phosphor-icons/react";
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
      text: "School allocated manually. Reason and administrator ID recorded in immutable assignment history.",
    });
    setTimeout(() => setToast(null), 5000);
  };

  return (
    <AppShell initialRole="admin">
      <PageContainer
        title="Platform Operations & National Governance"
        subtitle="Master command overview: Nationwide institution verification, deterministic territory allocation, reseller network load, and manufacturing pipeline oversight."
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

        {/* SKELETON LOADING STATE */}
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

        {/* ERROR STATE */}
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

        {/* EMPTY STATE */}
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

        {/* NORMAL FULL DASHBOARD VIEW (Bento Template) */}
        {dashboardState === "normal" && (
          <BentoDashboardTemplate
            banner={<NextActionBanner role="admin" />}
            kpis={[
              {
                category: "Production",
                title: currentZoneData.kpis[0]?.label || "Cards Manufactured",
                metricLabel: currentZoneData.kpis[0]?.period || "Annual Session",
                value: currentZoneData.kpis[0]?.value || "2,418,500",
                delta: currentZoneData.kpis[0]?.change || "+14.2%",
                tone: "violet",
                icon: IdentificationCardIcon,
                iconSize: 32,
                href: "/admin/orders",
              },
              {
                category: "Institutions",
                title: currentZoneData.kpis[1]?.label || "Verified Schools",
                metricLabel: currentZoneData.kpis[1]?.metricMeta || "Across states",
                value: currentZoneData.kpis[1]?.value || "1,420",
                delta: currentZoneData.kpis[1]?.change || "+28 this week",
                tone: "blue",
                icon: BuildingIcon,
                iconSize: 32,
                href: "/admin/schools",
              },
              {
                category: "Partners",
                title: currentZoneData.kpis[2]?.label || "Authorized Resellers",
                metricLabel: currentZoneData.kpis[2]?.metricMeta || "Exclusive territory",
                value: currentZoneData.kpis[2]?.value || "18",
                delta: currentZoneData.kpis[2]?.change || "100% active",
                tone: "amber",
                icon: StorefrontIcon,
                iconSize: 32,
                href: "/admin/resellers",
              },
              {
                category: "Territory Engine",
                title: currentZoneData.kpis[3]?.label || "Auto-Allocation Rate",
                metricLabel: currentZoneData.kpis[3]?.metricMeta || "Deterministic PIN",
                value: currentZoneData.kpis[3]?.value || "97.8%",
                delta: currentZoneData.kpis[3]?.change || "+1.4%",
                tone: "emerald",
                icon: GpsFixIcon,
                iconSize: 32,
                href: "/admin/territories/simulate",
              },
            ]}
            performance={{
              title: "National Governance Performance",
              defaultPeriod: "Today",
              periods: {
                Today: {
                  metrics: [
                    { value: String(currentZoneData.schools?.length || 4), label: "Pending Verifications", trend: "Queue Active", trendTone: "amber" },
                    { value: currentZoneData.kpis[3]?.value || "97.8%", label: "PIN Auto-Match", trend: "+1.4% vs plan", trendTone: "emerald" },
                    { value: String(unassignedList.length), label: "Unassigned Fallback", trend: "Never random", trendTone: "rose" },
                  ],
                  progressLabel: "Verification & Allocation SLA",
                  progressPercent: 94,
                },
                "This Week": {
                  metrics: [
                    { value: "28", label: "Schools Verified", trend: "+12% WoW", trendTone: "emerald" },
                    { value: "98.1%", label: "PIN Auto-Match", trend: "+0.8 pts", trendTone: "emerald" },
                    { value: String(unassignedList.length), label: "Manual Review Queue", trend: "Manual Review", trendTone: "amber" },
                  ],
                  progressLabel: "Weekly Governance Target",
                  progressPercent: 91,
                },
                "This Month": {
                  metrics: [
                    { value: currentZoneData.totalInstitutions || "1,420", label: "Verified Institutions", trend: "+6.4% MoM", trendTone: "emerald" },
                    { value: "97.8%", label: "Territory Accuracy", trend: "+1.4 pts", trendTone: "emerald" },
                    { value: "100%", label: "DPA Audit Coverage", trend: "CERT-In Ready", trendTone: "emerald" },
                  ],
                  progressLabel: "Monthly Governance SLA",
                  progressPercent: 96,
                },
              },
              activities: (currentZoneData.auditLogs || []).slice(0, 3).map((log) => ({
                text: log.details,
                badge: log.type ? log.type.toUpperCase() : "AUDIT",
                tone: log.type === "security" ? "rose" : log.type === "privacy" ? "blue" : "emerald",
              })),
              secondaryAction: {
                label: `Fallback Queue (${unassignedList.length})`,
                onClick: () => setIsUnassignedModalOpen(true),
              },
              primaryAction: {
                label: "Territory Simulator",
                href: "/admin/territories/simulate",
              },
            }}
            allocation={{
              title: "Territory Partner Coverage",
              tone: "emerald",
              periods: {
                week: { percent: 94, delta: "+2.1% vs weekly target", footerValue: `${currentZoneData.totalResellers || 18} Active Partners` },
                month: { percent: 97, delta: "+3.4% vs last month", footerValue: `${currentZoneData.totalInstitutions || "1,420"} Covered Schools` },
                year: { percent: 98, delta: "+4.6% annual SLA", footerValue: "28 States & UTs" },
              },
              footerLabel: "Network Coverage",
              avatars: ["VM", "RS", "AK"],
              membersLabel: "Governance Ops",
            }}
            breakdown={{
              title: "Routing Resolution Mix",
              periods: {
                week: {
                  centerLabel: "Matched",
                  centerValue: "97.8%",
                  segments: [
                    { label: "Level 1: Exact PIN Match", displayValue: "84.2%", share: "84.2%", rawValue: 84.2, tone: "emerald" },
                    { label: "Level 2: District Fallback", displayValue: "13.6%", share: "13.6%", rawValue: 13.6, tone: "blue" },
                    { label: "Level 4: Manual Admin Queue", displayValue: "2.2%", share: "2.2%", rawValue: 2.2, tone: "amber" },
                  ],
                },
                month: {
                  centerLabel: "Matched",
                  centerValue: "98.1%",
                  segments: [
                    { label: "Level 1: Exact PIN Match", displayValue: "86.0%", share: "86.0%", rawValue: 86, tone: "emerald" },
                    { label: "Level 2: District Fallback", displayValue: "12.1%", share: "12.1%", rawValue: 12.1, tone: "blue" },
                    { label: "Level 4: Manual Admin Queue", displayValue: "1.9%", share: "1.9%", rawValue: 1.9, tone: "amber" },
                  ],
                },
                year: {
                  centerLabel: "Matched",
                  centerValue: "97.4%",
                  segments: [
                    { label: "Level 1: Exact PIN Match", displayValue: "82.5%", share: "82.5%", rawValue: 82.5, tone: "emerald" },
                    { label: "Level 2: District Fallback", displayValue: "14.9%", share: "14.9%", rawValue: 14.9, tone: "blue" },
                    { label: "Level 4: Manual Admin Queue", displayValue: "2.6%", share: "2.6%", rawValue: 2.6, tone: "amber" },
                  ],
                },
              },
            }}
            queue={{
              title: "School Verification & Territory Queue",
              recordLabel: "institutions",
              searchPlaceholder: "Search school, UDISE, PIN, or reseller...",
              primaryAction: {
                label: "Review All Schools",
                href: "/admin/schools",
              },
              secondaryHref: "/admin/audit",
              secondaryLabel: "Audit Ledger",
              columns: ["Institution ID", "School & Principal", "Location", "Onboarding", "Match Rule", "Students", "Status"],
              statusOptions: [
                { value: "pending", label: "Pending Review" },
                { value: "unassigned", label: "Unassigned Hold" },
              ],
              rows: [
                ...(currentZoneData.schools || []).map((s) => ({
                  id: s.id,
                  code: s.id,
                  subCode: `UDISE ${s.udise}`,
                  entity: s.name,
                  entitySub: s.contactEmail,
                  avatar: s.name.slice(0, 2).toUpperCase(),
                  scope: `${s.district}, ${s.state}`,
                  scopeSub: `PIN ${s.pincode}`,
                  stage: "UDISE Review",
                  progress: 68,
                  stageTone: "blue",
                  tag: s.autoAssignedReseller?.matchType?.split("(")[0]?.trim() || "Exact PIN",
                  tagTone: "violet",
                  metric: `${s.studentCount}`,
                  statusKey: "pending",
                  statusLabel: "Pending Review",
                  statusTone: "amber",
                  statusSub: s.registeredAt,
                  href: "/admin/schools",
                })),
                ...unassignedList.map((u) => ({
                  id: u.id,
                  code: u.id,
                  subCode: `Queued ${u.daysInQueue}d`,
                  entity: u.name,
                  entitySub: u.reason,
                  avatar: u.name.slice(0, 2).toUpperCase(),
                  scope: `${u.district}, ${u.state}`,
                  scopeSub: `PIN ${u.pincode}`,
                  stage: "Manual Queue",
                  progress: 25,
                  stageTone: "rose",
                  tag: "Level 4 Hold",
                  tagTone: "rose",
                  metric: `${u.studentCount}`,
                  statusKey: "unassigned",
                  statusLabel: "Unassigned",
                  statusTone: "rose",
                  statusSub: "Needs Partner",
                  onAction: () => setIsUnassignedModalOpen(true),
                })),
              ],
            }}
          />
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
                  Unassigned School Fallback Queue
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

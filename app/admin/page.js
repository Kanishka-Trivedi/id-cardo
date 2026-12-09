"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import {
  RefreshCw,
  Download,
  Building2,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Search,
  ChevronRight,
  X,
} from "@/components/ui/icons";
import { UNASSIGNED_SCHOOLS_QUEUE, ZONE_DATA } from "@/data/mockAdminData";

function CompactDonutChart({ matchedPercent, segments }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, s) => sum + (Number(s.rawValue) || 0), 0) || 1;
  let offset = 0;

  return (
    <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
      <svg viewBox="0 0 90 90" className="w-full h-full -rotate-90">
        <circle
          cx="45"
          cy="45"
          r={radius}
          fill="none"
          stroke="var(--bg-secondary)"
          strokeWidth="9"
        />
        {segments.map((seg, idx) => {
          const frac = (Number(seg.rawValue) || 0) / total;
          const dashLen = Math.max(0, frac * circumference - 2);
          const dashArray = `${dashLen} ${circumference}`;
          const dashOffset = -offset;
          offset += frac * circumference;
          return (
            <circle
              key={idx}
              cx="45"
              cy="45"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={dashArray}
              strokeDashoffset={dashOffset}
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
        <span className="text-[10px] text-[var(--text-muted)] leading-none">Matched</span>
        <span className="text-xs font-semibold text-[var(--text-primary)] mt-1 tabular-nums">
          {matchedPercent}
        </span>
      </div>
    </div>
  );
}

export default function AdminOverviewDashboardPage() {
  const [dashboardState, setDashboardState] = useState("normal");
  const [selectedZone, setSelectedZone] = useState("All India (National)");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState("Just now");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [govPeriod, setGovPeriod] = useState("Today");
  const [coveragePeriod, setCoveragePeriod] = useState("week");
  const [routingPeriod, setRoutingPeriod] = useState("week");
  const [isUnassignedModalOpen, setIsUnassignedModalOpen] = useState(false);
  const [unassignedList, setUnassignedList] = useState(UNASSIGNED_SCHOOLS_QUEUE);
  const [toast, setToast] = useState(null);

  const currentZoneData =
    ZONE_DATA[selectedZone] || ZONE_DATA["All India (National)"];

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

      setToast(
        dashboardState === "error"
          ? {
              type: "error",
              text: `Telemetry refresh failed for ${selectedZone}.`,
            }
          : {
              type: "success",
              text: `Telemetry refreshed at ${timeStr}.`,
            }
      );
      setTimeout(() => setToast(null), 4000);
    }, 500);
  };

  const handleExportReport = () => {
    if (dashboardState === "error") {
      setToast({
        type: "error",
        text: "Export Aborted: Platform telemetry database is unreachable.",
      });
      setTimeout(() => setToast(null), 4000);
      return;
    }

    try {
      const csvHeader =
        "Institution ID,School Name,UDISE,State,District,PIN,Assigned Reseller,Status,Student Count\n";
      const sampleRows = [
        `SCH-001,St. Xavier's High School,09530104802,Uttar Pradesh,Gorakhpur,273001,Eastern UP Card Printers,Verified,1450`,
        `SCH-002,Kendriya Vidyalaya No. 2,09030200115,Uttar Pradesh,Kanpur,208001,Eastern UP Card Printers,Verified,2200`,
        `SCH-003,Don Bosco Senior Secondary,18210300405,Assam,Guwahati,781001,Northeast Card Works,Verified,1850`,
        `SCH-004,Pune International Academy,27250501234,Maharashtra,Pune,411004,Deccan Graphics,Verified,980`,
      ].join("\n");

      const blob = new Blob([csvHeader + sampleRows], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const zoneClean = selectedZone.split(" ")[0].toLowerCase();
      link.href = url;
      link.setAttribute(
        "download",
        `ID_Cardo_Operations_Report_${zoneClean}_2026-27.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setToast({
        type: "success",
        text: `Operations report exported (${selectedZone}).`,
      });
      setTimeout(() => setToast(null), 4000);
    } catch (err) {
      setToast({
        type: "error",
        text: `Export failed: ${err?.message || "Internal error"}`,
      });
    }
  };

  const handleManualAllocate = (schoolId) => {
    setUnassignedList((prev) => prev.filter((s) => s.id !== schoolId));
    setIsUnassignedModalOpen(false);
    setToast({
      type: "success",
      text: "School allocated and logged.",
    });
    setTimeout(() => setToast(null), 4000);
  };

  const pendingSchools = currentZoneData.schools || [];
  const queueRows = useMemo(() => {
    const combined = [
      ...pendingSchools.map((s) => ({
        id: s.id,
        name: s.name,
        sub: `UDISE ${s.udise}`,
        location: `${s.district}, ${s.state}`,
        pin: s.pincode,
        rule:
          s.autoAssignedReseller?.matchType?.split("(")[0]?.trim() ||
          "Exact PIN",
        students: s.studentCount,
        statusKey: "pending",
        statusLabel: "Pending Review",
        statusColor: "text-amber-700 dark:text-amber-400",
        dotColor: "bg-amber-500",
        date: s.registeredAt,
        href: "/admin/schools",
      })),
      ...unassignedList.map((u) => ({
        id: u.id,
        name: u.name,
        sub: u.reason,
        location: `${u.district}, ${u.state}`,
        pin: u.pincode,
        rule: "Fallback Hold",
        students: u.studentCount,
        statusKey: "unassigned",
        statusLabel: "Unassigned Hold",
        statusColor: "text-red-700 dark:text-red-400",
        dotColor: "bg-red-600",
        date: `${u.daysInQueue}d in queue`,
        onAction: () => setIsUnassignedModalOpen(true),
      })),
    ];

    const q = searchTerm.trim().toLowerCase();
    return combined.filter((row) => {
      if (statusFilter !== "all" && row.statusKey !== statusFilter) return false;
      if (!q) return true;
      return [row.name, row.sub, row.location, row.pin, row.rule]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [pendingSchools, unassignedList, searchTerm, statusFilter]);

  const pendingTotal = pendingSchools.length + unassignedList.length;

  // Derived analytics tied strictly to ZONE_DATA & live unassigned queue
  const governancePeriods = {
    Today: {
      metrics: [
        { label: "Pending Verifications", value: String(pendingSchools.length), sub: "Queue active" },
        { label: "PIN Auto-Match", value: currentZoneData.kpis[3]?.value || "97.8%", sub: currentZoneData.kpis[3]?.change || "+1.4%" },
        { label: "Unassigned Fallback", value: String(unassignedList.length), sub: "Manual hold" },
      ],
      slaLabel: "Verification & Allocation SLA",
      slaPercent: 94,
    },
    "This Week": {
      metrics: [
        { label: "Schools Verified", value: currentZoneData.kpis[1]?.change?.replace("+", "") || "28", sub: "Weekly intake" },
        { label: "PIN Auto-Match", value: "98.1%", sub: "+0.8 pts" },
        { label: "Fallback Queue", value: String(unassignedList.length), sub: "Never random" },
      ],
      slaLabel: "Weekly Governance Target",
      slaPercent: 91,
    },
    "This Month": {
      metrics: [
        { label: "Verified Institutions", value: currentZoneData.totalInstitutions || "1,420", sub: "+6.4% MoM" },
        { label: "Territory Accuracy", value: currentZoneData.kpis[3]?.value || "97.8%", sub: "Deterministic" },
        { label: "DPA Audit Coverage", value: "100%", sub: "CERT-In Ready" },
      ],
      slaLabel: "Monthly Governance SLA",
      slaPercent: 96,
    },
  };
  const activeGov = governancePeriods[govPeriod] || governancePeriods.Today;

  const coveragePeriods = {
    week: {
      percent: 94,
      delta: "+2.1% vs weekly target",
      detail: `${currentZoneData.totalResellers || 18} Active Partners`,
    },
    month: {
      percent: 97,
      delta: "+3.4% vs last month",
      detail: `${currentZoneData.totalInstitutions || "1,420"} Covered Schools`,
    },
    year: {
      percent: 98,
      delta: "+4.6% annual SLA",
      detail: currentZoneData.kpis[1]?.period || "Across 28 states & UTs",
    },
  };
  const activeCov = coveragePeriods[coveragePeriod] || coveragePeriods.week;

  const baseRateNum = parseFloat(currentZoneData.kpis[3]?.value || "97.8");
  const manualPct = unassignedList.length === 0 ? 0.4 : Number((100 - baseRateNum).toFixed(1));
  const routingPeriods = {
    week: {
      matched: `${(100 - manualPct).toFixed(1)}%`,
      segments: [
        { label: "Level 1: Exact PIN Match", share: `${(84.2).toFixed(1)}%`, rawValue: 84.2, color: "#16A34A" },
        { label: "Level 2: District Fallback", share: `${Math.max(0, 100 - 84.2 - manualPct).toFixed(1)}%`, rawValue: Math.max(0, 100 - 84.2 - manualPct), color: "#2563EB" },
        { label: "Level 4: Manual Admin Queue", share: `${manualPct}%`, rawValue: manualPct, color: "#D97706" },
      ],
    },
    month: {
      matched: "98.1%",
      segments: [
        { label: "Level 1: Exact PIN Match", share: "86.0%", rawValue: 86.0, color: "#16A34A" },
        { label: "Level 2: District Fallback", share: "12.1%", rawValue: 12.1, color: "#2563EB" },
        { label: "Level 4: Manual Admin Queue", share: "1.9%", rawValue: 1.9, color: "#D97706" },
      ],
    },
    year: {
      matched: "97.4%",
      segments: [
        { label: "Level 1: Exact PIN Match", share: "82.5%", rawValue: 82.5, color: "#16A34A" },
        { label: "Level 2: District Fallback", share: "14.9%", rawValue: 14.9, color: "#2563EB" },
        { label: "Level 4: Manual Admin Queue", share: "2.6%", rawValue: 2.6, color: "#D97706" },
      ],
    },
  };
  const activeRouting = routingPeriods[routingPeriod] || routingPeriods.week;

  const filledCoverageBars = Math.round((activeCov.percent / 100) * 24);

  return (
    <AppShell initialRole="admin">
      <PageContainer
        title="Platform Operations"
        actions={
          <div className="flex items-center gap-2">
            <select
              value={selectedZone}
              onChange={(e) => setSelectedZone(e.target.value)}
              className="h-8 px-2.5 text-xs font-medium bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] focus:outline-none focus:border-[#9CA3AF] cursor-pointer"
              aria-label="Filter Territory Zone"
            >
              <option>All India (National)</option>
              <option>North Zone (Delhi, UP, Haryana)</option>
              <option>West Zone (Maharashtra, Gujarat)</option>
              <option>South Zone (Karnataka, Tamil Nadu)</option>
              <option>East Zone (Assam, West Bengal)</option>
            </select>

            <button
              type="button"
              onClick={handleRefresh}
              title={`Refresh telemetry (last: ${lastRefreshed})`}
              aria-label="Refresh telemetry"
              className="w-8 h-8 inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/25"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  isRefreshing ? "animate-spin text-[var(--text-primary)]" : ""
                }`}
                strokeWidth={1.75}
              />
            </button>

            <button
              type="button"
              onClick={handleExportReport}
              title="Export CSV Report"
              aria-label="Export CSV Report"
              className="w-8 h-8 inline-flex items-center justify-center text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/25"
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>
        }
      >
        {toast && (
          <div
            className={`px-3.5 py-2 rounded-lg text-xs flex items-center justify-between border ${
              toast.type === "error"
                ? "bg-red-50 dark:bg-red-500/15 border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-400"
                : "bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-primary)]"
            }`}
          >
            <div className="flex items-center gap-2">
              {toast.type === "error" ? (
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
              )}
              <span>{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-xs font-medium hover:underline cursor-pointer ml-3"
            >
              Dismiss
            </button>
          </div>
        )}

        {dashboardState === "loading" && (
          <div className="space-y-4 animate-pulse">
            <div className="h-12 rounded-lg bg-[var(--bg-secondary)]" />
            <div className="h-72 rounded-xl bg-[var(--bg-secondary)]" />
          </div>
        )}

        {dashboardState === "error" && (
          <div className="p-8 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl text-center space-y-3">
            <AlertTriangle className="w-5 h-5 text-red-700 dark:text-red-400 mx-auto" />
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Unable to reach territory database replica
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setDashboardState("normal")}
            >
              Retry Connection
            </Button>
          </div>
        )}

        {dashboardState === "empty" && (
          <EmptyState
            icon={Building2}
            title="No Active Schools or Pending Orders"
            description="All school verifications are cleared and no territory conflicts detected."
            primaryAction={{
              label: "Reset Filter",
              onClick: () => {
                setSelectedZone("All India (National)");
                setDashboardState("normal");
              },
            }}
          />
        )}

        {dashboardState === "normal" && (
          <div className="space-y-5">
            {/* SECTION B: Priority Operational Alert */}
            {pendingTotal > 0 && (
              <div className="px-4 py-2.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-[var(--text-primary)]">
                  <AlertCircle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" strokeWidth={1.75} />
                  <span>
                    <strong className="font-semibold">{pendingSchools.length}</strong> school verifications and{" "}
                    <strong className="font-semibold">{unassignedList.length}</strong> fallback holds require review
                  </span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {unassignedList.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setIsUnassignedModalOpen(true)}
                      className="font-medium text-[var(--text-primary)] hover:underline cursor-pointer"
                    >
                      Allocate fallback ({unassignedList.length})
                    </button>
                  )}
                  <Link
                    href="/admin/schools"
                    className="font-medium text-[var(--text-primary)] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Verify schools</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {/* SECTION C: Separated Four Key Operational Metric Cards */}
            <section
              aria-label="Platform key operational metrics"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
            >
              <Link
                href="/admin/orders"
                className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl px-4 py-3.5 block hover:border-[var(--text-muted)] transition-colors"
              >
                <div className="text-[11px] font-medium text-[var(--text-muted)]">
                  {currentZoneData.kpis[0]?.label || "Cards Manufactured"}
                </div>
                <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">
                  {currentZoneData.kpis[0]?.value || "2,418,500"}
                </div>
                <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1.5 truncate">
                  {currentZoneData.kpis[0]?.change || "+14.2%"}{" "}
                  {currentZoneData.kpis[0]?.period || "vs last academic session"}
                </div>
              </Link>

              <Link
                href="/admin/schools"
                className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl px-4 py-3.5 block hover:border-[var(--text-muted)] transition-colors"
              >
                <div className="text-[11px] font-medium text-[var(--text-muted)]">
                  {currentZoneData.kpis[1]?.label || "Verified Institutions"}
                </div>
                <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">
                  {currentZoneData.kpis[1]?.value || "1,420"}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] mt-1.5 truncate">
                  {currentZoneData.kpis[1]?.change || "+28 this week"} ·{" "}
                  {pendingSchools.length} pending verification
                </div>
              </Link>

              <Link
                href="/admin/resellers"
                className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl px-4 py-3.5 block hover:border-[var(--text-muted)] transition-colors"
              >
                <div className="text-[11px] font-medium text-[var(--text-muted)]">
                  {currentZoneData.kpis[2]?.label || "Authorized Resellers"}
                </div>
                <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">
                  {currentZoneData.kpis[2]?.value || "18"}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] mt-1.5 truncate">
                  {currentZoneData.kpis[2]?.change || "100% active"} ·{" "}
                  {currentZoneData.kpis[2]?.metricMeta || "2 KYC reviews pending"}
                </div>
              </Link>

              <Link
                href="/admin/territories/simulate"
                className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl px-4 py-3.5 block hover:border-[var(--text-muted)] transition-colors"
              >
                <div className="text-[11px] font-medium text-[var(--text-muted)]">
                  {currentZoneData.kpis[3]?.label || "Auto-Allocation Rate"}
                </div>
                <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">
                  {currentZoneData.kpis[3]?.value || "97.8%"}
                </div>
                <div className="text-[11px] text-amber-700 dark:text-amber-400 mt-1.5 truncate">
                  {currentZoneData.kpis[3]?.change || "+1.4%"} ·{" "}
                  {unassignedList.length} in manual unassigned queue
                </div>
              </Link>
            </section>

            {/* SECTION D: Main Verification & Territory Queue */}
            <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
              <div className="px-4 pt-4 pb-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-baseline gap-2">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    Verification & Territory Queue
                  </h2>
                  <span className="text-xs text-[var(--text-muted)] tabular-nums">
                    {queueRows.length}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 sm:flex-initial">
                    <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search school, UDISE, PIN..."
                      className="w-full sm:w-52 pl-8 pr-3 py-1.5 text-xs bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#9CA3AF]"
                    />
                  </div>

                  <select
                    aria-label="Filter queue status"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="py-1.5 px-2.5 text-xs bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] focus:outline-none focus:border-[#9CA3AF] cursor-pointer"
                  >
                    <option value="all">All status</option>
                    <option value="pending">Pending Review</option>
                    <option value="unassigned">Unassigned Hold</option>
                  </select>
                </div>
              </div>

              {queueRows.length === 0 ? (
                <div className="p-8">
                  <EmptyState
                    title="No matching institutions"
                    description="Adjust search or filter criteria."
                    actionLabel={searchTerm || statusFilter !== "all" ? "Clear Filters" : undefined}
                    onAction={
                      searchTerm || statusFilter !== "all"
                        ? () => {
                            setSearchTerm("");
                            setStatusFilter("all");
                          }
                        : undefined
                    }
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                        <th className="px-4 py-2.5">Institution</th>
                        <th className="px-4 py-2.5">Location</th>
                        <th className="px-4 py-2.5">Routing</th>
                        <th className="px-4 py-2.5">Students</th>
                        <th className="px-4 py-2.5">Status</th>
                        <th className="px-4 py-2.5 w-10" aria-label="Action" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                      {queueRows.map((row) => (
                        <tr
                          key={row.id}
                          className="hover:bg-[var(--bg-hover)] transition-colors"
                        >
                          <td className="px-4 py-3">
                            <div className="font-medium text-[var(--text-primary)]">
                              {row.name}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                              {row.sub}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-[var(--text-primary)]">{row.location}</div>
                            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                              PIN {row.pin}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-[var(--text-primary)]">
                            {row.rule}
                          </td>
                          <td className="px-4 py-3 font-medium text-[var(--text-primary)] tabular-nums">
                            {row.students}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 font-medium ${row.statusColor}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${row.dotColor}`}
                              />
                              <span>{row.statusLabel}</span>
                            </span>
                            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                              {row.date}
                            </div>
                          </td>
                          <td className="px-3 py-3 text-right">
                            {row.href ? (
                              <Link
                                href={row.href}
                                title={`Inspect ${row.name}`}
                                aria-label={`Inspect ${row.name}`}
                                className="inline-flex items-center justify-center w-7 h-7 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors"
                              >
                                <ChevronRight className="w-4 h-4" />
                              </Link>
                            ) : (
                              <button
                                type="button"
                                onClick={row.onAction}
                                title={`Allocate ${row.name}`}
                                aria-label={`Allocate ${row.name}`}
                                className="inline-flex items-center justify-center w-7 h-7 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                              >
                                <ChevronRight className="w-4 h-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* SECTIONS E, F, G: Restored Governance Performance, Territory Coverage & Routing Mix */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* SECTION E: National Governance Performance */}
              <section className="lg:col-span-5 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                      National Governance Performance
                    </h2>
                    <select
                      aria-label="Governance period"
                      value={govPeriod}
                      onChange={(e) => setGovPeriod(e.target.value)}
                      className="text-[11px] font-medium bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-md px-2 py-1 text-[var(--text-primary)] focus:outline-none cursor-pointer"
                    >
                      <option value="Today">Today</option>
                      <option value="This Week">This Week</option>
                      <option value="This Month">This Month</option>
                    </select>
                  </div>

                  {/* 3 Restrained Metrics */}
                  <div className="grid grid-cols-3 gap-3 pb-2">
                    {activeGov.metrics.map((m, idx) => (
                      <div key={idx}>
                        <div className="text-[11px] text-[var(--text-muted)] truncate">{m.label}</div>
                        <div className="text-base font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                          {m.value}
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)] truncate">{m.sub}</div>
                      </div>
                    ))}
                  </div>

                  {/* Verification & Allocation SLA */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--text-muted)]">{activeGov.slaLabel}</span>
                      <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                        {activeGov.slaPercent}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-[var(--bg-secondary)] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full transition-[width] duration-300 ease-[var(--ease-standard)]"
                        style={{ width: `${activeGov.slaPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="space-y-1.5 pt-2">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    Recent Activity
                  </div>
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {(currentZoneData.auditLogs || []).slice(0, 3).map((log, i) => (
                      <div key={i} className="py-1.5 flex items-baseline justify-between gap-3 text-xs">
                        <span className="text-[var(--text-primary)] line-clamp-1">{log.details}</span>
                        <span className="text-[10px] font-medium text-[var(--text-muted)] uppercase shrink-0">
                          {log.type || "governance"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* SECTION F: Territory Partner Coverage */}
              <section className="lg:col-span-3 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                      Territory Partner Coverage
                    </h2>
                    <div className="inline-flex rounded-md border border-[var(--border-subtle)] bg-[var(--bg-workspace)] p-0.5 text-[10px]">
                      {["week", "month", "year"].map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setCoveragePeriod(p)}
                          className={`px-1.5 py-0.5 rounded capitalize transition-colors cursor-pointer ${
                            coveragePeriod === p
                              ? "bg-[#18181B] dark:bg-[#2C303A] text-white font-medium"
                              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
                      {activeCov.percent}%
                    </div>
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                      {activeCov.delta}
                    </div>
                  </div>

                  {/* Clean Segmented Coverage Visualizer */}
                  <div
                    className="grid grid-cols-[repeat(24,minmax(0,1fr))] gap-0.5 py-1"
                    aria-label={`${activeCov.percent}% territory coverage`}
                  >
                    {Array.from({ length: 24 }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`h-5 rounded-xs ${
                          idx < filledCoverageBars ? "bg-emerald-600" : "bg-[var(--bg-secondary)]"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between text-xs">
                  <span className="text-[var(--text-muted)]">Network</span>
                  <span className="font-medium text-[var(--text-primary)]">{activeCov.detail}</span>
                </div>
              </section>

              {/* SECTION G: Routing Resolution Mix */}
              <section className="lg:col-span-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    Routing Resolution Mix
                  </h2>
                  <div className="inline-flex rounded-md border border-[var(--border-subtle)] bg-[var(--bg-workspace)] p-0.5 text-[10px]">
                    {["week", "month", "year"].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setRoutingPeriod(p)}
                        className={`px-1.5 py-0.5 rounded capitalize transition-colors cursor-pointer ${
                          routingPeriod === p
                            ? "bg-[#18181B] dark:bg-[#2C303A] text-white font-medium"
                            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <CompactDonutChart
                    matchedPercent={activeRouting.matched}
                    segments={activeRouting.segments}
                  />

                  <div className="flex-1 min-w-0 space-y-2.5 text-xs">
                    {activeRouting.segments.map((seg, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 min-w-0 text-[var(--text-muted)]">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: seg.color }}
                          />
                          <span className="truncate">{seg.label}</span>
                        </span>
                        <span className="font-semibold text-[var(--text-primary)] tabular-nums shrink-0">
                          {seg.share}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span>Deterministic PIN Priority Engine</span>
                  <Link href="/admin/territories/simulate" className="text-[var(--text-primary)] font-medium hover:underline">
                    Simulator →
                  </Link>
                </div>
              </section>
            </div>

            {/* SECTION H: Recent Audit Events */}
            <section className="pt-1 space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  Recent Audit Events
                </h2>
                <Link
                  href="/admin/audit"
                  className="text-xs font-medium text-[var(--text-primary)] hover:underline"
                >
                  Audit ledger →
                </Link>
              </div>
              <div className="divide-y divide-[var(--border-subtle)]">
                {(currentZoneData.auditLogs || []).slice(0, 4).map((log, i) => (
                  <div
                    key={log.id || i}
                    className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                  >
                    <span className="text-[var(--text-primary)]">{log.details}</span>
                    <span className="text-[11px] text-[var(--text-muted)] shrink-0">
                      {(log.type || "audit").toUpperCase()} · {log.time}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </PageContainer>

      {/* Unassigned Schools Fallback Modal */}
      {isUnassignedModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl bg-[var(--bg-card)] rounded-xl shadow-xl border border-[var(--border-subtle)] overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <h3 className="font-semibold text-sm text-[var(--text-primary)]">
                Unassigned School Fallback Queue
              </h3>
              <button
                type="button"
                onClick={() => setIsUnassignedModalOpen(false)}
                className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 max-h-[70vh] overflow-y-auto">
              <p className="text-xs text-[var(--text-muted)]">
                Schools without an active matching PIN or district rule require manual allocation.
              </p>

              {unassignedList.length === 0 ? (
                <div className="py-6 text-center text-xs text-[var(--text-muted)]">
                  No schools in fallback queue.
                </div>
              ) : (
                <div className="divide-y divide-[var(--border-subtle)]">
                  {unassignedList.map((sch) => (
                    <div key={sch.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="font-medium text-sm text-[var(--text-primary)]">
                          {sch.name}
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">
                          {sch.district}, {sch.state} · PIN {sch.pincode} · {sch.studentCount} students
                        </div>
                        <div className="text-xs text-red-700 dark:text-red-400">{sch.reason}</div>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleManualAllocate(sch.id)}
                      >
                        Allocate
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

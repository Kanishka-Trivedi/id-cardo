"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Modal from "@/components/ui/Modal";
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
import { platformService } from "@/services/platformService";
import { UNASSIGNED_SCHOOLS_QUEUE, ZONE_DATA } from "@/data/mockAdminData";
import { MOCK_RESELLERS } from "@/data/mockResellersData";
import {
  RefreshCw,
  Download,
  Building2,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Search,
  ChevronRight,
} from "@/components/ui/icons";

export default function AdminOverviewDashboardPage() {
  const { workflowState } = useWorkflow();
  const [dashboardState, setDashboardState] = useState("normal");
  const [selectedZone, setSelectedZone] = useState("All India (National)");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState("Just now");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isUnassignedModalOpen, setIsUnassignedModalOpen] = useState(false);
  const [unassignedList, setUnassignedList] = useState(UNASSIGNED_SCHOOLS_QUEUE);
  const [toast, setToast] = useState(null);

  // Live service-connected telemetry state
  const [liveSchools, setLiveSchools] = useState([]);
  const [liveOrders, setLiveOrders] = useState([]);
  const [liveFinance, setLiveFinance] = useState({ stats: null, settlements: [] });
  const [liveTickets, setLiveTickets] = useState([]);
  const [liveAuditLogs, setLiveAuditLogs] = useState([]);

  const loadLivePlatformData = () => {
    return Promise.all([
      platformService.getSchools(),
      platformService.getOrders(),
      platformService.getFinanceData(),
      platformService.getSupportTickets(),
      platformService.getAuditLogs(),
    ])
      .then(([schools, orders, finance, tickets, logs]) => {
        setLiveSchools(schools);
        setLiveOrders(orders);
        setLiveFinance(finance || { stats: null, settlements: [] });
        setLiveTickets(tickets);
        setLiveAuditLogs(logs);
      })
      .catch(() => {
        setDashboardState("error");
      });
  };

  useEffect(() => {
    loadLivePlatformData();
  }, []);

  const currentZoneData =
    ZONE_DATA[selectedZone] || ZONE_DATA["All India (National)"];

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadLivePlatformData().finally(() => {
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
                text: `Live platform telemetry refreshed at ${timeStr}.`,
              }
        );
        setTimeout(() => setToast(null), 4000);
      }, 350);
    });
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
      const rowsSource = [
        ...(currentZoneData.schools || []).map((s) => ({
          id: s.id,
          name: s.name,
          udise: s.udise,
          state: s.state,
          district: s.district,
          pin: s.pincode,
          reseller: s.autoAssignedReseller?.name || "Unassigned",
          status: "Pending Review",
          students: s.studentCount || 0,
        })),
        ...liveSchools.map((s) => ({
          id: s.id,
          name: s.name,
          udise: s.udise,
          state: s.state,
          district: s.city,
          pin: s.pincode,
          reseller: s.assignedResellerName || "Unassigned",
          status: s.verificationStatus || "verified",
          students: s.studentCount || 0,
        })),
      ];
      const csvRows = rowsSource
        .map(
          (r) =>
            `${r.id},"${r.name}",${r.udise},"${r.state}","${r.district}",${r.pin},"${r.reseller}",${r.status},${r.students}`
        )
        .join("\n");

      const blob = new Blob([csvHeader + csvRows], {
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
    const allocated = unassignedList.find((s) => s.id === schoolId);
    setUnassignedList((prev) => prev.filter((s) => s.id !== schoolId));
    if (allocated) {
      setLiveAuditLogs((prev) => [
        {
          id: `AUD-ALLOC-${Date.now()}`,
          actor: "Platform Admin",
          details: `Manually allocated ${allocated.name} (PIN ${allocated.pincode}) out of fallback hold.`,
          time: "Just now",
          type: "governance",
        },
        ...prev,
      ]);
    }
    setIsUnassignedModalOpen(false);
    setToast({
      type: "success",
      text: `${allocated?.name || "School"} allocated and logged to audit ledger.`,
    });
    setTimeout(() => setToast(null), 4000);
  };

  // Merge newly registered workflow schools that are pending verification
  const registeredPendingSchools = useMemo(() => {
    const zonePrefix = selectedZone.split(" ")[0];
    return (workflowState?.registeredSchools || [])
      .filter((s) => s.verificationStatus !== "verified")
      .filter(
        (s) =>
          selectedZone === "All India (National)" ||
          (s.zone || "").includes(zonePrefix)
      )
      .map((s) => ({
        id: s.id,
        name: s.name,
        udise: s.udise,
        district: s.district || s.city,
        state: s.state,
        pincode: s.pincode,
        studentCount: s.studentCount || 0,
        registeredAt: s.allocatedAt || "Just submitted",
        autoAssignedReseller: { matchType: s.allocationType || "Territory Preview" },
      }));
  }, [workflowState?.registeredSchools, selectedZone]);

  const pendingSchools = useMemo(
    () => [...registeredPendingSchools, ...(currentZoneData.schools || [])],
    [registeredPendingSchools, currentZoneData.schools]
  );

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
        statusColor: "text-[var(--brand-text)]",
        dotColor: "bg-[var(--warning)]",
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
        statusColor: "text-[var(--destructive)]",
        dotColor: "bg-[var(--destructive)]",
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

  // Live Reseller network filtered by zone
  const zoneKeyPrefix = selectedZone.split(" ")[0];
  const zoneResellers = useMemo(() => {
    if (selectedZone === "All India (National)") return MOCK_RESELLERS;
    const filtered = MOCK_RESELLERS.filter((r) =>
      (r.primaryZone || "").includes(zoneKeyPrefix)
    );
    return filtered.length > 0 ? filtered : MOCK_RESELLERS;
  }, [selectedZone, zoneKeyPrefix]);

  const pendingKycResellers = MOCK_RESELLERS.filter(
    (r) => r.status === "pending" || r.kyc?.approvalStatus === "pending_secondary"
  );
  const openTickets = liveTickets.filter(
    (t) => t.status !== "resolved" && t.status !== "closed"
  );
  const pendingSettlements = (liveFinance.settlements || []).filter(
    (s) => s.status !== "settled"
  );
  const workflowOrderCards = (workflowState?.orders || []).reduce(
    (sum, o) => sum + (Number(o.studentCount || o.cardCount || o.totalQuantity) || 0),
    0
  );

  // Live Auto-Allocation Rate adapts dynamically to manual fallback queue changes
  const baseRateNum = parseFloat(currentZoneData.kpis[3]?.value || "97.8");
  const adjustedAutoRate =
    unassignedList.length === 0
      ? "99.6%"
      : unassignedList.length < UNASSIGNED_SCHOOLS_QUEUE.length
      ? `${Math.min(99.5, baseRateNum + 0.9).toFixed(1)}%`
      : `${baseRateNum.toFixed(1)}%`;

  const manualPct =
    unassignedList.length === 0
      ? 0.4
      : Number(Math.max(0.4, 100 - parseFloat(adjustedAutoRate)).toFixed(1));

  // Shared KPI Grid matching all other overview pages
  const kpiItems = [
    {
      label: currentZoneData.kpis[0]?.label || "Cards Manufactured",
      value: currentZoneData.kpis[0]?.value || "2,418,500",
      meta: `${currentZoneData.kpis[0]?.change || "+14.2%"} · ${liveOrders.length} active plant orders (+${workflowOrderCards.toLocaleString("en-IN")} workflow cards)`,
      tone: "success",
      href: "/admin/orders",
    },
    {
      label: currentZoneData.kpis[1]?.label || "Verified Institutions",
      value: currentZoneData.kpis[1]?.value || "1,420",
      meta: `${currentZoneData.kpis[1]?.change || "+28 this week"} · ${pendingSchools.length} pending verification`,
      tone: pendingSchools.length > 0 ? "warning" : "success",
      href: "/admin/schools",
    },
    {
      label: currentZoneData.kpis[2]?.label || "Authorized Resellers",
      value: currentZoneData.kpis[2]?.value || String(zoneResellers.length),
      meta: `${pendingKycResellers.length} KYC reviews pending · ${pendingSettlements.length} settlements open`,
      tone: pendingKycResellers.length > 0 ? "warning" : "muted",
      href: "/admin/resellers",
    },
    {
      label: currentZoneData.kpis[3]?.label || "Auto-Allocation Rate",
      value: adjustedAutoRate,
      meta: `${unassignedList.length} in manual unassigned queue · ${openTickets.length} open support tickets`,
      tone: unassignedList.length > 0 ? "warning" : "success",
      href: "/admin/territories/simulate",
    },
  ];

  // Vertical Bar Chart: Live Reseller Capacity vs Assigned Schools in Zone
  const resellerBarPeriods = {
    Capacity: zoneResellers.slice(0, 6).map((r) => ({
      label: r.name,
      shortLabel: r.name.split(" ")[0],
      value: Number(r.capacity) || 0,
      tooltip: `${r.capacity || 0}% capacity · ${r.assignedSchoolsCount || 0} schools`,
      color: (r.capacity || 0) >= 80 ? "#f5a524" : "#14b8a6",
    })),
    Schools: zoneResellers.slice(0, 6).map((r) => ({
      label: r.name,
      shortLabel: r.name.split(" ")[0],
      value: Number(r.assignedSchoolsCount) || 0,
      tooltip: `${r.assignedSchoolsCount || 0} schools · ${r.activeOrdersCount || 0} active orders`,
      color: "#594c5b",
    })),
  };

  // Donut Chart: Live Routing Resolution Mix (with Week / Month / Year tabs)
  const routingPeriods = {
    Week: {
      centerLabel: "Matched",
      centerValue: `${(100 - manualPct).toFixed(1)}%`,
      segments: [
        {
          label: "Level 1: Exact PIN Match",
          shortLabel: "PIN Match",
          value: 84.2,
          displayValue: "84.2%",
          color: "#14b8a6",
        },
        {
          label: "Level 2: District Fallback",
          shortLabel: "District",
          value: Math.max(0, 100 - 84.2 - manualPct),
          displayValue: `${Math.max(0, 100 - 84.2 - manualPct).toFixed(1)}%`,
          color: "#594c5b",
        },
        {
          label: "Level 4: Manual Admin Queue",
          shortLabel: "Fallback",
          value: manualPct,
          displayValue: `${manualPct}%`,
          color: "#f5a524",
        },
      ],
    },
    Month: {
      centerLabel: "Matched",
      centerValue: "98.1%",
      segments: [
        {
          label: "Level 1: Exact PIN Match",
          shortLabel: "PIN Match",
          value: 86.0,
          displayValue: "86.0%",
          color: "#14b8a6",
        },
        {
          label: "Level 2: District Fallback",
          shortLabel: "District",
          value: 12.1,
          displayValue: "12.1%",
          color: "#594c5b",
        },
        {
          label: "Level 4: Manual Admin Queue",
          shortLabel: "Fallback",
          value: 1.9,
          displayValue: "1.9%",
          color: "#f5a524",
        },
      ],
    },
    Year: {
      centerLabel: "Matched",
      centerValue: "97.4%",
      segments: [
        {
          label: "Level 1: Exact PIN Match",
          shortLabel: "PIN Match",
          value: 82.5,
          displayValue: "82.5%",
          color: "#14b8a6",
        },
        {
          label: "Level 2: District Fallback",
          shortLabel: "District",
          value: 14.9,
          displayValue: "14.9%",
          color: "#594c5b",
        },
        {
          label: "Level 4: Manual Admin Queue",
          shortLabel: "Fallback",
          value: 2.6,
          displayValue: "2.6%",
          color: "#f5a524",
        },
      ],
    },
  };

  // Horizontal Bar Chart: Live Governance & Network Health
  const activeResellersCount = zoneResellers.filter((r) => r.status === "active").length;
  const activeResellersPct =
    zoneResellers.length > 0
      ? Math.round((activeResellersCount / zoneResellers.length) * 100)
      : 100;
  const resolvedTicketsCount = liveTickets.filter(
    (t) => t.status === "resolved" || t.status === "closed"
  ).length;
  const supportSlaPct =
    liveTickets.length > 0
      ? Math.round((resolvedTicketsCount / liveTickets.length) * 100)
      : 100;

  const governanceBars = [
    {
      label: "PIN Deterministic Match",
      value: parseFloat(adjustedAutoRate),
      percent: parseFloat(adjustedAutoRate),
      displayValue: adjustedAutoRate,
      color: "#14b8a6",
    },
    {
      label: "Active Territory Partners",
      value: activeResellersCount,
      percent: activeResellersPct,
      displayValue: `${activeResellersCount}/${zoneResellers.length} active`,
      color: "#594c5b",
    },
    {
      label: "Verification & SLA Adherence",
      value: 94,
      percent: 94,
      displayValue: "94%",
      color: "#14b8a6",
    },
    {
      label: "Support SLA Resolution",
      value: supportSlaPct,
      percent: supportSlaPct,
      displayValue: `${openTickets.length} open`,
      color: openTickets.length > 0 ? "#f5a524" : "#14b8a6",
    },
  ];

  // Live Platform Alerts & Notifications
  const adminAlerts = [
    ...unassignedList.map((u) => ({
      id: `al-${u.id}`,
      level: "danger",
      title: `Unassigned territory hold: ${u.name}`,
      description: `PIN ${u.pincode} (${u.district}, ${u.state}) · ${u.reason}`,
      time: `${u.daysInQueue}d hold`,
      href: "/admin/territories/simulate",
    })),
    ...pendingKycResellers.slice(0, 2).map((r) => ({
      id: `kyc-${r.id}`,
      level: "warning",
      title: `Reseller KYC approval needed: ${r.name}`,
      description: `${r.primaryZone || "Territory"} · Owner ${r.owner}`,
      time: "KYC Queue",
      href: "/admin/resellers",
    })),
    ...openTickets.slice(0, 2).map((t) => ({
      id: `tkt-${t.id}`,
      level: t.priority === "high" || t.priority === "critical" ? "danger" : "warning",
      title: `Support ticket ${t.id}: ${t.subject || t.title}`,
      description: `${t.schoolName || t.requester || "Partner"} · Status: ${t.status}`,
      time: t.updatedAt || t.createdAt || "Open",
      href: "/admin/support",
    })),
  ];

  // Live Pending Governance Tasks
  const adminTasks = [
    ...(unassignedList.length > 0
      ? [
          {
            id: "task-unassigned",
            title: `Allocate ${unassignedList.length} fallback school hold(s)`,
            meta: unassignedList.map((u) => `${u.name} (${u.pincode})`).join(" · "),
            href: "/admin/territories/simulate",
            actionLabel: "Simulate PIN",
          },
        ]
      : []),
    ...(pendingSchools.length > 0
      ? [
          {
            id: "task-verify-schools",
            title: `Review ${pendingSchools.length} pending school verification(s)`,
            meta: `${pendingSchools[0]?.name || "Institutions"} waiting UDISE/affiliation check`,
            href: "/admin/schools",
            actionLabel: "Verify Schools",
          },
        ]
      : []),
    ...(pendingSettlements.length > 0
      ? [
          {
            id: "task-settlements",
            title: `Process ${pendingSettlements.length} reseller margin settlement(s)`,
            meta: `${liveFinance.stats?.pendingPayouts || "Direct billing ledger"} ready for release`,
            href: "/admin/finance",
            actionLabel: "Finance Ledger",
          },
        ]
      : []),
    {
      id: "task-orders",
      title: `Monitor ${liveOrders.length} active platform manufacturing orders`,
      meta: `${workflowState?.orders?.length || 0} live workflow batches in sync`,
      href: "/admin/orders",
      actionLabel: "View Orders",
    },
  ];

  // Connected Chronological Activity (WorkflowContext + platformService + currentZoneData)
  const combinedAuditEvents = [
    ...(workflowState?.auditTrail || []).slice(0, 3).map((a) => ({
      id: a.id,
      actor: a.actor,
      details: a.action,
      time: a.timestamp,
      category: a.role,
      level: "success",
    })),
    ...liveAuditLogs.slice(0, 4).map((l, idx) => ({
      id: l.id || `live-${idx}`,
      actor: l.actor,
      details: l.details,
      time: l.time,
      category: l.type || "governance",
      level: l.type === "security" ? "warning" : "neutral",
    })),
    ...(currentZoneData.auditLogs || []).slice(0, 2).map((l, idx) => ({
      id: `zone-${idx}`,
      actor: l.actor,
      details: l.details,
      time: l.time,
      category: l.type || "zone",
      level: "neutral",
    })),
  ].slice(0, 6);

  return (
    <AppShell initialRole="admin">
      <PageContainer
        title="Platform Operations"
        subtitle={`${selectedZone} · ${currentZoneData.totalInstitutions || "1,420"} institutions · ${zoneResellers.length} network partners`}
        actions={
          <div className="flex items-center gap-2">
            <select
              value={selectedZone}
              onChange={(e) => setSelectedZone(e.target.value)}
              className="h-8 px-3 text-xs font-medium bg-[var(--shell-sheet)] border border-[var(--shell-line)] rounded-full text-[var(--foreground)] focus:outline-none cursor-pointer"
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
              className="w-8 h-8 inline-flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] bg-[var(--shell-sheet)] border border-[var(--shell-line)] rounded-full transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  isRefreshing ? "animate-spin text-[var(--foreground)]" : ""
                }`}
                strokeWidth={1.75}
              />
            </button>

            <button
              type="button"
              onClick={handleExportReport}
              title="Export CSV Report"
              aria-label="Export CSV Report"
              className="w-8 h-8 inline-flex items-center justify-center text-[var(--primary-foreground)] bg-[var(--primary)] hover:opacity-90 rounded-full transition-opacity cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>
        }
      >
        {toast && (
          <div
            className={`px-4 py-2.5 rounded-[var(--radius-item)] text-xs flex items-center justify-between border ${
              toast.type === "error"
                ? "bg-[rgb(228_0_20_/_0.08)] border-[var(--destructive)] text-[var(--destructive)]"
                : "bg-[var(--shell-panel)] border-[var(--shell-line)] text-[var(--foreground)]"
            }`}
          >
            <div className="flex items-center gap-2">
              {toast.type === "error" ? (
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success)] shrink-0" />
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
            <div className="h-12 rounded-[var(--radius-item)] bg-[var(--secondary)]" />
            <div className="h-72 rounded-[var(--radius-inset)] bg-[var(--secondary)]" />
          </div>
        )}

        {dashboardState === "error" && (
          <div className="p-8 bg-[var(--shell-panel)] border border-[var(--shell-line)] rounded-[var(--radius-inset)] text-center space-y-3">
            <AlertTriangle className="w-5 h-5 text-[var(--destructive)] mx-auto" />
            <p className="text-sm font-medium text-[var(--foreground)]">
              Unable to reach territory database replica
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setDashboardState("normal");
                loadLivePlatformData();
              }}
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
            {/* Priority Operational Alert */}
            {pendingTotal > 0 && (
              <div className="px-4 py-2.5 bg-[var(--shell-panel)] border border-[var(--shell-line)] rounded-[var(--radius-item)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-[var(--foreground)]">
                  <AlertCircle className="w-4 h-4 text-[var(--warning)] shrink-0" strokeWidth={1.75} />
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
                      className="font-medium text-[var(--foreground)] hover:underline cursor-pointer"
                    >
                      Allocate fallback ({unassignedList.length})
                    </button>
                  )}
                  <Link
                    href="/admin/schools"
                    className="font-medium text-[var(--foreground)] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Verify schools</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {/* Shared KPI Metric Grid */}
            <KpiMetricGrid items={kpiItems} ariaLabel="Platform key operational metrics" />

            {/* Unified Analytics & Charts Row (Continuous across all 5 roles) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-5">
                <VerticalBarChart
                  title="Reseller Network Load & Capacity"
                  subtitle={`Active partners in ${selectedZone.split(" ")[0]} region`}
                  periods={resellerBarPeriods}
                  barColor="#14b8a6"
                  valueFormatter={(v) => String(v)}
                />
              </div>
              <div className="lg:col-span-4">
                <DonutStatusChart
                  title="Routing Resolution Mix"
                  subtitle="Deterministic PIN allocation breakdown"
                  periods={routingPeriods}
                  footerLink={{
                    note: "Deterministic PIN Priority Engine",
                    label: "Simulator",
                    href: "/admin/territories/simulate",
                  }}
                />
              </div>
              <div className="lg:col-span-3">
                <HorizontalBarChart
                  title="Governance & SLA Health"
                  subtitle="Live territory & support adherence"
                  rows={governanceBars}
                  footerLink={{
                    note: `${liveOrders.length} active platform orders`,
                    label: "All Orders",
                    href: "/admin/orders",
                  }}
                />
              </div>
            </div>

            {/* Main Verification & Territory Queue */}
            <section className="bg-[var(--shell-panel)] border border-[var(--shell-line)] rounded-[var(--radius-inset)] overflow-hidden">
              <div className="px-4 pt-4 pb-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-baseline gap-2">
                  <h2 className="text-sm font-semibold text-[var(--foreground)]">
                    Verification & Territory Queue
                  </h2>
                  <span className="text-xs text-[var(--muted-foreground)] tabular-nums">
                    {queueRows.length}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 sm:flex-initial">
                    <Search className="w-3.5 h-3.5 text-[var(--muted-foreground)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search school, UDISE, PIN..."
                      className="w-full sm:w-52 pl-8 pr-3 py-1.5 text-xs bg-[var(--shell-tint)] border border-[var(--shell-line)] rounded-full text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none"
                    />
                  </div>

                  <select
                    aria-label="Filter queue status"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="py-1.5 px-3 text-xs bg-[var(--shell-tint)] border border-[var(--shell-line)] rounded-full text-[var(--foreground)] focus:outline-none cursor-pointer"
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
                      <tr className="border-b border-[var(--shell-line)] text-[11px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
                        <th className="px-4 py-2.5">Institution</th>
                        <th className="px-4 py-2.5">Location</th>
                        <th className="px-4 py-2.5">Routing</th>
                        <th className="px-4 py-2.5">Students</th>
                        <th className="px-4 py-2.5">Status</th>
                        <th className="px-4 py-2.5 w-10" aria-label="Action" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--shell-line)] text-xs">
                      {queueRows.map((row) => (
                        <tr
                          key={row.id}
                          className="hover:bg-[var(--shell-tint)] transition-colors"
                        >
                          <td className="px-4 py-3">
                            <div className="font-medium text-[var(--foreground)]">
                              {row.name}
                            </div>
                            <div className="text-[11px] text-[var(--muted-foreground)] mt-0.5">
                              {row.sub}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-[var(--foreground)]">{row.location}</div>
                            <div className="text-[11px] text-[var(--muted-foreground)] mt-0.5">
                              PIN {row.pin}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-[var(--foreground)]">
                            {row.rule}
                          </td>
                          <td className="px-4 py-3 font-medium text-[var(--foreground)] tabular-nums">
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
                            <div className="text-[11px] text-[var(--muted-foreground)] mt-0.5">
                              {row.date}
                            </div>
                          </td>
                          <td className="px-3 py-3 text-right">
                            {row.href ? (
                              <Link
                                href={row.href}
                                title={`Inspect ${row.name}`}
                                aria-label={`Inspect ${row.name}`}
                                className="inline-flex items-center justify-center w-7 h-7 rounded-full text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--shell-tint)] transition-colors"
                              >
                                <ChevronRight className="w-4 h-4" />
                              </Link>
                            ) : (
                              <button
                                type="button"
                                onClick={row.onAction}
                                title={`Allocate ${row.name}`}
                                aria-label={`Allocate ${row.name}`}
                                className="inline-flex items-center justify-center w-7 h-7 rounded-full text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--shell-tint)] transition-colors cursor-pointer"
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

            {/* Alerts & Escalations + Pending Governance Tasks */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <AlertsNotificationsPanel
                title="Platform Alerts & Escalations"
                items={adminAlerts}
                emptyLabel="All territory holds, KYC reviews, and support SLAs are clear."
                viewAllHref="/admin/support"
                viewAllLabel="Support queue"
              />
              <PendingTasksPanel
                title="Pending Governance Actions"
                tasks={adminTasks}
              />
            </div>

            {/* Live Audit & Activity Events */}
            <ActivityFeedPanel
              title="Recent Audit Events"
              events={combinedAuditEvents}
              viewAllHref="/admin/audit"
              viewAllLabel="Audit ledger"
            />
          </div>
        )}
      </PageContainer>

      {/* Unassigned Schools Fallback Modal */}
      <Modal
        isOpen={isUnassignedModalOpen}
        onClose={() => setIsUnassignedModalOpen(false)}
        size="lg"
        titleId="unassigned-fallback-title"
      >
        <Modal.Header
          titleId="unassigned-fallback-title"
          title="Unassigned School Fallback Queue"
          onClose={() => setIsUnassignedModalOpen(false)}
        />

        <Modal.Body className="space-y-3">
          <p className="text-xs text-[var(--muted-foreground)]">
            Schools without an active matching PIN or district rule require manual allocation.
          </p>

          {unassignedList.length === 0 ? (
            <div className="py-6 text-center text-xs text-[var(--muted-foreground)]">
              No schools in fallback queue.
            </div>
          ) : (
            <div className="divide-y divide-[var(--shell-line)]">
              {unassignedList.map((sch) => (
                <div key={sch.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="font-medium text-sm text-[var(--foreground)]">
                      {sch.name}
                    </div>
                    <div className="text-xs text-[var(--muted-foreground)]">
                      {sch.district}, {sch.state} · PIN {sch.pincode} · {sch.studentCount} students
                    </div>
                    <div className="text-xs text-[var(--destructive)]">{sch.reason}</div>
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
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" size="sm" onClick={() => setIsUnassignedModalOpen(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </AppShell>
  );
}

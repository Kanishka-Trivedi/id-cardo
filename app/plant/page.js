"use client";

import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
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
import manufacturerService from "@/services/manufacturerService";
import { RefreshCw, Search, ChevronRight } from "@/components/ui/icons";

const STAGE_TABS = [
  { key: "all", label: "All" },
  { key: "prepress", label: "Pre-Press" },
  { key: "printing", label: "Printing" },
  { key: "qc", label: "QC & Packing" },
  { key: "clarification", label: "Clarification" },
  { key: "dispatched", label: "Dispatched" },
];

export default function PlantDashboardPage() {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stageTab, setStageTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [orderList, prodStats, plantReports] = await Promise.all([
        manufacturerService.getOrders(),
        manufacturerService.getProductionStats(),
        manufacturerService.getReports(),
      ]);
      setOrders(orderList);
      setStats(prodStats);
      setReports(plantReports);
    } catch (err) {
      console.error("Failed to load plant telemetry:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const getStageGroup = (stage) => {
    if (stage === "clarification") return "clarification";
    if (stage === "incoming" || stage === "prepress_review") return "prepress";
    if (stage === "qc_pending" || stage === "packing_ready") return "qc";
    if (stage === "dispatched" || stage === "delivered") return "dispatched";
    return "printing";
  };

  const getStationRoute = (ord) => {
    if (ord.stage === "clarification")
      return { href: `/plant/orders/${ord.id}/clarification`, label: "Resolve" };
    if (ord.stage === "incoming" || ord.stage === "prepress_review")
      return { href: `/plant/orders/${ord.id}/prepress`, label: "Pre-Press" };
    if (ord.stage === "qc_pending")
      return { href: `/plant/orders/${ord.id}/qc`, label: "Inspect QC" };
    if (ord.stage === "packing_ready")
      return { href: `/plant/orders/${ord.id}/packing`, label: "Pack" };
    return { href: `/plant/jobs/${ord.id}`, label: "View Job" };
  };

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((ord) => {
      if (stageTab !== "all" && getStageGroup(ord.stage) !== stageTab)
        return false;
      if (!q) return true;
      return [ord.id, ord.schoolName, ord.batchName, ord.resellerName]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [orders, stageTab, searchQuery]);

  if (loading) {
    return (
      <AppShell role="plant">
        <PageContainer title="Manufacturing Floor">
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

  const totalCardsVolume = orders.reduce(
    (sum, o) => sum + (Number(o.totalQuantity) || 0),
    0
  );
  const pressLines = reports?.activePressLines || [];
  const defectRows = reports?.defectBreakdown || [];

  const kpiItems = [
    {
      label: "Pre-Press Intake",
      value: String(stats?.incomingCount ?? 0),
      meta: "SHA-256 & 300 DPI verification",
      tone: "muted",
      href: "/plant/prepress",
    },
    {
      label: "Active Print Queue",
      value: String(stats?.queuedCount ?? 0),
      meta: `${stats?.utilizationPercent ?? 78}% press line load · ${totalCardsVolume.toLocaleString("en-IN")} batch cards`,
      tone: "warning",
      href: "/plant/queue",
    },
    {
      label: "QC & Packing Pending",
      value: String(stats?.qcPendingCount ?? 0),
      meta: `${reports?.defectCountMonth ?? 172} defects logged this month`,
      tone: (stats?.qcPendingCount || 0) > 0 ? "warning" : "success",
      href: "/plant/qc",
    },
    {
      label: "First-Pass Yield (FPY)",
      value: stats?.firstPassYield || "99.4%",
      meta: `On-time dispatch ${stats?.onTimeRate || "98.8%"}`,
      tone: "success",
      href: "/plant/reports",
    },
  ];

  const pressBarData = pressLines.map((line) => {
    const pct = parseInt(line.utilization, 10) || 0;
    return {
      label: `${line.lineId} — ${line.machine}`,
      shortLabel: line.lineId,
      value: pct,
      tooltip: `${pct}% (${line.speed}) · ${line.status}`,
      color: line.status === "maintenance" ? "#f5a524" : "#14b8a6",
    };
  });

  const defectPalette = ["#e40014", "#f5a524", "#594c5b", "#14b8a6"];
  const defectDonutSegments = defectRows.map((d, idx) => ({
    label: d.reason,
    shortLabel: d.reason.split(" ")[0],
    value: d.count,
    displayValue: `${d.count} (${d.percent})`,
    color: defectPalette[idx % defectPalette.length],
  }));

  const stagePipelineRows = [
    {
      label: "Pre-Press Validation",
      value: stats?.incomingCount ?? 0,
      displayValue: `${stats?.incomingCount ?? 0} orders`,
      color: "#594c5b",
    },
    {
      label: "Printing & Lamination",
      value: stats?.queuedCount ?? 0,
      displayValue: `${stats?.queuedCount ?? 0} orders`,
      color: "#14b8a6",
    },
    {
      label: "QC & Packing",
      value: stats?.qcPendingCount ?? 0,
      displayValue: `${stats?.qcPendingCount ?? 0} orders`,
      color: "#f5a524",
    },
    {
      label: "Dispatched & Delivered",
      value: stats?.dispatchedCount ?? 0,
      displayValue: `${stats?.dispatchedCount ?? 0} orders`,
      color: "#14b8a6",
    },
  ];

  const plantAlerts = [
    ...orders
      .filter((o) => o.stage === "clarification")
      .map((o) => ({
        id: `clar-${o.id}`,
        level: "danger",
        title: `Clarification hold: ${o.id} (${o.schoolName})`,
        description: o.clarificationSummary || "Pre-press bleed/margin check returned to reseller",
        time: o.receivedAt,
        href: `/plant/orders/${o.id}/clarification`,
      })),
    ...pressLines
      .filter((l) => l.status === "maintenance")
      .map((l) => ({
        id: `maint-${l.lineId}`,
        level: "warning",
        title: `${l.lineId} offline for maintenance`,
        description: `${l.machine} · ${l.utilization}`,
        time: "Machine Status",
        href: "/plant/reports",
      })),
  ];

  const plantTasks = orders
    .filter((o) => !["dispatched", "delivered"].includes(o.stage))
    .slice(0, 4)
    .map((o) => {
      const station = getStationRoute(o);
      return {
        id: o.id,
        title: `${o.id} · ${o.schoolName}`,
        meta: `${o.totalQuantity} cards · ${o.stage.replace(/_/g, " ")} · ${o.assignedLine || "Unassigned line"}`,
        href: station.href,
        actionLabel: station.label,
      };
    });

  const plantActivity = orders.slice(0, 5).map((o) => ({
    id: `act-${o.id}`,
    actor: o.id,
    details: `${o.schoolName} (${o.totalQuantity} cards) — ${o.stage.replace(/_/g, " ")}`,
    time:
      o.dispatchDetails?.dispatchedAt ||
      o.qcResult?.passedAt ||
      o.receivedAt ||
      "Active",
    category: o.assignedLine || "Floor",
    level:
      o.stage === "clarification"
        ? "danger"
        : o.stage === "dispatched" || o.stage === "delivered"
        ? "success"
        : "warning",
  }));

  return (
    <AppShell role="plant">
      <PageContainer
        title="Manufacturing Floor"
        subtitle={`${stats?.facilityName || "ID Cardo Central Print Hub"} (${stats?.facilityId || "NCR-NOIDA-01"})`}
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              title="Refresh floor queue"
              aria-label="Refresh floor queue"
              className="w-8 h-8 inline-flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] bg-[var(--shell-sheet)] border border-[var(--shell-line)] rounded-full transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  refreshing ? "animate-spin text-[var(--success)]" : ""
                }`}
                strokeWidth={1.75}
              />
            </button>
            <Link
              href="/plant/dispatch"
              className="h-8 px-3.5 inline-flex items-center text-xs font-medium text-[var(--primary-foreground)] bg-[var(--primary)] hover:opacity-90 rounded-full transition-opacity"
            >
              Dispatch Manifest
            </Link>
          </div>
        }
      >
        <div className="space-y-5">
          {/* KPI Summary Cards */}
          <KpiMetricGrid items={kpiItems} ariaLabel="Plant floor metrics" />

          {/* Analytics & Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-4">
              <VerticalBarChart
                title="Press Line Utilization"
                subtitle="Throughput load across NCR print lines"
                data={pressBarData}
                barColor="#14b8a6"
                valueFormatter={(v) => `${v}%`}
              />
            </div>
            <div className="lg:col-span-5">
              <DonutStatusChart
                title="Defect Root-Cause Breakdown"
                subtitle="Monthly QC rejection Pareto"
                centerLabel="Defects"
                centerValue={String(reports?.defectCountMonth ?? 172)}
                segments={defectDonutSegments}
                footerLink={{
                  note: `${reports?.totalCardsPrintedMonth?.toLocaleString("en-IN") || "28,400"} printed this month`,
                  label: "Yield reports",
                  href: "/plant/reports",
                }}
              />
            </div>
            <div className="lg:col-span-3">
              <HorizontalBarChart
                title="Floor Stage Pipeline"
                subtitle="Active orders by manufacturing stage"
                rows={stagePipelineRows}
                footerLink={{
                  note: "Live print scheduling",
                  label: "Print Queue",
                  href: "/plant/queue",
                }}
              />
            </div>
          </div>

          {/* Production Queue Table with Stage Tabs */}
          <section className="bg-[var(--shell-panel)] border border-[var(--shell-line)] rounded-[var(--radius-inset)] overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--shell-line)] flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
                {STAGE_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStageTab(tab.key)}
                    className={`pb-0.5 border-b-2 transition-colors cursor-pointer ${
                      stageTab === tab.key
                        ? "border-[var(--foreground)] text-[var(--foreground)] font-semibold"
                        : "border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[var(--muted-foreground)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search order or school..."
                  className="w-full lg:w-52 pl-8 pr-3 py-1.5 text-xs bg-[var(--shell-tint)] border border-[var(--shell-line)] rounded-full text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none"
                />
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  title="No orders in this stage"
                  description="Select another stage tab or clear the search filter."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--shell-line)] text-[11px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
                      <th className="px-4 py-2.5">Order & School</th>
                      <th className="px-4 py-2.5">Spec</th>
                      <th className="px-4 py-2.5">Qty</th>
                      <th className="px-4 py-2.5">Stage</th>
                      <th className="px-4 py-2.5 w-28 text-right">Station</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--shell-line)] text-xs">
                    {filteredOrders.map((ord) => {
                      const group = getStageGroup(ord.stage);
                      const station = getStationRoute(ord);
                      const dotClass =
                        group === "clarification"
                          ? "bg-[var(--destructive)]"
                          : group === "dispatched"
                          ? "bg-[var(--success)]"
                          : "bg-[var(--warning)]";
                      const textClass =
                        group === "clarification"
                          ? "text-[var(--destructive)]"
                          : group === "dispatched"
                          ? "text-[var(--success)]"
                          : "text-[var(--brand-text)]";

                      return (
                        <tr
                          key={ord.id}
                          className="hover:bg-[var(--shell-tint)] transition-colors"
                        >
                          <td className="px-4 py-3">
                            <div className="font-medium text-[var(--foreground)]">
                              {ord.id} · {ord.schoolName}
                            </div>
                            <div className="text-[11px] text-[var(--muted-foreground)] mt-0.5">
                              {ord.batchName}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-[var(--foreground)]">
                            {ord.cardType}
                          </td>
                          <td className="px-4 py-3 font-medium text-[var(--foreground)] tabular-nums">
                            {ord.totalQuantity}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 font-medium capitalize ${textClass}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${dotClass}`}
                              />
                              <span>{ord.stage.replace(/_/g, " ")}</span>
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <Link
                              href={station.href}
                              className="inline-flex items-center gap-1 font-medium text-[var(--success)] hover:underline"
                            >
                              <span>{station.label}</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Floor Alerts + Pending Station Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <AlertsNotificationsPanel
              title="Floor Alerts & Line Status"
              items={plantAlerts}
              emptyLabel="All press lines online and no clarification holds."
              viewAllHref="/plant/reports"
              viewAllLabel="Telemetry"
            />
            <PendingTasksPanel
              title="Pending Station Actions"
              tasks={plantTasks}
              emptyLabel="No pending production stations right now."
            />
          </div>

          {/* Chronological Floor & Dispatch Feed */}
          <ActivityFeedPanel
            title="Recent Production & Dispatch Activity"
            events={plantActivity}
            viewAllHref="/plant/history"
            viewAllLabel="Order history"
          />
        </div>
      </PageContainer>
    </AppShell>
  );
}

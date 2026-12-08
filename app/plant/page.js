"use client";

import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import EmptyState from "@/components/ui/EmptyState";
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
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stageTab, setStageTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [orderList, prodStats] = await Promise.all([
        manufacturerService.getOrders(),
        manufacturerService.getProductionStats(),
      ]);
      setOrders(orderList);
      setStats(prodStats);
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
          <div className="py-10 text-center text-xs text-[var(--text-muted)]">
            Loading production queue...
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell role="plant">
      <PageContainer
        title="Manufacturing Floor"
        subtitle="NCR-NOIDA-01"
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              title="Refresh floor queue"
              aria-label="Refresh floor queue"
              className="w-8 h-8 inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  refreshing ? "animate-spin text-emerald-700 dark:text-emerald-400" : ""
                }`}
                strokeWidth={1.75}
              />
            </button>
            <Link
              href="/plant/dispatch"
              className="h-8 px-3 inline-flex items-center text-xs font-medium text-white bg-[#18181B] dark:bg-[#2C303A] hover:bg-[#3d3025] rounded-lg transition-colors"
            >
              Dispatch Manifest
            </Link>
          </div>
        }
      >
        <div className="space-y-5">
          {/* Compact Production Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3.5 px-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Pre-Press</div>
              <div className="text-lg font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                {stats?.incomingCount ?? 2}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Printing Queue</div>
              <div className="text-lg font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                {stats?.queuedCount ?? 2}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">QC Pending</div>
              <div className="text-lg font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                {stats?.qcPendingCount ?? 2}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">First-Pass Yield</div>
              <div className="text-lg font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                {stats?.firstPassYield || "99.4%"}
              </div>
            </div>
          </div>

          {/* Production Queue Table with Stage Tabs */}
          <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
                {STAGE_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStageTab(tab.key)}
                    className={`pb-0.5 border-b-2 transition-colors cursor-pointer ${
                      stageTab === tab.key
                        ? "border-emerald-300 dark:border-emerald-500/40 text-[var(--text-primary)] font-semibold"
                        : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search order or school..."
                  className="w-full lg:w-52 pl-8 pr-3 py-1.5 text-xs bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-emerald-300 dark:border-emerald-500/40"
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
                    <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                      <th className="px-4 py-2.5">Order & School</th>
                      <th className="px-4 py-2.5">Spec</th>
                      <th className="px-4 py-2.5">Qty</th>
                      <th className="px-4 py-2.5">Stage</th>
                      <th className="px-4 py-2.5 w-28 text-right">Station</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                    {filteredOrders.map((ord) => {
                      const group = getStageGroup(ord.stage);
                      const station = getStationRoute(ord);
                      const dotClass =
                        group === "clarification"
                          ? "bg-red-600"
                          : group === "dispatched"
                          ? "bg-emerald-600"
                          : "bg-amber-500";
                      const textClass =
                        group === "clarification"
                          ? "text-red-700 dark:text-red-400"
                          : group === "dispatched"
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-amber-700 dark:text-amber-400";

                      return (
                        <tr
                          key={ord.id}
                          className="hover:bg-[var(--bg-hover)] transition-colors"
                        >
                          <td className="px-4 py-3">
                            <div className="font-medium text-[var(--text-primary)]">
                              {ord.id} · {ord.schoolName}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                              {ord.batchName}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-[var(--text-primary)]">
                            {ord.cardType}
                          </td>
                          <td className="px-4 py-3 font-medium text-[var(--text-primary)] tabular-nums">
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
                              className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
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
        </div>
      </PageContainer>
    </AppShell>
  );
}

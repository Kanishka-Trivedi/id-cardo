"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import BentoDashboardTemplate from "@/components/dashboard/BentoDashboardTemplate";
import NextActionBanner from "@/components/guided/NextActionBanner";
import manufacturerService from "@/services/manufacturerService";
import {
  Layers,
  Cpu,
} from "lucide-react";
import {
  IdentificationCardIcon,
  FactoryIcon,
  SealCheckIcon,
  TruckIcon,
} from "@phosphor-icons/react";

export default function PlantDashboardPage() {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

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
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.schoolName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.batchName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.resellerName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStage = stageFilter === "all" || o.stage === stageFilter;
    const matchesPriority = priorityFilter === "all" || o.priority === priorityFilter;
    return matchesSearch && matchesStage && matchesPriority;
  });

  const getStageBadge = (stage) => {
    switch (stage) {
      case "incoming":
        return <StatusChip status="pending" label="Incoming Order" />;
      case "prepress_review":
        return <StatusChip status="in_review" label="Pre-press Review" />;
      case "clarification":
        return <StatusChip status="rejected" label="Clarification Hold" />;
      case "accepted_queued":
        return <StatusChip status="active" label="Accepted & Queued" />;
      case "printing":
        return <StatusChip status="active" label="Printing on Floor" />;
      case "qc_pending":
        return <StatusChip status="in_review" label="QC Pending" />;
      case "packing_ready":
        return <StatusChip status="pending" label="Ready for Packing" />;
      case "dispatched":
        return <StatusChip status="approved" label="Dispatched (Air)" />;
      case "delivered":
        return <StatusChip status="approved" label="Delivered" />;
      default:
        return <StatusChip status="neutral" label={stage} />;
    }
  };

  return (
    <AppShell currentRole="plant">
      <PageContainer
        title="Manufacturing Floor Operations"
        subtitle="ID Cardo Central Print Facility (NCR-NOIDA-01) • Pre-press validation, industrial press queue, and QC packaging"
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/plant/queue"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <Layers className="w-3.5 h-3.5 text-slate-500" />
              <span>Production Queue</span>
            </Link>
            <Link
              href="/plant/reports"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 shadow-sm transition-colors"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Plant Telemetry</span>
            </Link>
          </div>
        }
      >
        {loading ? (
          <div className="p-10 text-center text-xs text-slate-600 bg-white/80 rounded-2xl border border-[#E5B49A]/75">
            Loading manufacturing floor telemetry...
          </div>
        ) : (
          <BentoDashboardTemplate
            banner={<NextActionBanner role="plant" />}
            kpis={[
              {
                category: "Pre-Press",
                title: "Incoming & Preflight",
                metricLabel: "Awaiting 300 DPI check",
                value: `${stats?.incomingCount ?? 2} Orders`,
                delta: "Ready for review",
                tone: "blue",
                icon: IdentificationCardIcon,
                iconSize: 32,
                href: "/plant/prepress",
              },
              {
                category: "Press Lines",
                title: "Printing Floor",
                metricLabel: "Lines #1 & #2 running",
                value: `${stats?.queuedCount ?? 2} Orders`,
                delta: `${stats?.utilizationPercent || 74}% floor load`,
                tone: "emerald",
                icon: FactoryIcon,
                iconSize: 32,
                href: "/plant/queue",
              },
              {
                category: "Assurance",
                title: "QC & Packaging",
                metricLabel: "Yield & barcode scan",
                value: `${stats?.qcPendingCount ?? 2} Orders`,
                delta: `${stats?.firstPassYield || "99.4%"} first-pass`,
                tone: "amber",
                icon: SealCheckIcon,
                iconSize: 32,
                href: "/plant/qc",
              },
              {
                category: "Logistics",
                title: "Dispatched (BlueDart)",
                metricLabel: "Express Air Manifest",
                value: `${stats?.dispatchedCount ?? 2} Orders`,
                delta: "On-schedule AWB",
                tone: "violet",
                icon: TruckIcon,
                iconSize: 28,
                href: "/plant/dispatch",
              },
            ]}
            performance={{
              title: "Shift Production Performance",
              defaultPeriod: "Today",
              periods: {
                Today: {
                  metrics: [
                    { value: String(orders.length), label: "Active Jobs", trend: "NCR-NOIDA-01", trendTone: "emerald" },
                    { value: stats?.firstPassYield || "99.4%", label: "First-Pass Yield", trend: "+0.4 pts", trendTone: "emerald" },
                    { value: `${stats?.utilizationPercent || 74}%`, label: "Press Floor Load", trend: "4 Dye-Sub lines", trendTone: "blue" },
                  ],
                  progressLabel: "Daily Shift Output Target",
                  progressPercent: stats?.utilizationPercent || 74,
                },
                "This Week": {
                  metrics: [
                    { value: "14,200", label: "Cards Printed", trend: "+8.2% WoW", trendTone: "emerald" },
                    { value: "99.2%", label: "QC Pass Rate", trend: "+0.3 pts", trendTone: "emerald" },
                    { value: "1", label: "Clarification Hold", trend: "Reseller action", trendTone: "amber" },
                  ],
                  progressLabel: "Weekly Capacity Target",
                  progressPercent: 86,
                },
                "This Month": {
                  metrics: [
                    { value: "58,400", label: "Cards Dispatched", trend: "+11.4% MoM", trendTone: "emerald" },
                    { value: "99.5%", label: "On-Time AWB", trend: "BlueDart Air", trendTone: "emerald" },
                    { value: "25,000/d", label: "Peak Capacity", trend: "4 Lines", trendTone: "blue" },
                  ],
                  progressLabel: "Monthly Plant SLA",
                  progressPercent: 92,
                },
              },
              activities: orders.slice(0, 3).map((ord) => ({
                text: `${ord.id}: ${ord.schoolName} (${ord.totalQuantity} cards)`,
                badge: ord.stage.replace("_", " ").toUpperCase(),
                tone:
                  ord.stage === "clarification"
                    ? "rose"
                    : ord.stage === "dispatched" || ord.stage === "delivered"
                    ? "emerald"
                    : "blue",
              })),
              secondaryAction: {
                label: "Pre-Press Queue",
                href: "/plant/prepress",
              },
              primaryAction: {
                label: "Dispatch & Manifest",
                href: "/plant/dispatch",
              },
            }}
            allocation={{
              title: "Press Line Capacity Allocation",
              tone: "emerald",
              periods: {
                week: { percent: stats?.utilizationPercent || 74, delta: "+5.8% vs shift plan", footerValue: "4 Press Lines Active" },
                month: { percent: 84, delta: "+6.2% vs prior month", footerValue: "58,400 cards printed" },
                year: { percent: 91, delta: "+4.1% annual utilization", footerValue: "Peak 25k Cards/Day" },
              },
              footerLabel: "Facility",
              avatars: ["AV", "P1", "QC"],
              membersLabel: "NCR-NOIDA-01 Crew",
            }}
            breakdown={{
              title: "Manufacturing Stage Flow",
              periods: {
                week: {
                  centerLabel: "Orders",
                  centerValue: String(orders.length),
                  segments: [
                    { label: "Printing & Queued", displayValue: String(stats?.queuedCount ?? 2), share: "42%", rawValue: 42, tone: "emerald" },
                    { label: "Pre-Press & QC", displayValue: String((stats?.incomingCount ?? 2) + (stats?.qcPendingCount ?? 2)), share: "38%", rawValue: 38, tone: "blue" },
                    { label: "Packing & Dispatch", displayValue: String(stats?.dispatchedCount ?? 2), share: "20%", rawValue: 20, tone: "amber" },
                  ],
                },
                month: {
                  centerLabel: "Yield",
                  centerValue: "99.4%",
                  segments: [
                    { label: "First-Pass Approved", displayValue: "94%", share: "94%", rawValue: 94, tone: "emerald" },
                    { label: "Re-Calibration Hold", displayValue: "4%", share: "4%", rawValue: 4, tone: "blue" },
                    { label: "Clarification", displayValue: "2%", share: "2%", rawValue: 2, tone: "amber" },
                  ],
                },
                year: {
                  centerLabel: "Annual",
                  centerValue: "2.4M",
                  segments: [
                    { label: "Standard CR80 PVC", displayValue: "68%", share: "68%", rawValue: 68, tone: "emerald" },
                    { label: "Smart / NFC RFID", displayValue: "22%", share: "22%", rawValue: 22, tone: "blue" },
                    { label: "Holographic Security", displayValue: "10%", share: "10%", rawValue: 10, tone: "violet" },
                  ],
                },
              },
            }}
            queue={{
              title: "Incoming Approved Production Orders",
              recordLabel: "orders",
              searchPlaceholder: "Search Order ID, school, batch, or reseller...",
              primaryAction: {
                label: "Open Production Queue",
                href: "/plant/queue",
              },
              secondaryHref: "/plant/history",
              secondaryLabel: "Production History",
              columns: ["Order ID", "School & Batch", "Card Spec", "Stage Progress", "Priority", "Quantity", "State"],
              statusOptions: [
                { value: "printing", label: "Printing / Queued" },
                { value: "prepress", label: "Incoming / Pre-Press" },
                { value: "qc", label: "QC / Packing" },
                { value: "clarification", label: "Clarification Hold" },
                { value: "dispatched", label: "Dispatched / Delivered" },
              ],
              rows: orders.map((ord) => {
                const statusKey =
                  ord.stage === "clarification"
                    ? "clarification"
                    : ord.stage === "incoming" || ord.stage === "prepress_review"
                    ? "prepress"
                    : ord.stage === "qc_pending" || ord.stage === "packing_ready"
                    ? "qc"
                    : ord.stage === "dispatched" || ord.stage === "delivered"
                    ? "dispatched"
                    : "printing";
                const progressMap = {
                  incoming: 15,
                  prepress_review: 30,
                  clarification: 25,
                  accepted_queued: 45,
                  printing: 65,
                  qc_pending: 78,
                  packing_ready: 88,
                  dispatched: 96,
                  delivered: 100,
                };
                const routeHref =
                  ord.stage === "clarification"
                    ? `/plant/orders/${ord.id}/clarification`
                    : ord.stage === "incoming" || ord.stage === "prepress_review"
                    ? `/plant/orders/${ord.id}/prepress`
                    : ord.stage === "qc_pending"
                    ? `/plant/orders/${ord.id}/qc`
                    : ord.stage === "packing_ready"
                    ? `/plant/orders/${ord.id}/packing`
                    : `/plant/jobs/${ord.id}`;

                return {
                  id: ord.id,
                  code: ord.id,
                  subCode: `Recv ${ord.receivedAt}`,
                  entity: ord.schoolName,
                  entitySub: `${ord.batchName} (${ord.resellerName})`,
                  avatar: ord.schoolName.slice(0, 2).toUpperCase(),
                  scope: ord.cardType,
                  scopeSub: ord.templateName,
                  stage: ord.stage.replace(/_/g, " "),
                  progress: progressMap[ord.stage] || 50,
                  stageTone: statusKey === "clarification" ? "rose" : statusKey === "dispatched" ? "emerald" : "blue",
                  tag: ord.priority === "urgent" ? "Urgent" : "Standard",
                  tagTone: ord.priority === "urgent" ? "rose" : "slate",
                  metric: `${ord.totalQuantity} Cards`,
                  statusKey,
                  statusLabel: ord.stage.replace(/_/g, " "),
                  statusTone:
                    statusKey === "clarification"
                      ? "rose"
                      : statusKey === "dispatched"
                      ? "emerald"
                      : statusKey === "qc" || statusKey === "prepress"
                      ? "amber"
                      : "blue",
                  statusSub: ord.assignedLine || "NCR-NOIDA-01",
                  href: routeHref,
                };
              }),
            }}
          />
        )}
      </PageContainer>
    </AppShell>
  );
}

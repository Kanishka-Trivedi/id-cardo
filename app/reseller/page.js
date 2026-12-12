"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import Button from "@/components/ui/Button";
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
import resellerService from "@/services/resellerService";
import { Palette, Layers, ChevronRight, AlertCircle } from "@/components/ui/icons";

export default function ResellerOverviewPage() {
  const [stats, setStats] = useState(null);
  const [schools, setSchools] = useState([]);
  const [batches, setBatches] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reports, setReports] = useState(null);
  const [quotes, setQuotes] = useState([]);
  const [corrections, setCorrections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      resellerService.getOverviewStats(),
      resellerService.getAssignedSchools(),
      resellerService.getBatches(),
      resellerService.getOrders(),
      resellerService.getReports(),
      resellerService.getQuotes(),
      resellerService.getProposedCorrections(),
    ]).then(([st, sc, bt, ord, rpt, qts, corr]) => {
      setStats(st);
      setSchools(sc);
      setBatches(bt);
      setOrders(ord);
      setReports(rpt);
      setQuotes(qts);
      setCorrections(corr);
      setIsLoading(false);
    });
  }, []);

  if (isLoading) {
    return (
      <AppShell role="reseller">
        <PageContainer title="Reseller Operations">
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

  const clarificationOrder = orders.find((o) => o.stage === "clarification");
  const approvedBatches = batches.filter((b) => b.status === "proof_approved");
  const pendingProofBatches = batches.filter((b) => b.status !== "proof_approved");
  const pendingQuotes = quotes.filter((q) => q.status === "sent_to_school");
  const pendingCorrections = corrections.filter(
    (c) => c.status === "pending_school_approval"
  );

  const kpiItems = [
    {
      label: "Assigned Schools",
      value: String(stats?.assignedSchools || schools.length),
      meta: `${stats?.capacityUsedPercent ?? 68}% territory capacity utilized`,
      tone: "muted",
      href: "/reseller/schools",
    },
    {
      label: "Active Batches & Proofs",
      value: String(batches.length),
      meta: `${approvedBatches.length} proof approved · ${pendingProofBatches.length} awaiting school`,
      tone: pendingProofBatches.length > 0 ? "warning" : "success",
      href: "/reseller/batches",
    },
    {
      label: "Manufacturing Orders",
      value: String(orders.length),
      meta: `${stats?.cardsProduced?.toLocaleString("en-IN") || "18,450"} cards produced YTD`,
      tone: "success",
      href: "/reseller/orders",
    },
    {
      label: "Revenue Settled YTD",
      value: stats?.revenueSettled || "₹4,15,125",
      meta: `${reports?.pendingSettlement || "₹38,250"} pending settlement`,
      tone: "muted",
      href: "/reseller/reports",
    },
  ];

  const monthlyProd = reports?.monthlyProduction || [];
  const monthlyBarPeriods = {
    "6M": monthlyProd.map((m) => ({
      label: m.month,
      shortLabel: m.month.split(" ")[0],
      value: m.cards,
      tooltip: `${m.cards.toLocaleString("en-IN")} cards · Margin ${m.margin}`,
      color: "#14b8a6",
    })),
    "3M": monthlyProd.slice(-3).map((m) => ({
      label: m.month,
      shortLabel: m.month.split(" ")[0],
      value: m.cards,
      tooltip: `${m.cards.toLocaleString("en-IN")} cards · Margin ${m.margin}`,
      color: "#594c5b",
    })),
  };

  const batchStatusSegments = [
    {
      label: "Proof Approved",
      shortLabel: "Approved",
      value: approvedBatches.length,
      displayValue: `${approvedBatches.length} batches`,
      color: "#14b8a6",
    },
    {
      label: "Pending School Proof",
      shortLabel: "Pending",
      value: pendingProofBatches.length,
      displayValue: `${pendingProofBatches.length} batches`,
      color: "#f5a524",
    },
    {
      label: "Orders Dispatched",
      shortLabel: "Shipped",
      value: orders.filter((o) => o.status === "dispatched" || o.status === "delivered").length,
      displayValue: `${orders.length} orders`,
      color: "#594c5b",
    },
  ];

  const schoolVolumeRows = schools.slice(0, 4).map((s) => ({
    label: s.name,
    value: s.totalStudents || 0,
    displayValue: `${(s.totalStudents || 0).toLocaleString("en-IN")} students`,
    color: s.activeSharingGrants > 0 ? "#14b8a6" : "#f5a524",
  }));

  const resellerAlerts = [
    ...(clarificationOrder
      ? [
          {
            id: clarificationOrder.id,
            level: "danger",
            title: `Pre-press clarification on ${clarificationOrder.id}`,
            description: `${clarificationOrder.schoolName} · Immediate artwork adjustment required`,
            time: "Urgent",
            href: `/reseller/orders/${clarificationOrder.id}`,
          },
        ]
      : []),
    ...pendingProofBatches.map((b) => ({
      id: b.id,
      level: "warning",
      title: `Awaiting school proof sign-off: ${b.batchName}`,
      description: `${b.schoolName} · ${b.cardCount} cards`,
      time: b.generatedAt,
      href: `/reseller/batches/${b.id}/proof`,
    })),
    ...pendingCorrections.map((c) => ({
      id: c.id,
      level: "warning",
      title: `Proposed correction pending approval: ${c.studentName}`,
      description: `${c.schoolName} · ${c.field}: ${c.originalValue} → ${c.proposedValue}`,
      time: c.proposedAt,
      href: "/reseller/corrections",
    })),
  ];

  const resellerTasks = [
    ...pendingQuotes.map((q) => ({
      id: q.id,
      title: `Follow up quote ${q.id} (${q.schoolName})`,
      meta: `${q.title} · ${q.grandTotal} (Valid till ${q.validTill})`,
      href: "/reseller/quotes",
      actionLabel: "Quotes",
    })),
    ...pendingProofBatches.map((b) => ({
      id: `task-${b.id}`,
      title: `Inspect watermarked proof ${b.id}`,
      meta: `${b.schoolName} · ${b.templateName}`,
      href: `/reseller/batches/${b.id}/proof`,
      actionLabel: "Inspect Proof",
    })),
    ...orders
      .filter((o) => o.status !== "delivered")
      .map((o) => ({
        id: `track-${o.id}`,
        title: `Track shipment ${o.id} (${o.carrier})`,
        meta: `${o.schoolName} · AWB ${o.trackingAwb} · ETA ${o.estimatedDelivery}`,
        href: "/reseller/tracking",
        actionLabel: "Track",
      })),
  ];

  const resellerEvents = [
    ...orders.map((o) => ({
      id: `ord-${o.id}`,
      actor: `Order ${o.id}`,
      details: `${o.batchName} (${o.quantity} cards) — ${o.status}`,
      time: o.dispatchedDate || "Recent",
      category: o.carrier,
      level: o.status === "delivered" ? "success" : "warning",
    })),
    ...batches.map((b) => ({
      id: `bat-${b.id}`,
      actor: `Batch ${b.id}`,
      details: b.schoolApprovedAt
        ? `School sign-off received: ${b.schoolApprovedAt}`
        : `Watermarked proof generated for ${b.schoolName}`,
      time: b.generatedAt,
      category: "proof",
      level: b.status === "proof_approved" ? "success" : "neutral",
    })),
  ];

  return (
    <AppShell role="reseller">
      <PageContainer
        title="Reseller Operations"
        subtitle={stats?.territory || "Delhi Central & South PINs"}
        actions={
          <div className="flex items-center gap-2">
            <Link href="/reseller/templates">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Palette className="w-3.5 h-3.5" />}
              >
                Template Studio
              </Button>
            </Link>
            <Link href="/reseller/batches/new">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Layers className="w-3.5 h-3.5" />}
              >
                New Batch
              </Button>
            </Link>
          </div>
        }
      >
        <div className="space-y-5">
          {clarificationOrder && (
            <div className="px-4 py-2.5 bg-[var(--shell-panel)] border border-[var(--shell-line)] rounded-[var(--radius-item)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[var(--foreground)]">
                <AlertCircle className="w-4 h-4 text-[var(--destructive)] shrink-0" />
                <span>
                  Pre-press clarification required on {clarificationOrder.id} ({clarificationOrder.schoolName})
                </span>
              </div>
              <Link
                href={`/reseller/orders/${clarificationOrder.id}`}
                className="font-medium text-[var(--foreground)] hover:underline shrink-0"
              >
                Resolve →
              </Link>
            </div>
          )}

          {/* KPI Summary Cards */}
          <KpiMetricGrid items={kpiItems} ariaLabel="Reseller performance metrics" />

          {/* Analytics & Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-5">
              <VerticalBarChart
                title="Monthly Card Production"
                subtitle="Cards manufactured & partner margin"
                periods={monthlyBarPeriods}
                barColor="#14b8a6"
                valueFormatter={(v) => v.toLocaleString("en-IN")}
              />
            </div>
            <div className="lg:col-span-4">
              <DonutStatusChart
                title="Batch & Order Pipeline"
                subtitle="Proof approvals vs dispatched orders"
                centerLabel="Batches"
                centerValue={String(batches.length)}
                segments={batchStatusSegments}
                footerLink={{
                  note: "Watermarked proof sign-off",
                  label: "All batches",
                  href: "/reseller/batches",
                }}
              />
            </div>
            <div className="lg:col-span-3">
              <HorizontalBarChart
                title="Client School Volume"
                subtitle="Student roster across assigned campuses"
                rows={schoolVolumeRows}
                footerLink={{
                  note: `${schools.length} schools allocated`,
                  label: "Portfolio",
                  href: "/reseller/schools",
                }}
              />
            </div>
          </div>

          {/* Card Batches & Proof Approvals */}
          <section className="bg-[var(--shell-panel)] border border-[var(--shell-line)] rounded-[var(--radius-inset)] overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--shell-line)] flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--foreground)]">
                Batches & Proof Approvals
              </h2>
              <Link
                href="/reseller/batches"
                className="text-xs font-medium text-[var(--foreground)] hover:underline"
              >
                All batches →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--shell-line)] text-[11px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
                    <th className="px-4 py-2.5">Batch</th>
                    <th className="px-4 py-2.5">School</th>
                    <th className="px-4 py-2.5">Cards</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5 w-24 text-right">Proof</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--shell-line)] text-xs">
                  {batches.map((batch) => {
                    const isApproved = batch.status === "proof_approved";
                    return (
                      <tr
                        key={batch.id}
                        className="hover:bg-[var(--shell-tint)] transition-colors"
                      >
                        <td className="px-4 py-3 font-medium text-[var(--foreground)]">
                          {batch.batchName}
                        </td>
                        <td className="px-4 py-3 text-[var(--muted-foreground)]">
                          {batch.schoolName}
                        </td>
                        <td className="px-4 py-3 font-medium text-[var(--foreground)] tabular-nums">
                          {batch.cardCount}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 font-medium ${
                              isApproved ? "text-[var(--success)]" : "text-[var(--brand-text)]"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isApproved ? "bg-[var(--success)]" : "bg-[var(--warning)]"
                              }`}
                            />
                            <span>
                              {isApproved ? "Approved" : "Pending Proof"}
                            </span>
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <Link
                            href={`/reseller/batches/${batch.id}/proof`}
                            className="inline-flex items-center gap-1 font-medium text-[var(--foreground)] hover:underline"
                          >
                            <span>Inspect</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Alerts + Pending Tasks */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <AlertsNotificationsPanel
              title="Notifications & Clarifications"
              items={resellerAlerts}
              viewAllHref="/reseller/corrections"
              viewAllLabel="Corrections"
            />
            <PendingTasksPanel
              title="Quotes, Proofs & Tracking Actions"
              tasks={resellerTasks}
            />
          </div>

          {/* Assigned Client Schools & Activity Feed */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="bg-[var(--shell-panel)] border border-[var(--shell-line)] rounded-[var(--radius-inset)] p-4 sm:p-5 space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
                  Assigned Client Schools
                </h2>
                <Link
                  href="/reseller/schools"
                  className="text-xs font-medium text-[var(--foreground)] hover:underline"
                >
                  All schools →
                </Link>
              </div>
              <div className="divide-y divide-[var(--shell-line)]">
                {schools.map((school) => (
                  <Link
                    key={school.id}
                    href={`/reseller/schools/${school.id}`}
                    className="py-2.5 flex items-center justify-between gap-4 text-xs hover:bg-[var(--shell-tint)] -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <div>
                      <span className="font-medium text-[var(--foreground)]">
                        {school.name}
                      </span>
                      <span className="text-[var(--muted-foreground)] ml-2">
                        PIN {school.pinCode} · {school.totalStudents} students
                      </span>
                    </div>
                    <span className="text-[11px] text-[var(--muted-foreground)] shrink-0">
                      {school.activeSharingGrants} active grant
                    </span>
                  </Link>
                ))}
              </div>
            </section>

            <ActivityFeedPanel
              title="Recent Order & Batch Updates"
              events={resellerEvents}
              viewAllHref="/reseller/reports"
              viewAllLabel="Revenue reports"
            />
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}

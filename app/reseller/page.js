"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import BentoDashboardTemplate from "@/components/dashboard/BentoDashboardTemplate";
import NextActionBanner from "@/components/guided/NextActionBanner";
import resellerService from "@/services/resellerService";
import {
  Palette,
  Layers,
} from "lucide-react";
import {
  BriefcaseIcon,
  IdentificationCardIcon,
  FactoryIcon,
  MoneyIcon,
} from "@phosphor-icons/react";

export default function ResellerOverviewPage() {
  const [stats, setStats] = useState(null);
  const [schools, setSchools] = useState([]);
  const [batches, setBatches] = useState([]);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      resellerService.getOverviewStats(),
      resellerService.getAssignedSchools(),
      resellerService.getBatches(),
      resellerService.getOrders(),
    ]).then(([st, sc, bt, ord]) => {
      setStats(st);
      setSchools(sc);
      setBatches(bt);
      setOrders(ord);
      setIsLoading(false);
    });
  }, []);

  if (isLoading) {
    return (
      <AppShell role="reseller">
        <PageContainer title="Reseller Overview">
          <div className="p-8 text-center text-xs text-slate-500">
            Loading reseller operations telemetry...
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell role="reseller">
      <PageContainer
        title="Reseller Partner Command Center"
        subtitle="Manage assigned client schools across your exclusive territory, design card templates, generate production batches, and track manufacturing orders."
        badge={<RoleBadge role="reseller" />}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/reseller/templates"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 shadow-xs"
            >
              <Palette className="w-3.5 h-3.5 text-amber-600" />
              <span>Template Studio</span>
            </Link>
            <Link
              href="/reseller/batches/new"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-xs transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>+ New Batch Wizard</span>
            </Link>
          </div>
        }
      >
        <BentoDashboardTemplate
          banner={
            <div className="space-y-4">
              <NextActionBanner role="reseller" />
              <div className="p-4 bg-[#FAF6F0] border border-[#E6DACB] rounded-2xl shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    DEL
                  </div>
                  <div>
                    <span className="font-bold text-amber-900 uppercase tracking-wider text-[11px] block">
                      Exclusive Territory Allocation
                    </span>
                    <span className="text-slate-700">
                      {stats?.territory} • Reseller ID: <strong className="text-slate-950">ICR-RS-000001</strong>
                    </span>
                  </div>
                </div>
                <StatusChip status="active" label="Territory Active (Primary)" />
              </div>
            </div>
          }
          kpis={[
            {
              category: "Portfolio",
              title: "Assigned Schools",
              metricLabel: "Delhi PIN territory",
              value: `${stats?.assignedSchools || schools.length}`,
              delta: "Exclusive partner",
              tone: "amber",
              icon: BriefcaseIcon,
              iconSize: 32,
              href: "/reseller/schools",
            },
            {
              category: "Design & Proofs",
              title: "Active Batches",
              metricLabel: "In design & proof review",
              value: `${stats?.activeBatches || batches.length}`,
              delta: `${batches.filter((b) => b.status === "proof_approved").length} approved`,
              tone: "violet",
              icon: IdentificationCardIcon,
              iconSize: 32,
              href: "/reseller/batches",
            },
            {
              category: "Fulfillment",
              title: "Live Plant Orders",
              metricLabel: "Printing / express transit",
              value: `${stats?.liveOrders || orders.length}`,
              delta: "BlueDart active",
              tone: "blue",
              icon: FactoryIcon,
              iconSize: 32,
              href: "/reseller/tracking",
            },
            {
              category: "Settlements",
              title: "Settled Revenue YTD",
              metricLabel: "Direct settlement payout",
              value: stats?.revenueSettled || "₹4,82,000",
              delta: "+11.4% QoQ",
              tone: "emerald",
              icon: MoneyIcon,
              iconSize: 32,
              href: "/reseller/quotes",
            },
          ]}
          performance={{
            title: "Partner Fulfillment Performance",
            defaultPeriod: "Today",
            periods: {
              Today: {
                metrics: [
                  { value: String(schools.length), label: "Territory Schools", trend: "PIN 110001-25", trendTone: "emerald" },
                  { value: String(batches.length), label: "Active Card Batches", trend: "Proof stage", trendTone: "amber" },
                  { value: String(orders.length), label: "In Production", trend: "NCR-NOIDA-01", trendTone: "blue" },
                ],
                progressLabel: "Proof-to-Plant Conversion",
                progressPercent: 82,
              },
              "This Week": {
                metrics: [
                  { value: "4", label: "Proofs Generated", trend: "+2 vs last wk", trendTone: "emerald" },
                  { value: "96%", label: "DPI Preflight Pass", trend: "300 DPI clean", trendTone: "emerald" },
                  { value: "1", label: "Pending Principal Freeze", trend: "DPS R.K. Puram", trendTone: "amber" },
                ],
                progressLabel: "Weekly Dispatch SLA",
                progressPercent: 89,
              },
              "This Month": {
                metrics: [
                  { value: "4,850", label: "Cards Dispatched", trend: "+14.5% MoM", trendTone: "emerald" },
                  { value: "99.1%", label: "Delivery Accuracy", trend: "BlueDart Air", trendTone: "emerald" },
                  { value: stats?.revenueSettled || "₹4,82,000", label: "Cleared Payouts", trend: "Settled", trendTone: "emerald" },
                ],
                progressLabel: "Monthly Territory Target",
                progressPercent: 93,
              },
            },
            activities: batches.slice(0, 3).map((b) => ({
              text: `${b.batchName} (${b.schoolName}) — ${b.cardCount} cards`,
              badge: b.status === "proof_approved" ? "Approved" : "Review",
              tone: b.status === "proof_approved" ? "emerald" : "amber",
            })),
            secondaryAction: {
              label: "View Client Schools",
              href: "/reseller/schools",
            },
            primaryAction: {
              label: "Launch Batch Wizard",
              href: "/reseller/batches/new",
            },
          }}
          allocation={{
            title: "Territory School Coverage",
            tone: "emerald",
            periods: {
              week: { percent: 88, delta: "+4.2% active grants", footerValue: `${schools.length} Assigned Schools` },
              month: { percent: 92, delta: "+7.5% batch readiness", footerValue: `${batches.length} Active Batches` },
              year: { percent: 96, delta: "Exclusive PIN Zone", footerValue: "PINs 110001 - 110025" },
            },
            footerLabel: "Partner Portfolio",
            avatars: ["RS", "DP", "AX"],
            membersLabel: "Apex ID Team",
          }}
          breakdown={{
            title: "Batch Pipeline Breakdown",
            periods: {
              week: {
                centerLabel: "Batches",
                centerValue: String(batches.length),
                segments: [
                  { label: "School Approved", displayValue: String(batches.filter((b) => b.status === "proof_approved").length), share: "50%", rawValue: Math.max(1, batches.filter((b) => b.status === "proof_approved").length), tone: "emerald" },
                  { label: "Proof Review Pending", displayValue: String(batches.filter((b) => b.status !== "proof_approved").length), share: "35%", rawValue: Math.max(1, batches.filter((b) => b.status !== "proof_approved").length), tone: "amber" },
                  { label: "Live Plant Orders", displayValue: String(orders.length), share: "15%", rawValue: Math.max(1, orders.length), tone: "blue" },
                ],
              },
              month: {
                centerLabel: "Orders",
                centerValue: String(orders.length),
                segments: [
                  { label: "Approved & Frozen", displayValue: "62%", share: "62%", rawValue: 62, tone: "emerald" },
                  { label: "Under Design", displayValue: "24%", share: "24%", rawValue: 24, tone: "blue" },
                  { label: "Corrections", displayValue: "14%", share: "14%", rawValue: 14, tone: "amber" },
                ],
              },
              year: {
                centerLabel: "Payouts",
                centerValue: "98%",
                segments: [
                  { label: "Fresh Academic Batches", displayValue: "78%", share: "78%", rawValue: 78, tone: "emerald" },
                  { label: "Lost Card Reprints", displayValue: "14%", share: "14%", rawValue: 14, tone: "blue" },
                  { label: "Staff / Faculty IDs", displayValue: "8%", share: "8%", rawValue: 8, tone: "violet" },
                ],
              },
            },
          }}
          queue={{
            title: "Assigned Schools & Active Batches Queue",
            recordLabel: "items",
            searchPlaceholder: "Search school, UDISE, batch name...",
            primaryAction: {
              label: "New Batch Wizard",
              href: "/reseller/batches/new",
            },
            secondaryHref: "/reseller/batches",
            secondaryLabel: "All Batches",
            columns: ["Batch / ID", "School Institution", "Territory PIN", "Stage", "Data Grant", "Volume", "Status"],
            statusOptions: [
              { value: "approved", label: "School Approved" },
              { value: "pending", label: "Proof Pending" },
            ],
            rows: [
              ...batches.map((batch) => {
                const isApproved = batch.status === "proof_approved";
                return {
                  id: batch.id,
                  code: batch.id,
                  subCode: "Batch Proof",
                  entity: batch.batchName,
                  entitySub: batch.schoolName,
                  avatar: batch.schoolName.slice(0, 2).toUpperCase(),
                  scope: "Delhi Territory",
                  scopeSub: "CR80 PVC",
                  stage: isApproved ? "Print Frozen" : "Proof Sign-off",
                  progress: isApproved ? 100 : 65,
                  stageTone: isApproved ? "emerald" : "amber",
                  tag: "Batch",
                  tagTone: "violet",
                  metric: `${batch.cardCount} Cards`,
                  statusKey: isApproved ? "approved" : "pending",
                  statusLabel: isApproved ? "Approved" : "Pending Proof",
                  statusTone: isApproved ? "emerald" : "amber",
                  statusSub: "Inspect Proof",
                  href: `/reseller/batches/${batch.id}/proof`,
                };
              }),
              ...schools.map((school) => ({
                id: school.id,
                code: school.id,
                subCode: `UDISE ${school.udiseNumber}`,
                entity: school.name,
                entitySub: `PIN ${school.pinCode}`,
                avatar: school.name.slice(0, 2).toUpperCase(),
                scope: `PIN ${school.pinCode}`,
                scopeSub: `${school.activeSharingGrants} active grant(s)`,
                stage: "Grant Active",
                progress: 85,
                stageTone: "blue",
                tag: "Client School",
                tagTone: "amber",
                metric: `${school.totalStudents} Students`,
                statusKey: "approved",
                statusLabel: "Active Partner",
                statusTone: "emerald",
                statusSub: "Shared Roster",
                href: `/reseller/schools/${school.id}`,
              })),
            ],
          }}
        />
      </PageContainer>
    </AppShell>
  );
}

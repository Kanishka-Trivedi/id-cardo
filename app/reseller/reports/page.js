"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import Button from "@/components/ui/Button";
import StatusChip from "@/components/ui/StatusChip";
import resellerService from "@/services/resellerService";
import {
  BarChart3,
  Download,
  Calendar,
  Building2,
  DollarSign,
  TrendingUp,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  FileSpreadsheet,
  Layers,
} from "@/components/ui/icons";

export default function ResellerReportsPage() {
  const [reports, setReports] = useState(null);
  const [schools, setSchools] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exportFeedback, setExportFeedback] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [rData, sData, pData] = await Promise.all([
          resellerService.getReports(),
          resellerService.getAssignedSchools(),
          resellerService.getProfile(),
        ]);
        setReports(rData);
        setSchools(sData);
        setProfile(pData);
      } catch (err) {
        console.error("Failed to load reports:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleExport = (format) => {
    setExportFeedback(`Exported commercial settlement statement in ${format} format.`);
    setTimeout(() => setExportFeedback(null), 4000);
  };

  if (loading) {
    return (
      <AppShell role="reseller">
        <PageContainer title="Loading Business Telematics...">
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">Loading margin analytics...</div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell role="reseller">
      <PageContainer
        title="Revenue & Settlement Analytics"
        subtitle="Business performance, value-added accessory margins, and institutional volume reconciliation (FY 2026-27)"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<FileSpreadsheet className="w-3.5 h-3.5" />}
              onClick={() => handleExport("CSV")}
            >
              Export CSV
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Download className="w-3.5 h-3.5" />}
              onClick={() => handleExport("PDF")}
            >
              Export PDF
            </Button>
          </div>
        }
      >
        {/* Export Feedback Alert */}
        {exportFeedback && (
          <div className="p-3.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-xl flex items-center gap-2 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{exportFeedback}</span>
          </div>
        )}

        {/* Financial KPI Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
            <div className="text-[11px] font-medium text-[var(--text-muted)]">Cards Produced YTD</div>
            <div className="text-xl font-semibold text-[var(--text-primary)] mt-1 tabular-nums">
              {reports?.totalCardsProducedYTD?.toLocaleString("en-IN") || "18,450"}
            </div>
            <div className="text-[11px] text-emerald-700 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>+18% vs Last Academic Year</span>
            </div>
          </div>

          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
            <div className="text-[11px] font-medium text-[var(--text-muted)]">Active Client Schools</div>
            <div className="text-xl font-semibold text-[var(--text-primary)] mt-1 tabular-nums">
              {schools.length} Schools
            </div>
            <div className="text-[11px] text-[var(--text-muted)] mt-1">Delhi Central & South Territory</div>
          </div>

          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
            <div className="text-[11px] font-medium text-[var(--text-muted)]">Settled Margins YTD</div>
            <div className="text-xl font-semibold text-[var(--text-primary)] mt-1 tabular-nums">
              {reports?.revenueSettledYTD || "₹4,15,125"}
            </div>
            <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1">Direct accessory billing</div>
          </div>

          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
            <div className="text-[11px] font-medium text-[var(--text-muted)]">Pending Settlement</div>
            <div className="text-xl font-semibold text-[var(--text-primary)] mt-1 tabular-nums">
              {reports?.pendingSettlement || "₹38,250"}
            </div>
            <div className="text-[11px] text-amber-700 dark:text-amber-400 mt-1">Scheduled payout: 05 Dec 2026</div>
          </div>
        </div>

        {/* Monthly Production Volume & Margins */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
          <div className="px-4 pt-4 pb-2 flex items-center justify-between">
            <div className="text-sm font-semibold text-[var(--text-primary)]">
              Monthly Production Volume & Value-Add Margins
            </div>
            <span className="text-[11px] text-[var(--text-muted)] font-medium">Academic Cycle 2026</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  <th className="py-2.5 px-4">Billing Month</th>
                  <th className="py-2.5 px-4">Cards Manufactured</th>
                  <th className="py-2.5 px-4">Base Card Volume (Direct Billed by ID Cardo)</th>
                  <th className="py-2.5 px-4">Reseller Accessory Margin (Lanyards / Holders)</th>
                  <th className="py-2.5 px-4 text-right">Settlement Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {reports?.monthlyProduction?.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[var(--bg-workspace)] transition-colors">
                    <td className="py-3 px-4 font-semibold text-[var(--text-primary)]">{row.month}</td>
                    <td className="py-3 px-4 font-bold text-[var(--text-primary)]">{row.cards.toLocaleString("en-IN")} Cards</td>
                    <td className="py-3 px-4 text-[var(--text-secondary)] tabular-nums">
                      ₹{(row.cards * 45).toLocaleString("en-IN")} (@ ₹45/card)
                    </td>
                    <td className="py-3 px-4 font-medium text-[var(--text-primary)] tabular-nums">{row.margin}</td>
                    <td className="py-3 px-4 text-right">
                      <StatusChip
                        status={idx < 5 ? "approved" : "pending"}
                        label={idx < 5 ? "Settled" : "Processing"}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* School-Wise Portfolio Breakdown & Bank Payout Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* School-wise Distribution */}
          <div className="md:col-span-2 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              School-Wise Volume & Value-Add Penetration
            </h2>

            <div className="space-y-3 text-xs">
              {schools.map((school) => (
                <div
                  key={school.id}
                  className="p-3 bg-[var(--bg-workspace)] rounded-lg border border-[var(--border-subtle)] flex items-center justify-between"
                >
                  <div>
                    <div className="font-medium text-[var(--text-primary)]">{school.name}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">UDISE: {school.udiseNumber} • {school.board}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-[var(--text-primary)] tabular-nums">{school.totalStudents} Enrolled</div>
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-400">94% Lanyard Attach Rate</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Settlement Account Card */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Settlement Bank Account
            </h2>

            <div className="p-3 bg-[var(--bg-workspace)] rounded-xl border border-[var(--border-subtle)] space-y-2 text-xs">
              <div>
                <div className="text-[var(--text-muted)] text-[10px]">Beneficiary Name:</div>
                <div className="font-semibold text-[var(--text-primary)]">{profile?.bankDetails?.accountName || "Apex ID Solutions Pvt Ltd"}</div>
              </div>
              <div>
                <div className="text-[var(--text-muted)] text-[10px]">Bank & Branch:</div>
                <div className="font-semibold text-[var(--text-primary)]">
                  {profile?.bankDetails?.bankName} ({profile?.bankDetails?.branch})
                </div>
              </div>
              <div>
                <div className="text-[var(--text-muted)] text-[10px]">Account Number:</div>
                <div className="tabular-nums text-[var(--text-primary)] font-bold">
                  {profile?.bankDetails?.accountNumber}
                </div>
              </div>
              <div>
                <div className="text-[var(--text-muted)] text-[10px]">RTGS / NEFT IFSC Code:</div>
                <div className="tabular-nums text-[var(--text-primary)] font-bold">
                  {profile?.bankDetails?.ifsc}
                </div>
              </div>
            </div>

            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Settlement Frequency: Weekly direct NEFT disbursements every Friday for verified school accessory quotes.
            </p>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}

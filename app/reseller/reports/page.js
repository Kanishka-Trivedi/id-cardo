"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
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
} from "lucide-react";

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
      <AppShell currentRole="reseller">
        <PageContainer title="Loading Business Telematics...">
          <div className="p-8 text-center text-xs text-slate-400">Loading margin analytics...</div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell currentRole="reseller">
      <PageContainer
        title="Revenue & Settlement Analytics"
        subtitle="Business performance, value-added accessory margins, and institutional volume reconciliation (FY 2026-27)"
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleExport("CSV")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={() => handleExport("PDF")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-amber-600 rounded-lg hover:bg-amber-700 shadow-sm transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Settlement Report</span>
            </button>
          </div>
        }
      >
        {/* Export Feedback Alert */}
        {exportFeedback && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-2 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{exportFeedback}</span>
          </div>
        )}

        {/* Financial KPI Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="text-[11px] font-semibold text-slate-500 uppercase">Cards Produced YTD</div>
            <div className="text-xl font-bold text-slate-900 mt-1">
              {reports?.totalCardsProducedYTD?.toLocaleString("en-IN") || "18,450"}
            </div>
            <div className="text-[10px] text-emerald-600 mt-0.5 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>+18% vs Last Academic Year</span>
            </div>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="text-[11px] font-semibold text-slate-500 uppercase">Active Client Schools</div>
            <div className="text-xl font-bold text-slate-900 mt-1">
              {schools.length} Schools
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">Delhi Central & South Territory</div>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="text-[11px] font-semibold text-amber-700 uppercase">Settled Margins YTD</div>
            <div className="text-xl font-bold text-amber-800 mt-1">
              {reports?.revenueSettledYTD || "₹4,15,125"}
            </div>
            <div className="text-[10px] text-amber-600 mt-0.5">Direct accessory billing (D3)</div>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="text-[11px] font-semibold text-indigo-700 uppercase">Pending Settlement</div>
            <div className="text-xl font-bold text-indigo-800 mt-1">
              {reports?.pendingSettlement || "₹38,250"}
            </div>
            <div className="text-[10px] text-indigo-600 mt-0.5">Scheduled payout: 05 Dec 2026</div>
          </div>
        </div>

        {/* Monthly Production Volume & Margins */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Monthly Production Volume & Value-Add Margins
            </div>
            <span className="text-[11px] text-slate-500 font-medium">Academic Cycle 2026</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                  <th className="py-3 px-4">Billing Month</th>
                  <th className="py-3 px-4">Cards Manufactured</th>
                  <th className="py-3 px-4">Base Card Volume (Direct Billed by ID Cardo)</th>
                  <th className="py-3 px-4">Reseller Accessory Margin (Lanyards / Holders)</th>
                  <th className="py-3 px-4 text-right">Settlement Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reports?.monthlyProduction?.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-900">{row.month}</td>
                    <td className="py-3 px-4 font-bold text-slate-800">{row.cards.toLocaleString("en-IN")} Cards</td>
                    <td className="py-3 px-4 text-slate-600 font-mono">
                      ₹{(row.cards * 45).toLocaleString("en-IN")} (@ ₹45/card)
                    </td>
                    <td className="py-3 px-4 font-bold text-amber-700 font-mono">{row.margin}</td>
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* School-wise Distribution */}
          <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl shadow-sm p-4 space-y-3">
            <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              School-Wise Volume & Value-Add Penetration
            </div>

            <div className="space-y-3 text-xs">
              {schools.map((school) => (
                <div
                  key={school.id}
                  className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between"
                >
                  <div>
                    <div className="font-semibold text-slate-900">{school.name}</div>
                    <div className="text-[11px] text-slate-500">UDISE: {school.udiseNumber} • {school.board}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-slate-800">{school.totalStudents} Enrolled</div>
                    <div className="text-[10px] text-emerald-700 font-medium">94% Lanyard Attach Rate</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Settlement Account Card */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 space-y-3">
            <div className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-amber-600" />
              <span>Settlement Bank Account</span>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div>
                <div className="text-slate-400 text-[10px]">Beneficiary Name:</div>
                <div className="font-semibold text-slate-800">{profile?.bankDetails?.accountName || "Apex ID Solutions Pvt Ltd"}</div>
              </div>
              <div>
                <div className="text-slate-400 text-[10px]">Bank & Branch:</div>
                <div className="font-semibold text-slate-800">
                  {profile?.bankDetails?.bankName} ({profile?.bankDetails?.branch})
                </div>
              </div>
              <div>
                <div className="text-slate-400 text-[10px]">Account Number:</div>
                <div className="font-mono text-slate-800 font-bold">
                  {profile?.bankDetails?.accountNumber}
                </div>
              </div>
              <div>
                <div className="text-slate-400 text-[10px]">RTGS / NEFT IFSC Code:</div>
                <div className="font-mono text-slate-800 font-bold">
                  {profile?.bankDetails?.ifsc}
                </div>
              </div>
            </div>

            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-900 leading-relaxed">
              <span className="font-semibold">Settlement Frequency:</span> Weekly direct NEFT disbursements on every Friday for verified school accessory quotes.
            </div>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}

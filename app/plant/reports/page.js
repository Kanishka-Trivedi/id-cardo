"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import manufacturerService from "@/services/manufacturerService";
import {
  BarChart3,
  Download,
  Calendar,
  Cpu,
  Layers,
  ShieldCheck,
  AlertTriangle,
  TrendingUp,
  CheckCircle2,
  FileSpreadsheet,
  Printer,
  Factory,
} from "lucide-react";

export default function ProductionReportsPage() {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exportNotice, setExportNotice] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await manufacturerService.getReports();
        setReports(data);
      } catch (err) {
        console.error("Failed to load reports:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleExport = (format) => {
    setExportNotice(`Exported Plant Quality & Yield Telemetry Report (${format}).`);
    setTimeout(() => setExportNotice(null), 3500);
  };

  if (loading) {
    return (
      <AppShell currentRole="plant">
        <PageContainer title="Loading Production Telemetry...">
          <div className="p-8 text-center text-xs text-slate-400">Loading plant analytics...</div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell currentRole="plant">
      <PageContainer
        title="Production Yield & Defect Telemetry"
        subtitle="Industrial performance metrics, first-pass yield (FPY), press line utilization, and defect Pareto analysis (Facility NCR-NOIDA-01)"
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 shadow-sm transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Audit Report</span>
            </button>
          </div>
        }
      >
        {/* Export Feedback Alert */}
        {exportNotice && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-2 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{exportNotice}</span>
          </div>
        )}

        {/* Industrial KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="text-[11px] font-semibold text-slate-500 uppercase">Cards Printed (Month)</div>
            <div className="text-xl font-bold text-slate-900 mt-1">
              {reports?.totalCardsPrintedMonth?.toLocaleString("en-IN") || "28,400"}
            </div>
            <div className="text-[10px] text-emerald-600 mt-0.5 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>+14% vs Previous Cycle</span>
            </div>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="text-[11px] font-semibold text-emerald-700 uppercase">First-Pass Yield (FPY)</div>
            <div className="text-xl font-bold text-emerald-800 mt-1">
              {reports?.firstPassYieldRate || "99.4%"}
            </div>
            <div className="text-[10px] text-emerald-600 mt-0.5">Industrial Six Sigma Benchmark</div>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="text-[11px] font-semibold text-amber-700 uppercase">Defect Count (Month)</div>
            <div className="text-xl font-bold text-amber-800 mt-1">
              {reports?.defectCountMonth || "172"} Cards
            </div>
            <div className="text-[10px] text-amber-600 mt-0.5">0.6% Net Defect Scrap Rate</div>
          </div>

          <div className="p-4 bg-[#FBF8F3] border border-[#D9CDB8] rounded-xl shadow-sm">
            <div className="text-[11px] font-semibold text-[#8A5A2B] uppercase">On-Time Dispatch</div>
            <div className="text-xl font-bold text-[#2B2118] mt-1">
              {reports?.onTimeDispatchRate || "98.8%"}
            </div>
            <div className="text-[10px] text-[#7A6A58] mt-0.5">Express BlueDart Air Transit</div>
          </div>
        </div>

        {/* Press Line Efficiency & Telemetry */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Factory className="w-4 h-4 text-emerald-600" />
              <span>Press Line Telemetry & Machine Utilization</span>
            </div>
            <span className="text-[11px] text-slate-500 font-medium">Facility NCR-NOIDA-01</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                  <th className="py-3 px-4">Line Identifier</th>
                  <th className="py-3 px-4">Machine & Press Model</th>
                  <th className="py-3 px-4">Operational Speed</th>
                  <th className="py-3 px-4">Throughput Utilization</th>
                  <th className="py-3 px-4 text-right">Machine Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reports?.activePressLines?.map((line) => (
                  <tr key={line.lineId} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900 font-mono">{line.lineId}</td>
                    <td className="py-3 px-4 text-slate-800 font-medium">{line.machine}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{line.speed}</td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-emerald-700 font-mono">{line.utilization}</span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <StatusChip
                        status={line.status === "online" ? "active" : "pending"}
                        label={line.status === "online" ? "Online Active" : "Maintenance"}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Defect Pareto Classification & 7-Day Free Reprint Policy */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Defect Root Cause Breakdown */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 space-y-4">
            <div className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>Defect Root Cause Pareto Breakdown (Month)</span>
            </div>

            <div className="space-y-3 text-xs">
              {reports?.defectBreakdown?.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-slate-700">
                    <span className="font-medium">{item.reason}</span>
                    <span className="font-bold text-slate-900 font-mono">
                      {item.count} Cards ({item.percent})
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        idx === 0
                          ? "bg-rose-500"
                          : idx === 1
                          ? "bg-amber-500"
                          : idx === 2
                          ? "bg-blue-500"
                          : "bg-slate-400"
                      }`}
                      style={{ width: item.percent }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Reprint Guarantee & Security Standards Card */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Quality Guarantee & Free Reprint Protocol</span>
              </div>

              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-950 space-y-2 leading-relaxed">
                <div className="font-bold">7-Day Free Factory Remake Rule:</div>
                <p>
                  Any verified manufacturing imperfection (foil peeling, RFID frequency decay, dye streak) reported by the school within 7 calendar days of delivery is remade at 100% plant expense without requiring commercial re-approval.
                </p>
              </div>

              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Physical Standard:</span>
                  <span className="font-mono font-semibold text-slate-800">ISO/IEC 7810 ID-1</span>
                </div>
                <div className="flex justify-between">
                  <span>Contactless RFID:</span>
                  <span className="font-mono font-semibold text-slate-800">ISO/IEC 14443 Type A (13.56 MHz)</span>
                </div>
                <div className="flex justify-between">
                  <span>Privacy Isolation:</span>
                  <span className="font-semibold text-emerald-700">DPDP Act Strict Isolation</span>
                </div>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 pt-3 border-t border-slate-100">
              Electronic production logs archived in cryptographically signed audit store.
            </div>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import Button from "@/components/ui/Button";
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
} from "@/components/ui/icons";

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
      <AppShell role="plant">
        <PageContainer title="Loading Production Telemetry...">
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">Loading plant analytics...</div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell role="plant">
      <PageContainer
        title="Production Yield & Defect Telemetry"
        subtitle="Industrial performance metrics, first-pass yield (FPY), press line utilization, and defect Pareto analysis (Facility NCR-NOIDA-01)"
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
        {exportNotice && (
          <div className="p-3.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-xl flex items-center gap-2 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{exportNotice}</span>
          </div>
        )}

        {/* Industrial KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
            <div className="text-[11px] font-medium text-[var(--text-muted)]">Cards Printed (Month)</div>
            <div className="text-xl font-semibold text-[var(--text-primary)] mt-1 tabular-nums">
              {reports?.totalCardsPrintedMonth?.toLocaleString("en-IN") || "28,400"}
            </div>
            <div className="text-[11px] text-emerald-700 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>+14% vs Previous Cycle</span>
            </div>
          </div>

          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
            <div className="text-[11px] font-medium text-[var(--text-muted)]">First-Pass Yield (FPY)</div>
            <div className="text-xl font-semibold text-[var(--text-primary)] mt-1 tabular-nums">
              {reports?.firstPassYieldRate || "99.4%"}
            </div>
            <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1">Industrial Six Sigma Benchmark</div>
          </div>

          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
            <div className="text-[11px] font-medium text-[var(--text-muted)]">Defect Count (Month)</div>
            <div className="text-xl font-semibold text-[var(--text-primary)] mt-1 tabular-nums">
              {reports?.defectCountMonth || "172"} Cards
            </div>
            <div className="text-[11px] text-amber-700 dark:text-amber-400 mt-1">0.6% Net Defect Scrap Rate</div>
          </div>

          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
            <div className="text-[11px] font-medium text-[var(--text-muted)]">On-Time Dispatch</div>
            <div className="text-xl font-semibold text-[var(--text-primary)] mt-1 tabular-nums">
              {reports?.onTimeDispatchRate || "98.8%"}
            </div>
            <div className="text-[11px] text-[var(--text-muted)] mt-1">Express BlueDart Air Transit</div>
          </div>
        </div>

        {/* Press Line Efficiency & Telemetry */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
          <div className="px-4 pt-4 pb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Press Line Telemetry & Machine Utilization
            </h2>
            <span className="text-[11px] text-[var(--text-muted)] font-medium">Facility NCR-NOIDA-01</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  <th className="py-2.5 px-4">Line Identifier</th>
                  <th className="py-2.5 px-4">Machine & Press Model</th>
                  <th className="py-2.5 px-4">Operational Speed</th>
                  <th className="py-2.5 px-4">Throughput Utilization</th>
                  <th className="py-2.5 px-4 text-right">Machine Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {reports?.activePressLines?.map((line) => (
                  <tr key={line.lineId} className="hover:bg-[var(--bg-hover)] transition-colors">
                    <td className="py-3 px-4 font-medium text-[var(--text-primary)] font-mono">{line.lineId}</td>
                    <td className="py-3 px-4 text-[var(--text-primary)] font-medium">{line.machine}</td>
                    <td className="py-3 px-4 font-mono text-[var(--text-secondary)]">{line.speed}</td>
                    <td className="py-3 px-4 font-mono text-[var(--text-primary)] tabular-nums">
                      {line.utilization}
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Defect Root Cause Breakdown */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Defect Root Cause Pareto Breakdown (Month)
            </h2>

            <div className="space-y-3 text-xs">
              {reports?.defectBreakdown?.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-[var(--text-secondary)]">
                    <span className="font-medium">{item.reason}</span>
                    <span className="font-medium text-[var(--text-primary)] font-mono tabular-nums">
                      {item.count} Cards ({item.percent})
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[var(--bg-secondary)] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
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
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-3.5">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Quality Guarantee & Free Reprint Protocol
              </h2>

              <div className="p-3.5 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--text-secondary)] space-y-1 leading-relaxed">
                <div className="font-semibold text-[var(--text-primary)]">7-Day Free Factory Remake Rule</div>
                <p>
                  Any verified manufacturing imperfection (foil peeling, RFID frequency decay, dye streak) reported by the school within 7 calendar days of delivery is remade at 100% plant expense without requiring commercial re-approval.
                </p>
              </div>

              <div className="space-y-2 text-xs text-[var(--text-secondary)]">
                <div className="flex justify-between">
                  <span>Physical Standard</span>
                  <span className="font-mono font-medium text-[var(--text-primary)]">ISO/IEC 7810 ID-1</span>
                </div>
                <div className="flex justify-between">
                  <span>Contactless RFID</span>
                  <span className="font-mono font-medium text-[var(--text-primary)]">ISO/IEC 14443 Type A (13.56 MHz)</span>
                </div>
                <div className="flex justify-between">
                  <span>Privacy Isolation</span>
                  <span className="font-medium text-[var(--text-primary)]">DPDP Act Strict Isolation</span>
                </div>
              </div>
            </div>

            <div className="text-[11px] text-[var(--text-muted)] pt-2">
              Electronic production logs archived in cryptographically signed audit store.
            </div>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}

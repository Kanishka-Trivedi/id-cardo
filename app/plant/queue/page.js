"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import manufacturerService from "@/services/manufacturerService";
import { useWorkflow } from "@/context/WorkflowContext";
import {
  Layers,
  PlayCircle,
  PauseCircle,
  CheckCircle2,
  Clock,
  Printer,
  ShieldCheck,
  Building2,
  ArrowRight,
  Eye,
  Sliders,
  Cpu,
  RefreshCw,
} from "lucide-react";

export default function ProductionQueuePage() {
  const { workflowState, advanceOrderStage } = useWorkflow();
  const [queueOrders, setQueueOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionSuccess, setActionSuccess] = useState(null);

  useEffect(() => {
    loadQueue();
  }, [workflowState?.orders]);

  const loadQueue = async () => {
    try {
      const data = await manufacturerService.getQueue();
      const wfQueue = (workflowState?.orders || [])
        .filter((o) =>
          ["printing_in_progress", "qc_passed"].includes(o.currentStageKey)
        )
        .filter((o) => !data.some((d) => d.id === o.id))
        .map((o) => ({
          id: o.id,
          batchId: o.batchId,
          batchName: o.orderName,
          schoolName: o.schoolName,
          cardType: o.templateName,
          totalQuantity: o.studentCount || 1,
          stage: o.currentStageKey === "qc_passed" ? "qc_pending" : "queued",
          assignedLine: "Press Line #1",
        }));
      setQueueOrders([...wfQueue, ...data]);
    } catch (err) {
      console.error("Failed to load queue:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartPrint = async (orderId) => {
    const isWfOnly = (workflowState?.orders || []).some((o) => o.id === orderId);
    try {
      await manufacturerService.startPrinting(orderId).catch(() => null);
      if (isWfOnly) {
        advanceOrderStage(
          orderId,
          "qc_passed",
          "Okhla Manufacturing Plant",
          "Print run completed on Press Line #1; queued for optical QC inspection"
        );
      }
      setActionSuccess(`Press line engaged! Order ${orderId} is now printing on the floor.`);
      loadQueue();
      setTimeout(() => setActionSuccess(null), 3500);
    } catch (err) {
      alert("Error starting print run: " + err.message);
    }
  };

  const pressLines = [
    { id: "Press Line #1", machine: "Fargo HDP8500 Dual High-Speed Press", status: "online", speed: "120 cards/hr", load: "Active" },
    { id: "Press Line #2", machine: "Zebra ZXP Series 9 RFID Re-Transfer", status: "online", speed: "110 cards/hr", load: "Active" },
    { id: "Press Line #3", machine: "Matica MC660 High-Res Micro-Dye Sub", status: "online", speed: "140 cards/hr", load: "Standby" },
    { id: "Press Line #4", machine: "Datacard MX1100 Central Production Line", status: "maintenance", speed: "200 cards/hr", load: "Cleaning" },
  ];

  return (
    <AppShell currentRole="plant">
      <PageContainer
        title="Production Queue & Floor Scheduling"
        subtitle="Manage industrial dye-sublimation card printing lines, machine throughput, and batch sequence"
        actions={
          <button
            onClick={loadQueue}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Refresh Queue</span>
          </button>
        }
      >
        {/* Success Alert */}
        {actionSuccess && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-2 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Machine Press Lines Status Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {pressLines.map((line) => (
            <div
              key={line.id}
              className={`p-4 rounded-xl border bg-white shadow-sm space-y-2 ${
                line.status === "online" ? "border-slate-200" : "border-amber-200 bg-amber-50/20"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-slate-900">{line.id}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  line.status === "online"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}>
                  {line.status.toUpperCase()}
                </span>
              </div>
              <div className="text-[11px] text-slate-600 font-medium truncate">{line.machine}</div>
              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                <span>Speed: {line.speed}</span>
                <span className="font-semibold text-slate-700">{line.load}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Scheduled Print Jobs Table */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-600" />
              <span>Active Scheduled Jobs in Production Queue ({queueOrders.length})</span>
            </div>
            <span className="text-[11px] text-slate-500 font-medium">
              Pre-press validated batches scheduled for print run
            </span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading production queue...</div>
          ) : queueOrders.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">No print jobs currently in queue.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                    <th className="py-3 px-4">Order / Job Ref</th>
                    <th className="py-3 px-4">Client Institution</th>
                    <th className="py-3 px-4">Assigned Press Line</th>
                    <th className="py-3 px-4">Progress / Yield</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Floor Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {queueOrders.map((ord) => {
                    const printed = ord.printedCount || 0;
                    const percent = Math.min(Math.round((printed / ord.totalQuantity) * 100), 100);

                    return (
                      <tr key={ord.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4">
                          <Link
                            href={`/plant/jobs/${ord.id}`}
                            className="font-bold text-slate-900 hover:text-emerald-600 font-mono block"
                          >
                            {ord.id}
                          </Link>
                          <span className="font-mono text-[10px] text-slate-400">
                            Batch: {ord.batchId}
                          </span>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-800">{ord.schoolName}</div>
                          <div className="text-[10px] text-slate-500">{ord.batchName}</div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="font-medium text-slate-700">{ord.assignedLine || "Unassigned"}</div>
                          <div className="text-[10px] text-emerald-700">{ord.cardType}</div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className="font-bold text-slate-800">
                              {printed} / {ord.totalQuantity} Cards
                            </span>
                            <span className="text-slate-500">{percent}%</span>
                          </div>
                          <div className="w-36 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 transition-all duration-300"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <StatusChip
                            status={ord.stage === "printing" ? "active" : "pending"}
                            label={ord.stage === "printing" ? "Printing Floor" : "Queued"}
                          />
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {ord.stage === "accepted_queued" && (
                              <button
                                onClick={() => handleStartPrint(ord.id)}
                                className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
                              >
                                <PlayCircle className="w-3.5 h-3.5" />
                                <span>Start Run</span>
                              </button>
                            )}

                            <Link
                              href={`/plant/jobs/${ord.id}`}
                              className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                              title="Inspect Approved Records"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </Link>

                            <Link
                              href={`/plant/orders/${ord.id}/qc`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100"
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>QC</span>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </PageContainer>
    </AppShell>
  );
}

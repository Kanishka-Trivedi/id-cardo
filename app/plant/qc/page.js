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
  ShieldCheck,
  Search,
  Filter,
  ArrowRight,
  CheckCircle2,
  Building2,
  AlertTriangle,
} from "lucide-react";

export default function QualityControlOverviewPage() {
  const { workflowState } = useWorkflow();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function load() {
      const data = await manufacturerService.getOrders();
      const wfQc = (workflowState?.orders || [])
        .filter((o) =>
          ["printing_in_progress", "qc_passed"].includes(o.currentStageKey)
        )
        .filter((o) => !data.some((d) => d.id === o.id))
        .map((o) => ({
          id: o.id,
          schoolName: o.schoolName,
          batchName: o.orderName,
          totalQuantity: o.studentCount || 1,
          stage: o.currentStageKey === "qc_passed" ? "qc_pending" : "printing",
        }));
      setOrders([...wfQc, ...data]);
      setLoading(false);
    }
    load();
  }, [workflowState?.orders]);

  const qcOrders = orders.filter((o) =>
    o.stage === "qc_pending" || o.stage === "packing_ready" || o.stage === "printing"
  );

  const filtered = qcOrders.filter(
    (o) =>
      o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.schoolName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.batchName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AppShell currentRole="plant">
      <PageContainer
        title="Quality Control (QC) Inspection Queue"
        subtitle="100% optical verification, contactless chip frequency analysis, and automated defect recording"
      >
        {/* Search */}
        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search batches awaiting QC..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
          <span className="text-xs text-slate-500 font-medium">
            {filtered.length} Orders in Floor QC Pipeline
          </span>
        </div>

        {/* QC Table */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading QC queue...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">No orders currently awaiting QC inspection.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                    <th className="py-3 px-4">Order ID & Date</th>
                    <th className="py-3 px-4">Client School</th>
                    <th className="py-3 px-4">Quantity Printed</th>
                    <th className="py-3 px-4">Assigned Line</th>
                    <th className="py-3 px-4">QC Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <Link
                          href={`/plant/orders/${ord.id}/qc`}
                          className="font-bold text-slate-900 hover:text-emerald-600 font-mono"
                        >
                          {ord.id}
                        </Link>
                        <div className="text-[10px] text-slate-400 mt-0.5">Recv: {ord.receivedAt}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{ord.schoolName}</div>
                        <div className="text-[10px] text-slate-500">{ord.batchName}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-900 font-mono">
                          {ord.totalQuantity} Cards
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-slate-700">{ord.assignedLine || "Press Line #1"}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusChip
                          status={ord.stage === "packing_ready" ? "approved" : "in_review"}
                          label={ord.stage === "packing_ready" ? "QC Passed" : "Awaiting Inspection"}
                        />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          href={`/plant/orders/${ord.id}/qc`}
                          className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Inspect Batch</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </PageContainer>
    </AppShell>
  );
}

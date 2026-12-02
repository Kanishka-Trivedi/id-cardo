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
  Truck,
  Search,
  Filter,
  ArrowRight,
  CheckCircle2,
  Building2,
  ExternalLink,
} from "lucide-react";

export default function DispatchOverviewPage() {
  const { workflowState } = useWorkflow();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function load() {
      const data = await manufacturerService.getOrders();
      const wfDispatch = (workflowState?.orders || [])
        .filter((o) =>
          ["qc_passed", "packaged_dispatched", "delivered"].includes(o.currentStageKey)
        )
        .filter((o) => !data.some((d) => d.id === o.id))
        .map((o) => ({
          id: o.id,
          schoolName: o.schoolName,
          batchName: o.orderName,
          totalQuantity: o.studentCount || 1,
          stage: o.currentStageKey === "delivered" ? "dispatched" : "packing_ready",
          dispatchDetails: o.trackingNumber ? { trackingAwb: o.trackingNumber } : undefined,
        }));
      setOrders([...wfDispatch, ...data]);
      setLoading(false);
    }
    load();
  }, [workflowState?.orders]);

  const dispatchOrders = orders.filter((o) =>
    o.stage === "dispatched" || o.stage === "packing_ready" || o.stage === "qc_pending"
  );

  const filtered = dispatchOrders.filter(
    (o) =>
      o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.schoolName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (o.dispatchDetails?.trackingAwb && o.dispatchDetails.trackingAwb.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <AppShell currentRole="plant">
      <PageContainer
        title="Carrier Dispatch & Air Manifest Queue"
        subtitle="Logistics handoff to BlueDart Express Air, print thermal adhesive shipping labels, and track manifest dispatches"
      >
        {/* Search */}
        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm flex items-center justify-between">
          <div className="relative w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by Order ID, School or AWB..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
          <span className="text-xs text-slate-500 font-medium">
            {filtered.length} Orders in Dispatch Pipeline
          </span>
        </div>

        {/* Dispatch Table */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading dispatch queue...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">No orders awaiting dispatch.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                    <th className="py-3 px-4">Order ID & Date</th>
                    <th className="py-3 px-4">Destination Institution</th>
                    <th className="py-3 px-4">Volume</th>
                    <th className="py-3 px-4">Courier Partner</th>
                    <th className="py-3 px-4">Tracking AWB</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <Link
                          href={`/plant/orders/${ord.id}/dispatch`}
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
                        <div className="text-slate-800 font-medium">
                          {ord.dispatchDetails?.carrier || "BlueDart Express"}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        {ord.dispatchDetails?.trackingAwb ? (
                          <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            {ord.dispatchDetails.trackingAwb}
                          </span>
                        ) : (
                          <span className="text-slate-400">Awaiting AWB</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusChip
                          status={ord.stage === "dispatched" ? "approved" : "pending"}
                          label={ord.stage === "dispatched" ? "Dispatched" : "Ready to Ship"}
                        />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          href={`/plant/orders/${ord.id}/dispatch`}
                          className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>Manifest</span>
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

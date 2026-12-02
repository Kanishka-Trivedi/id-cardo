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
  CheckSquare,
  Search,
  Filter,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  PlayCircle,
  Eye,
  Building2,
  Layers,
} from "lucide-react";

export default function PrepressOverviewPage() {
  const { workflowState } = useWorkflow();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function load() {
      const data = await manufacturerService.getOrders();
      const wfOrders = (workflowState?.orders || [])
        .filter((o) =>
          ["released_to_plant", "prepress_validated"].includes(o.currentStageKey)
        )
        .filter((o) => !data.some((d) => d.id === o.id))
        .map((o) => ({
          id: o.id,
          receivedAt: o.createdAt || "Just now",
          schoolName: o.schoolName,
          batchName: o.orderName,
          cardType: o.templateName,
          totalQuantity: o.studentCount || 1,
          stage: o.blocker ? "clarification" : "incoming",
        }));
      setOrders([...wfOrders, ...data]);
      setLoading(false);
    }
    load();
  }, [workflowState?.orders]);

  const prepressOrders = orders.filter((o) =>
    o.stage === "incoming" || o.stage === "prepress_review" || o.stage === "clarification"
  );

  const filtered = prepressOrders.filter(
    (o) =>
      o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.schoolName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.batchName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AppShell currentRole="plant">
      <PageContainer
        title="Pre-press File Validation Queue"
        subtitle="Industrial RIP verification for incoming school orders: 300 DPI, ISO/IEC 7810 ID-1 cut lines, 3.0mm bleeds, and CMYK color profiles"
      >
        {/* Search */}
        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm flex items-center justify-between">
          <div className="relative w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search incoming orders by ID or school..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
          <span className="text-xs text-slate-500 font-medium">
            {filtered.length} Orders in Pre-Press Validation Queue
          </span>
        </div>

        {/* Prepress Orders Table */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading pre-press queue...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">No orders currently awaiting pre-press check.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                    <th className="py-3 px-4">Order ID & Date</th>
                    <th className="py-3 px-4">Client School</th>
                    <th className="py-3 px-4">Card Specifications</th>
                    <th className="py-3 px-4">Volume</th>
                    <th className="py-3 px-4">Pre-press Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <Link
                          href={`/plant/orders/${ord.id}/prepress`}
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
                        <div className="text-slate-700">{ord.cardType}</div>
                        <div className="text-[10px] text-slate-400 font-mono">Bleed: 3.0mm • 300 DPI</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          {ord.totalQuantity} Cards
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusChip
                          status={
                            ord.stage === "clarification"
                              ? "rejected"
                              : ord.stage === "prepress_review"
                              ? "in_review"
                              : "pending"
                          }
                          label={
                            ord.stage === "clarification"
                              ? "Clarification Hold"
                              : "Pre-press Review"
                          }
                        />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          href={`/plant/orders/${ord.id}/prepress`}
                          className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
                        >
                          <CheckSquare className="w-3.5 h-3.5" />
                          <span>Inspect Artwork</span>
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

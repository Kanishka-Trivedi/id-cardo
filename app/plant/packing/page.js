"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import manufacturerService from "@/services/manufacturerService";
import {
  Box,
  Search,
  Filter,
  ArrowRight,
  CheckCircle2,
  Building2,
  Scan,
} from "lucide-react";

export default function PackagingOverviewPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function load() {
      const data = await manufacturerService.getOrders();
      setOrders(data);
      setLoading(false);
    }
    load();
  }, []);

  const packingOrders = orders.filter((o) =>
    o.stage === "packing_ready" || o.stage === "qc_pending"
  );

  const filtered = packingOrders.filter(
    (o) =>
      o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.schoolName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.batchName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AppShell currentRole="plant">
      <PageContainer
        title="Packaging & Master Carton Verification Queue"
        subtitle="Sort finished cards by class and section, assemble master cartons, and log serialized tamper-evident security tape"
      >
        {/* Search */}
        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search batches awaiting packaging..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
          <span className="text-xs text-slate-500 font-medium">
            {filtered.length} Batches in Packaging Queue
          </span>
        </div>

        {/* Packing Table */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading packaging queue...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">No orders currently awaiting packaging.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                    <th className="py-3 px-4">Order ID & Date</th>
                    <th className="py-3 px-4">Client Institution</th>
                    <th className="py-3 px-4">Card Volume</th>
                    <th className="py-3 px-4">Classes to Pack</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <Link
                          href={`/plant/orders/${ord.id}/packing`}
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
                        <div className="text-slate-700">
                          {ord.classesBreakdown?.length || 1} Class Bundles
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusChip
                          status="pending"
                          label="Ready for Packing"
                        />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          href={`/plant/orders/${ord.id}/packing`}
                          className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-[#FBF8F3] bg-[#8A5A2B] hover:bg-[#B5651D] rounded-lg shadow-sm"
                        >
                          <Box className="w-3.5 h-3.5" />
                          <span>Pack & Seal</span>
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

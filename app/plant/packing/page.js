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
} from "@/components/ui/icons";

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
    <AppShell role="plant">
      <PageContainer
        title="Packaging & Master Carton Verification Queue"
        subtitle="Sort finished cards by class and section, assemble master cartons, and log serialized tamper-evident security tape"
      >
        {/* Search */}
        <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search batches awaiting packaging..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
            />
          </div>
          <span className="text-xs text-[var(--text-muted)] font-medium">
            {filtered.length} Batches in Packaging Queue
          </span>
        </div>

        {/* Packing Table */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-xs text-[var(--text-muted)]">Loading packaging queue...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-xs text-[var(--text-muted)]">No orders currently awaiting packaging.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    <th className="py-2.5 px-4">Order ID & Date</th>
                    <th className="py-2.5 px-4">Client Institution</th>
                    <th className="py-2.5 px-4">Card Volume</th>
                    <th className="py-2.5 px-4">Classes to Pack</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filtered.map((ord) => (
                    <tr key={ord.id} className="hover:bg-[var(--bg-workspace)] transition-colors">
                      <td className="py-3 px-4">
                        <Link
                          href={`/plant/orders/${ord.id}/packing`}
                          className="font-bold text-[var(--text-primary)] hover:text-[var(--text-primary)] tabular-nums"
                        >
                          {ord.id}
                        </Link>
                        <div className="text-[10px] text-[var(--text-muted)] mt-0.5">Recv: {ord.receivedAt}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[var(--text-primary)]">{ord.schoolName}</div>
                        <div className="text-[10px] text-[var(--text-muted)]">{ord.batchName}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-[var(--text-primary)] tabular-nums">
                          {ord.totalQuantity} Cards
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-[var(--text-secondary)]">
                          {ord.classesBreakdown?.length || 1} Class Bundles
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <StatusChip
                          status="pending"
                          label="Ready for Packing"
                        />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          href={`/plant/orders/${ord.id}/packing`}
                          className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] rounded-lg shadow-2xs"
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

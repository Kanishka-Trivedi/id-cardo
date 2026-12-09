"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import resellerService from "@/services/resellerService";
import {
  Package,
  Search,
  Filter,
  Truck,
  ArrowRight,
  Printer,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Building2,
  ExternalLink,
} from "@/components/ui/icons";

export default function ResellerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const data = await resellerService.getOrders();
      setOrders(data);
    } catch (err) {
      console.error("Failed to load orders:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.schoolName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.batchName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (o.trackingAwb && o.trackingAwb.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === "all" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <AppShell role="reseller">
      <PageContainer
        title="Plant Manufacturing Orders"
        subtitle="Track industrial printing pipeline, pre-press validation, and express courier dispatches to client institutions"
      >
        {/* KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs">
            <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">Total Orders</div>
            <div className="text-xl font-semibold tabular-nums text-[var(--text-primary)] mt-1">{orders.length}</div>
            <div className="text-[10px] text-[var(--text-muted)] mt-0.5">Dispatched to plant network</div>
          </div>
          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs">
            <div className="text-[11px] font-semibold text-amber-700 uppercase">In Transit / Dispatched</div>
            <div className="text-xl font-semibold tabular-nums text-[var(--text-primary)] mt-1">
              {orders.filter((o) => o.status === "dispatched").length}
            </div>
            <div className="text-[10px] text-amber-600 mt-0.5">BlueDart Express Air Tracking</div>
          </div>
          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs">
            <div className="text-[11px] font-semibold text-emerald-700 uppercase">Delivered & Verified</div>
            <div className="text-xl font-semibold tabular-nums text-[var(--text-primary)] mt-1">
              {orders.filter((o) => o.status === "delivered").length}
            </div>
            <div className="text-[10px] text-emerald-600 mt-0.5">Signed by school administrative team</div>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by order ID, school, or AWB..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:bg-[var(--bg-card)]"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
            >
              <option value="all">All Statuses</option>
              <option value="dispatched">In Transit (Dispatched)</option>
              <option value="delivered">Delivered</option>
              <option value="under_print">Under Print</option>
            </select>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-xs text-[var(--text-muted)]">Loading manufacturing orders...</div>
          ) : filteredOrders.length === 0 ? (
            <div className="p-12 text-center text-xs text-[var(--text-muted)]">No matching orders found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    <th className="py-2.5 px-4">Order ID & Batch</th>
                    <th className="py-2.5 px-4">Client Institution</th>
                    <th className="py-2.5 px-4">Manufacturing Hub</th>
                    <th className="py-2.5 px-4">Quantity</th>
                    <th className="py-2.5 px-4">Logistics Tracking</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                  {filteredOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-[var(--bg-workspace)] transition-colors">
                      <td className="py-3 px-4">
                        <Link
                          href={`/reseller/orders/${ord.id}`}
                          className="font-bold text-[var(--text-primary)] hover:text-[var(--text-primary)] transition-colors block"
                        >
                          {ord.id}
                        </Link>
                        <span className="tabular-nums text-[10px] text-[var(--text-muted)]">Batch: {ord.batchId}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-[var(--text-primary)] font-medium">{ord.schoolName}</div>
                        <div className="text-[10px] text-[var(--text-muted)] truncate max-w-[200px]">{ord.batchName}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-[var(--text-secondary)]">{ord.plantName}</div>
                        <div className="text-[10px] text-emerald-700 font-medium">Pre-press: Passed</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-[var(--text-primary)] tabular-nums">
                          {ord.quantity} Cards
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <Truck className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                          <Link
                            href={`/reseller/tracking?awb=${ord.trackingAwb}`}
                            className="tabular-nums text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline font-semibold"
                          >
                            {ord.trackingAwb}
                          </Link>
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)] mt-0.5">Carrier: {ord.carrier}</div>
                      </td>
                      <td className="py-3 px-4">
                        <StatusChip
                          status={ord.status === "delivered" ? "approved" : "active"}
                          label={ord.status === "delivered" ? "Delivered" : "In Transit"}
                        />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          href={`/reseller/orders/${ord.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-md hover:bg-[var(--bg-secondary)]"
                        >
                          <span>Details</span>
                          <ArrowRight className="w-3 h-3" />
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

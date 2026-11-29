"use client";

import React, { useState, useEffect, useMemo } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import StatusChip from "@/components/ui/StatusChip";
import EmptyState from "@/components/ui/EmptyState";
import { platformService } from "@/services/platformService";
import {
  Package,
  Search,
  Truck,
  Building2,
  CheckCircle2,
  Clock,
  Layers,
  ArrowRight,
  RefreshCw,
  X,
  FileCheck,
  Info,
} from "lucide-react";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    platformService.getOrders().then((data) => setOrders(data));
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        const matchNum = o.orderNumber.toLowerCase().includes(q);
        const matchSchool = o.schoolName.toLowerCase().includes(q);
        const matchReseller = o.resellerName.toLowerCase().includes(q);
        if (!matchNum && !matchSchool && !matchReseller) return false;
      }
      return true;
    });
  }, [orders, statusFilter, search]);

  const stats = useMemo(() => {
    const total = orders.length;
    const inProduction = orders.filter((o) => o.status === "production" || o.status === "prepress").length;
    const dispatched = orders.filter((o) => o.status === "dispatched").length;
    const completed = orders.filter((o) => o.status === "completed").length;
    return { total, inProduction, dispatched, completed };
  }, [orders]);

  return (
    <AppShell initialRole="admin">
      <PageContainer
        title="Manufacturing Orders & Fulfillment Pipeline"
        subtitle="Global platform tracking of production batches across schools, resellers, and the centralized ID Cardo manufacturing facility."
        badge={
          <div className="flex items-center gap-2">
            <RoleBadge role="admin" />
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-violet-100 text-violet-800 border border-violet-200">
              Screens A-12 / A-13
            </span>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
              Centralized Plant (§1.1)
            </span>
          </div>
        }
      >
        {/* Synthetic Demonstration Notice */}
        <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-amber-950">
          <div className="flex items-center gap-2 font-medium">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Fictional Enterprise Demonstration Dataset:</strong> Production order numbers, batches, and carrier tracking records are synthetic mocks for UI/UX testing.
            </span>
          </div>
          <span className="font-mono text-[10px] bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded font-bold uppercase shrink-0">
            Mock Data
          </span>
        </div>

        {/* Orders KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <Card className="p-4">
            <div className="text-xs font-semibold text-slate-500 uppercase">Total Orders</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Academic session 2026-27</div>
          </Card>

          <Card className="p-4">
            <div className="text-xs font-semibold text-slate-500 uppercase">In Production / Prepress</div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{stats.inProduction}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Active at central plant</div>
          </Card>

          <Card className="p-4">
            <div className="text-xs font-semibold text-slate-500 uppercase">In Transit (Dispatched)</div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{stats.dispatched}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">BlueDart / DTDC tracking live</div>
          </Card>

          <Card className="p-4">
            <div className="text-xs font-semibold text-slate-500 uppercase">Fulfilled & Completed</div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{stats.completed}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">School receipt confirmed</div>
          </Card>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by order ID, school, or reseller..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs sm:text-sm pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
            <span className="text-slate-400 font-semibold uppercase text-[10px] mr-1">Status:</span>
            {["all", "prepress", "production", "dispatched", "completed"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-md capitalize font-medium transition-colors cursor-pointer ${
                  statusFilter === st
                    ? "bg-slate-900 text-white font-bold"
                    : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  <th className="py-3 px-4">Order ID & Batch</th>
                  <th className="py-3 px-4">School & Reseller</th>
                  <th className="py-3 px-4 text-center">Volume</th>
                  <th className="py-3 px-4">Specifications</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((ord) => (
                  <tr
                    key={ord.id}
                    className="hover:bg-slate-50/60 transition-colors group cursor-pointer"
                    onClick={() => {
                      setSelectedOrder(ord);
                      setIsDrawerOpen(true);
                    }}
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-violet-700 text-xs sm:text-sm">
                        {ord.orderNumber}
                      </div>
                      <div className="text-[11px] text-slate-600 font-medium mt-0.5">{ord.batchName}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">Submitted: {ord.submittedAt}</div>
                    </td>

                    <td className="py-3.5 px-4 text-xs">
                      <div className="font-semibold text-slate-900">{ord.schoolName}</div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <span>Partner: {ord.resellerName}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span className="font-bold text-slate-900 text-xs sm:text-sm">{ord.totalCards}</span>
                      <div className="text-[10px] text-slate-400">Cards</div>
                    </td>

                    <td className="py-3.5 px-4 text-xs text-slate-600 max-w-xs">
                      <div className="truncate font-medium text-slate-800">{ord.cardType}</div>
                      <div className="text-[11px] text-slate-400 truncate">{ord.lanyardType}</div>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <StatusChip status={ord.status} size="sm" />
                    </td>

                    <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedOrder(ord);
                          setIsDrawerOpen(true);
                        }}
                      >
                        Inspect
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </PageContainer>

      {/* Order Detail Drawer (A-13) */}
      {isDrawerOpen && selectedOrder && (
        <div
          className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
        >
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-xl bg-white shadow-2xl border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-200">
              <div className="px-6 py-5 bg-slate-900 text-white shrink-0 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="font-mono text-xs font-bold text-violet-300 bg-violet-950/80 px-2 py-0.5 rounded border border-violet-700/80">
                    {selectedOrder.orderNumber}
                  </span>
                  <h2 className="text-lg font-bold text-white tracking-tight">{selectedOrder.batchName}</h2>
                  <div className="text-xs text-slate-400">{selectedOrder.schoolName}</div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs sm:text-sm">
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Manufacturing Plant:</span>
                    <span className="font-bold text-slate-900">ID Cardo Central Press (Noida)</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Commercial Amount:</span>
                    <span className="font-bold text-violet-700">{selectedOrder.totalAmount} ({selectedOrder.paymentStatus.toUpperCase()})</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Invoice Reference:</span>
                    <span className="font-mono text-slate-800">{selectedOrder.invoiceId}</span>
                  </div>
                </div>

                <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-900 text-xs">Physical Specifications</div>
                  <div className="text-xs text-slate-700">Card: {selectedOrder.cardType}</div>
                  <div className="text-xs text-slate-700">Lanyard: {selectedOrder.lanyardType}</div>
                  <div className="text-xs text-slate-700">Holder: {selectedOrder.holderType}</div>
                </div>

                {selectedOrder.trackingNumber && (
                  <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl space-y-1.5">
                    <div className="font-bold text-blue-900 text-xs flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-blue-600" />
                      Carrier Tracking Details
                    </div>
                    <div className="text-xs text-slate-700">Carrier: <strong>{selectedOrder.carrier}</strong></div>
                    <div className="text-xs font-mono font-bold text-blue-700">AWB: {selectedOrder.trackingNumber}</div>
                  </div>
                )}
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-200 text-right shrink-0">
                <Button variant="secondary" size="sm" onClick={() => setIsDrawerOpen(false)}>
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

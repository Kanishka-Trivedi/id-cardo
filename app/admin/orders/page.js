"use client";

import React, { useState, useEffect, useMemo } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { platformService } from "@/services/platformService";
import { Package, Search, Truck, ChevronRight, X } from "@/components/ui/icons";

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
      <PageContainer title="Manufacturing Orders">
        <div className="space-y-5">
          {/* Separated 4 Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl px-4 py-3.5">
              <div className="text-[11px] font-medium text-[var(--text-muted)]">Total Orders</div>
              <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">{stats.total}</div>
              <div className="text-[11px] text-[var(--text-muted)] mt-1">Session 2026-27</div>
            </div>

            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl px-4 py-3.5">
              <div className="text-[11px] font-medium text-[var(--text-muted)]">In Production</div>
              <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">{stats.inProduction}</div>
              <div className="text-[11px] text-amber-700 dark:text-amber-400 mt-1">Active at central plant</div>
            </div>

            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl px-4 py-3.5">
              <div className="text-[11px] font-medium text-[var(--text-muted)]">In Transit</div>
              <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">{stats.dispatched}</div>
              <div className="text-[11px] text-[var(--text-primary)] mt-1">BlueDart / DTDC tracking</div>
            </div>

            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl px-4 py-3.5">
              <div className="text-[11px] font-medium text-[var(--text-muted)]">Fulfilled</div>
              <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">{stats.completed}</div>
              <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1">Receipt confirmed</div>
            </div>
          </div>

          {/* Orders Table */}
          <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
              <div
                role="tablist"
                aria-label="Filter orders by status"
                className="inline-flex items-center bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-full p-1 gap-0.5 overflow-x-auto max-w-full text-xs"
              >
                {["all", "prepress", "production", "dispatched", "completed"].map((st) => {
                  const isActive = statusFilter === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setStatusFilter(st)}
                      className={`px-3.5 py-1 capitalize rounded-full whitespace-nowrap font-medium transition-colors cursor-pointer border ${
                        isActive
                          ? "bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-subtle)] shadow-xs"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)] border-transparent"
                      }`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  placeholder="Search order, school, reseller..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full lg:w-56 pl-8 pr-3 py-1.5 text-xs bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#9CA3AF]"
                />
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={Package}
                  title="No matching orders"
                  description="Adjust search or status filter."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-muted)] uppercase tracking-wider">
                      <th className="py-2.5 px-4">Order & Batch</th>
                      <th className="py-2.5 px-4">School & Partner</th>
                      <th className="py-2.5 px-4">Volume</th>
                      <th className="py-2.5 px-4">Specification</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4 w-10" aria-label="Inspect" />
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {filteredOrders.map((ord) => {
                      const dotClass =
                        ord.status === "completed"
                          ? "bg-emerald-600"
                          : ord.status === "dispatched"
                          ? "bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B]"
                          : "bg-amber-500";
                      const textClass =
                        ord.status === "completed"
                          ? "text-emerald-700 dark:text-emerald-400"
                          : ord.status === "dispatched"
                          ? "text-[var(--text-primary)]"
                          : "text-amber-700 dark:text-amber-400";

                      return (
                        <tr
                          key={ord.id}
                          className="hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                          onClick={() => {
                            setSelectedOrder(ord);
                            setIsDrawerOpen(true);
                          }}
                        >
                          <td className="py-3 px-4">
                            <div className="font-medium text-[var(--text-primary)]">{ord.orderNumber}</div>
                            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                              {ord.batchName} · {ord.submittedAt}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-[var(--text-primary)]">{ord.schoolName}</div>
                            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{ord.resellerName}</div>
                          </td>
                          <td className="py-3 px-4 font-medium text-[var(--text-primary)] tabular-nums">
                            {ord.totalCards} cards
                          </td>
                          <td className="py-3 px-4 max-w-xs">
                            <div className="text-[var(--text-primary)] truncate">{ord.cardType}</div>
                            <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">{ord.lanyardType}</div>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1.5 font-medium capitalize ${textClass}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
                              <span>{ord.status}</span>
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedOrder(ord);
                                setIsDrawerOpen(true);
                              }}
                              title={`Inspect ${ord.orderNumber}`}
                              aria-label={`Inspect ${ord.orderNumber}`}
                              className="inline-flex items-center justify-center w-7 h-7 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </PageContainer>

      {/* Order Detail Drawer */}
      {isDrawerOpen && selectedOrder && (
        <div
          className="fixed inset-0 z-50 overflow-hidden bg-black/45 animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-4 sm:pl-10">
            <div className="w-screen max-w-xl bg-[var(--bg-card)] shadow-2xl border-l border-[var(--border-subtle)] sm:rounded-l-2xl overflow-hidden flex flex-col animate-in slide-in-from-right duration-200">
              <div className="px-6 pt-5 pb-4 border-b border-[var(--border-subtle)] shrink-0 flex items-start justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <h2 className="text-lg font-semibold text-[var(--text-primary)] tracking-tight leading-snug truncate">
                    {selectedOrder.batchName}
                  </h2>
                  <div className="flex items-center gap-x-3 gap-y-1 flex-wrap text-xs text-[var(--text-muted)]">
                    <span className="tabular-nums">{selectedOrder.orderNumber}</span>
                    <span className="text-[var(--text-muted)]">·</span>
                    <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)] capitalize">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          selectedOrder.status === "completed"
                            ? "bg-emerald-600"
                            : selectedOrder.status === "dispatched"
                            ? "bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B]"
                            : "bg-amber-500"
                        }`}
                      />
                      {selectedOrder.status}
                    </span>
                    <span className="text-[var(--text-muted)]">·</span>
                    <span className="tabular-nums">{selectedOrder.totalCards} cards</span>
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {selectedOrder.schoolName}
                    {selectedOrder.resellerName ? ` · ${selectedOrder.resellerName}` : ""}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer shrink-0"
                  aria-label="Close order details"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
                <div className="rounded-2xl bg-[var(--bg-workspace)] border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                  <div className="px-4 py-3 flex items-center justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Manufacturing Plant</span>
                    <span className="font-medium text-[var(--text-primary)] text-right">
                      ID Cardo Central Press (Noida)
                    </span>
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Commercial Amount</span>
                    <span className="font-medium text-[var(--text-primary)] text-right tabular-nums">
                      {selectedOrder.totalAmount} ({selectedOrder.paymentStatus})
                    </span>
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Invoice Reference</span>
                    <span className="font-medium text-[var(--text-primary)] text-right tabular-nums">
                      {selectedOrder.invoiceId}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-[var(--bg-workspace)] border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                  <div className="px-4 py-3 font-semibold text-[var(--text-primary)]">
                    Physical Specifications
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Card</span>
                    <span className="font-medium text-[var(--text-primary)] text-right">
                      {selectedOrder.cardType}
                    </span>
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Lanyard</span>
                    <span className="font-medium text-[var(--text-primary)] text-right">
                      {selectedOrder.lanyardType}
                    </span>
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Holder</span>
                    <span className="font-medium text-[var(--text-primary)] text-right">
                      {selectedOrder.holderType}
                    </span>
                  </div>
                </div>

                {selectedOrder.trackingNumber && (
                  <div className="rounded-2xl bg-[var(--bg-workspace)] border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                    <div className="px-4 py-3 font-semibold text-[var(--text-primary)]">Carrier Tracking</div>
                    <div className="px-4 py-3 flex items-center justify-between gap-2">
                      <span className="text-[var(--text-muted)]">Carrier</span>
                      <span className="font-medium text-[var(--text-primary)] text-right">
                        {selectedOrder.carrier}
                      </span>
                    </div>
                    <div className="px-4 py-3 flex items-center justify-between gap-2">
                      <span className="text-[var(--text-muted)]">AWB Reference</span>
                      <span className="font-medium text-[var(--text-primary)] text-right tabular-nums">
                        {selectedOrder.trackingNumber}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="px-6 py-3.5 bg-[var(--bg-workspace)] border-t border-[var(--border-subtle)] text-right shrink-0">
                <Button variant="secondary" size="sm" className="rounded-lg" onClick={() => setIsDrawerOpen(false)}>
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

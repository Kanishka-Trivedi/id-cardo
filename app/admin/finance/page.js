"use client";

import React, { useState, useEffect } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import Button from "@/components/ui/Button";
import { platformService } from "@/services/platformService";
import { CheckCircle2, AlertTriangle, Download } from "@/components/ui/icons";

export default function AdminFinancePage() {
  const [activeTab, setActiveTab] = useState("invoices");
  const [financeData, setFinanceData] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    platformService.getFinanceData().then((data) => setFinanceData(data));
  }, []);

  const stats = financeData?.stats;
  const invoices = financeData?.invoices || [];
  const settlements = financeData?.settlements || [];

  const handleApproveSettlement = (id) => {
    setToast(`Dual-custody approval registered for settlement ${id}. Payout queued via automated banking API.`);
    setTimeout(() => setToast(null), 5000);
  };

  return (
    <AppShell initialRole="admin">
      <PageContainer
        title="Finance & Settlements"
        actions={
          <button
            type="button"
            title="Export Financial Ledger (CSV)"
            aria-label="Export Financial Ledger"
            onClick={() => {
              setToast("Downloaded financial settlement statement (CSV with SHA-256 digest).");
              setTimeout(() => setToast(null), 4000);
            }}
            className="w-8 h-8 inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        }
      >
        <div className="space-y-5">
          {toast && (
            <div className="px-3.5 py-2 rounded-lg text-xs bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>{toast}</span>
              </div>
              <button type="button" onClick={() => setToast(null)} className="text-xs font-medium hover:underline cursor-pointer">
                Dismiss
              </button>
            </div>
          )}

          {/* Separated 4 Metric Cards */}
          {stats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl px-4 py-3.5">
                <div className="text-[11px] font-medium text-[var(--text-muted)]">Gross Billing</div>
                <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">{stats.grossBillingSession}</div>
                <div className="text-[11px] text-[var(--text-muted)] mt-1">Direct to schools</div>
              </div>

              <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl px-4 py-3.5">
                <div className="text-[11px] font-medium text-[var(--text-muted)]">Margins Settled</div>
                <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">{stats.resellerMarginsPaid}</div>
                <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1">Post delivery sign-off</div>
              </div>

              <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl px-4 py-3.5">
                <div className="text-[11px] font-medium text-[var(--text-muted)]">Pending Release</div>
                <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">{stats.resellerMarginsPending}</div>
                <div className="text-[11px] text-amber-700 dark:text-amber-400 mt-1">Awaiting school receipt</div>
              </div>

              <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl px-4 py-3.5">
                <div className="text-[11px] font-medium text-[var(--text-muted)]">Average Margin</div>
                <div className="text-xl font-semibold text-[var(--text-primary)] tabular-nums mt-1">{stats.averageGrossMargin}</div>
                <div className="text-[11px] text-[var(--text-muted)] mt-1">Across partner tiers</div>
              </div>
            </div>
          )}

          {/* Ledger Section with Tabs */}
          <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-subtle)]">
              <div
                role="tablist"
                aria-label="Finance ledger sections"
                className="inline-flex items-center bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-full p-1 gap-0.5 overflow-x-auto max-w-full text-xs"
              >
                {[
                  { key: "invoices", label: "School Invoices", count: invoices.length },
                  { key: "settlements", label: "Reseller Settlements", count: settlements.length },
                  { key: "refunds", label: "Dual-Custody Refunds", count: 1 },
                ].map((t) => {
                  const isActive = activeTab === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(t.key)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full whitespace-nowrap font-medium transition-colors cursor-pointer border ${
                        isActive
                          ? "bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-subtle)] shadow-xs"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)] border-transparent"
                      }`}
                    >
                      <span>{t.label}</span>
                      <span
                        className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] tabular-nums border ${
                          isActive
                            ? "bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-primary)]"
                            : "bg-transparent border-[var(--border-subtle)] text-[var(--text-muted)]"
                        }`}
                      >
                        {t.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {activeTab === "invoices" && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-muted)] uppercase tracking-wider">
                      <th className="py-2.5 px-4">Invoice & Order</th>
                      <th className="py-2.5 px-4">Billed School</th>
                      <th className="py-2.5 px-4">Amount</th>
                      <th className="py-2.5 px-4">GST</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4 text-right">Billed By</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {invoices.map((inv) => {
                      const isPaid = inv.status === "paid" || inv.status === "settled";
                      return (
                        <tr key={inv.id} className="hover:bg-[var(--bg-hover)] transition-colors">
                          <td className="py-3 px-4">
                            <div className="font-medium text-[var(--text-primary)]">{inv.id}</div>
                            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{inv.orderId} · {inv.date}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-[var(--text-primary)]">{inv.schoolName}</div>
                            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{inv.resellerName}</div>
                          </td>
                          <td className="py-3 px-4 tabular-nums">
                            <div className="font-medium text-[var(--text-primary)]">{inv.totalWithTax}</div>
                            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">Base: {inv.amount}</div>
                          </td>
                          <td className="py-3 px-4 tabular-nums text-[var(--text-muted)]">{inv.gstAmount}</td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1.5 font-medium capitalize ${isPaid ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${isPaid ? "bg-emerald-600" : "bg-amber-500"}`} />
                              <span>{inv.status}</span>
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right text-[var(--text-muted)]">{inv.invoicedBy}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === "settlements" && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-muted)] uppercase tracking-wider">
                      <th className="py-2.5 px-4">Settlement</th>
                      <th className="py-2.5 px-4">Reseller Partner</th>
                      <th className="py-2.5 px-4">Delivered Batch</th>
                      <th className="py-2.5 px-4">Margin Payable</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {settlements.map((set) => {
                      const dotClass = set.settlementStatus === "settled" ? "bg-emerald-600" : set.settlementStatus === "approved" ? "bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B]" : "bg-amber-500";
                      const textClass = set.settlementStatus === "settled" ? "text-emerald-700 dark:text-emerald-400" : set.settlementStatus === "approved" ? "text-[var(--text-primary)]" : "text-amber-700 dark:text-amber-400";
                      const label = set.settlementStatus === "settled" ? "NEFT Disbursed" : set.settlementStatus === "approved" ? "Approved" : "Pending Delivery";

                      return (
                        <tr key={set.id} className="hover:bg-[var(--bg-hover)] transition-colors">
                          <td className="py-3 px-4 tabular-nums font-medium text-[var(--text-primary)]">{set.id}</td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-[var(--text-primary)]">{set.resellerName}</div>
                            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{set.resellerId}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-[var(--text-primary)]">{set.schoolName}</div>
                            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{set.orderId} · {set.cardsDelivered} cards</div>
                          </td>
                          <td className="py-3 px-4 tabular-nums">
                            <div className="font-medium text-emerald-700 dark:text-emerald-400">{set.marginPayable}</div>
                            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{set.marginPercent} of {set.grossValue}</div>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1.5 font-medium ${textClass}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
                              <span>{label}</span>
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            {set.settlementStatus === "approved" && (
                              <Button variant="secondary" size="sm" onClick={() => handleApproveSettlement(set.id)}>
                                Release Payout
                              </Button>
                            )}
                            {set.settlementStatus === "settled" && (
                              <span className="tabular-nums text-[11px] text-[var(--text-muted)]">{set.bankReference}</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === "refunds" && (
              <div className="p-5">
                <div className="p-4 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-xl flex items-start gap-3 text-xs">
                  <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-2">
                    <div className="font-semibold text-[var(--text-primary)]">
                      1 Refund Request Pending Secondary Sign-off
                    </div>
                    <p className="text-[var(--text-muted)] leading-relaxed">
                      Order #ORD-2026-068 · ₹42,500 requested by Ananya Sen (Finance Desk). Cancelled prior to plate exposure at central manufacturing plant with verified deduction of ₹2,100.
                    </p>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setToast("Secondary dual-custody authorization recorded for Order #ORD-2026-068. Refund credit note issued.");
                        setTimeout(() => setToast(null), 5000);
                      }}
                    >
                      Authorize Refund
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </PageContainer>
    </AppShell>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import StatusChip from "@/components/ui/StatusChip";
import EmptyState from "@/components/ui/EmptyState";
import { platformService } from "@/services/platformService";
import {
  Receipt,
  CreditCard,
  Building2,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Download,
  Info,
  Clock,
  ArrowRight,
  FileCheck,
} from "lucide-react";

export default function AdminFinancePage() {
  const [activeTab, setActiveTab] = useState("invoices"); // 'invoices' (A-15) | 'settlements' (A-16) | 'refunds' (A-17)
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
        title="Commercial Settlements & Financial Governance"
        subtitle="Manage nationwide school invoicing, reseller margin payouts post-delivery confirmation, GST tax accounting, and dual-custody refund authorizations."
        badge={
          <div className="flex items-center gap-2">
            <RoleBadge role="admin" />
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-violet-100 text-violet-800 border border-violet-200">
              Screens A-14 · A-15 · A-16 · A-17
            </span>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
              Direct Billing Model (D3 Confirmed)
            </span>
          </div>
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Download className="w-3.5 h-3.5" />}
              onClick={() => {
                setToast("Downloaded financial settlement statement (CSV with SHA-256 digest).");
                setTimeout(() => setToast(null), 4000);
              }}
            >
              Export Financial Ledger
            </Button>
          </div>
        }
      >
        {/* Synthetic Demonstration Notice */}
        <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-amber-950">
          <div className="flex items-center gap-2 font-medium">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Fictional Enterprise Demonstration Dataset:</strong> Financial billing values, invoice IDs, and partner margins are synthetic models for platform testing.
            </span>
          </div>
          <span className="font-mono text-[10px] bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded font-bold uppercase shrink-0">
            Mock Data
          </span>
        </div>

        {/* Global Toast */}
        {toast && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{toast}</span>
            </div>
            <button type="button" onClick={() => setToast(null)} className="text-xs font-bold text-emerald-700 hover:underline">
              Dismiss
            </button>
          </div>
        )}

        {/* 1. Finance Overview Strip (A-14) */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <Card className="p-4">
              <div className="text-xs font-semibold text-slate-500 uppercase">Gross Billing (Session)</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{stats.grossBillingSession}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Direct to schools (D3)</div>
            </Card>

            <Card className="p-4">
              <div className="text-xs font-semibold text-slate-500 uppercase">Reseller Margins Settled</div>
              <div className="text-2xl font-bold text-emerald-600 mt-1">{stats.resellerMarginsPaid}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Post delivery confirmation</div>
            </Card>

            <Card className="p-4">
              <div className="text-xs font-semibold text-slate-500 uppercase">Margins Pending Release</div>
              <div className="text-2xl font-bold text-amber-600 mt-1">{stats.resellerMarginsPending}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Awaiting school delivery sign-off</div>
            </Card>

            <Card className="p-4">
              <div className="text-xs font-semibold text-slate-500 uppercase">Average Reseller Margin</div>
              <div className="text-2xl font-bold text-violet-600 mt-1">{stats.averageGrossMargin}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Across active partner tiers</div>
            </Card>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("invoices")}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                activeTab === "invoices" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              School Invoices (A-15)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("settlements")}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                activeTab === "settlements" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Reseller Settlements (A-16)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("refunds")}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                activeTab === "refunds" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Dual-Custody Refunds (A-17)
            </button>
          </div>
        </div>

        {/* TAB 1: School Invoices (A-15) */}
        {activeTab === "invoices" && (
          <Card>
            <Card.Header>
              <div className="flex items-center justify-between">
                <div>
                  <Card.Title>Commercial School Invoices (§8 / D3)</Card.Title>
                  <Card.Description>
                    ID Cardo directly invoices educational institutions. Invoices include verified 18% GST and student count breakdown.
                  </Card.Description>
                </div>
                <span className="text-xs font-mono font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded">
                  {invoices.length} Invoices
                </span>
              </div>
            </Card.Header>

            <Card.Body className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      <th className="py-3 px-4">Invoice ID & Order</th>
                      <th className="py-3 px-4">Billed School Entity</th>
                      <th className="py-3 px-4">Commercial Amount</th>
                      <th className="py-3 px-4">GST Tax Breakdown</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-right">Invoiced Entity</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {invoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3.5 px-4 font-mono">
                          <div className="font-bold text-violet-700 text-xs sm:text-sm">{inv.id}</div>
                          <div className="text-[11px] text-slate-400">{inv.orderId} · {inv.date}</div>
                        </td>

                        <td className="py-3.5 px-4 text-xs">
                          <div className="font-semibold text-slate-900">{inv.schoolName}</div>
                          <div className="text-[11px] text-slate-400">Assigned Reseller: {inv.resellerName}</div>
                        </td>

                        <td className="py-3.5 px-4 text-xs">
                          <div className="font-bold text-slate-900">{inv.totalWithTax}</div>
                          <div className="text-[11px] text-slate-500">Base: {inv.amount}</div>
                        </td>

                        <td className="py-3.5 px-4 text-xs font-mono text-slate-600">
                          {inv.gstAmount}
                        </td>

                        <td className="py-3.5 px-4 text-center">
                          <StatusChip status={inv.status} size="sm" />
                        </td>

                        <td className="py-3.5 px-4 text-right text-xs text-slate-500">
                          {inv.invoicedBy}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card.Body>
          </Card>
        )}

        {/* TAB 2: Reseller Margin Settlements (A-16) */}
        {activeTab === "settlements" && (
          <Card>
            <Card.Header>
              <div className="flex items-center justify-between">
                <div>
                  <Card.Title>Reseller Partner Settlements (A-16)</Card.Title>
                  <Card.Description>
                    Commercial margins earned by authorized resellers. Settled via NEFT into verified bank accounts post school delivery confirmation.
                  </Card.Description>
                </div>
                <span className="text-xs font-mono font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded">
                  Dual-Custody Audit
                </span>
              </div>
            </Card.Header>

            <Card.Body className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      <th className="py-3 px-4">Settlement ID</th>
                      <th className="py-3 px-4">Reseller Partner & ID</th>
                      <th className="py-3 px-4">Delivered Order & Volume</th>
                      <th className="py-3 px-4">Margin Calculation</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {settlements.map((set) => (
                      <tr key={set.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-900 text-xs">
                          {set.id}
                        </td>

                        <td className="py-3.5 px-4 text-xs">
                          <div className="font-semibold text-slate-900">{set.resellerName}</div>
                          <div className="font-mono text-[10px] text-violet-700 bg-violet-50 px-1 py-0.2 rounded w-fit mt-0.5">
                            {set.resellerId}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-xs">
                          <div className="font-semibold text-slate-800">{set.schoolName}</div>
                          <div className="text-[11px] font-mono text-slate-500">{set.orderId} · {set.cardsDelivered} cards</div>
                        </td>

                        <td className="py-3.5 px-4 text-xs">
                          <div className="font-bold text-emerald-700">{set.marginPayable}</div>
                          <div className="text-[10px] text-slate-400">Rate: {set.marginPercent} of {set.grossValue}</div>
                        </td>

                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                              set.settlementStatus === "settled"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : set.settlementStatus === "approved"
                                ? "bg-blue-50 text-blue-700 border border-blue-200"
                                : "bg-amber-50 text-amber-700 border border-amber-200"
                            }`}
                          >
                            {set.settlementStatus === "settled" ? "NEFT Disbursed" : set.settlementStatus === "approved" ? "Approved" : "Pending Delivery"}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          {set.settlementStatus === "approved" && (
                            <Button
                              variant="secondary"
                              size="sm"
                              className="text-xs"
                              onClick={() => handleApproveSettlement(set.id)}
                            >
                              Release Payout
                            </Button>
                          )}
                          {set.settlementStatus === "settled" && (
                            <span className="font-mono text-[10px] text-slate-400">{set.bankReference}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card.Body>
          </Card>
        )}

        {/* TAB 3: Dual-Custody Refunds (A-17) */}
        {activeTab === "refunds" && (
          <Card className="border-amber-200">
            <Card.Header>
              <div>
                <Card.Title>Commercial Refund Authorizations (A-17 / §4.11)</Card.Title>
                <Card.Description>
                  Two-person approval rule: Creator cannot unilaterally approve commercial refunds. Requires secondary officer validation against paper & plate setup policy.
                </Card.Description>
              </div>
            </Card.Header>

            <Card.Body className="space-y-4">
              <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl flex items-start gap-3 text-xs text-amber-950">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold text-sm text-amber-900">1 Refund Request Pending Secondary Sign-off:</div>
                  <p className="text-slate-700 leading-relaxed">
                    Order #ORD-2026-068 · ₹42,500 requested by Ananya Sen (Finance Desk). Cancelled prior to plate exposure at central manufacturing plant. Verified deduction of ₹2,100 for paper reservation.
                  </p>
                  <div className="pt-2">
                    <Button
                      variant="primary"
                      size="sm"
                      className="bg-amber-600 hover:bg-amber-700 text-xs"
                      onClick={() => {
                        setToast("Secondary dual-custody authorization recorded for Order #ORD-2026-068. Refund credit note issued.");
                        setTimeout(() => setToast(null), 5000);
                      }}
                    >
                      Authorize Refund (Dual-Custody Sign-Off)
                    </Button>
                  </div>
                </div>
              </div>
            </Card.Body>
          </Card>
        )}
      </PageContainer>
    </AppShell>
  );
}

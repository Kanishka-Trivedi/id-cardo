"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import schoolService from "@/services/schoolService";
import GuidedOrdersOverview from "@/components/guided/GuidedOrdersOverview";
import {
  Package,
  Truck,
  RotateCw,
  Plus,
  CheckCircle2,
  Clock,
  MapPin,
  ExternalLink,
  ShieldCheck,
  CreditCard,
  AlertCircle,
  FileText,
} from "@/components/ui/icons";

export default function SchoolOrdersPage() {
  const [activeTab, setActiveTab] = useState("orders"); // "orders" or "reprints"
  const [orders, setOrders] = useState([]);
  const [reprints, setReprints] = useState([]);
  const [showPlaceOrderModal, setShowPlaceOrderModal] = useState(false);
  const [showReprintModal, setShowReprintModal] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  // Place order form
  const [selectedCohort, setSelectedCohort] = useState("Class 6 (All Sections)");
  const [deliveryCampus, setDeliveryCampus] = useState(
    "Delhi Public School, Sector XII, R.K. Puram, New Delhi - 110022"
  );

  useEffect(() => {
    schoolService.getOrders().then((data) => setOrders(data));
    schoolService.getReprints().then((data) => setReprints(data));
  }, []);

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    const newOrd = {
      id: `ORD-2026-${String(Math.floor(100 + Math.random() * 900))}`,
      batchName: `${selectedCohort} - Fresh Cards`,
      quantity: 125,
      plantName: "Apex Secure Print Hub, Okhla",
      status: "under_print",
      trackingAwb: "BLD-NEW-" + Math.floor(100000 + Math.random() * 900000),
      carrier: "BlueDart Express",
      dispatchedAt: "Pending Print Completion",
      estimatedDelivery: "03 Dec 2026",
      invoiceNumber: `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      totalAmount: "₹5,625",
    };

    setOrders((prev) => [newOrd, ...prev]);
    setShowPlaceOrderModal(false);
    setToastMessage(
      `Order ${newOrd.id} submitted! Direct invoice ${newOrd.invoiceNumber} generated.`
    );
    setTimeout(() => setToastMessage(""), 4000);
  };

  const handleApproveReprintBatch = () => {
    setReprints((prev) =>
      prev.map((r) => ({ ...r, status: "queued_for_print" }))
    );
    setToastMessage(
      "Lost ID reprint batch authorized and queued for next production run!"
    );
    setTimeout(() => setToastMessage(""), 4000);
  };

  return (
    <AppShell role="school">
      <PageContainer
        title="Orders, Tracking & Reprints"
        subtitle="Track physical card manufacturing orders, live BlueDart dispatch logistics, and lost ID card reprint requests."
        actions={
          <div className="flex items-center gap-3">
            <Link
              href="/school/orders/new"
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] rounded-lg hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] shadow-2xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create New ID Card Order
            </Link>
            <button
              onClick={() => setShowPlaceOrderModal(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)] shadow-2xs transition-colors"
            >
              Quick Direct Order
            </button>
          </div>
        }
      >
        {toastMessage && (
          <div className="mb-4 p-3 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-lg flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* TABS */}
        <div className="flex items-center gap-4 border-b border-[var(--border-subtle)] mb-6">
          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`pb-3 text-xs font-semibold transition-colors flex items-center gap-2 border-b-2 cursor-pointer ${
              activeTab === "orders"
                ? "border-[#18181B] dark:border-[#F4F4F5] text-[var(--text-primary)]"
                : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Package className="w-4 h-4" />
            Active Orders & Deliveries ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("reprints")}
            className={`pb-3 text-xs font-semibold transition-colors flex items-center gap-2 border-b-2 cursor-pointer ${
              activeTab === "reprints"
                ? "border-[#18181B] dark:border-[#F4F4F5] text-[var(--text-primary)]"
                : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <RotateCw className="w-4 h-4" />
            Lost ID Reprint Requests ({reprints.length})
          </button>
        </div>

        {/* TAB 1: ORDERS & TRACKING */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            <GuidedOrdersOverview viewerRole="school" />
            {orders.map((order) => {
              const isDelivered = order.status === "delivered";
              const isTransit = order.status === "dispatched";

              return (
                <div
                  key={order.id}
                  className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 shadow-2xs hover:border-[var(--border-subtle)] transition-colors"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="tabular-nums text-xs font-bold text-[var(--text-primary)]">
                          {order.id}
                        </span>
                        <StatusChip
                          status={
                            isDelivered
                              ? "approved"
                              : isTransit
                              ? "in_progress"
                              : "pending"
                          }
                          label={
                            isDelivered
                              ? "Delivered to Campus"
                              : isTransit
                              ? "In Transit (Out for Delivery)"
                              : "Under Print at Plant"
                          }
                        />
                      </div>
                      <h4 className="text-sm font-bold text-[var(--text-primary)] mt-1">
                        {order.batchName}
                      </h4>
                      <p className="text-xs text-[var(--text-muted)]">
                        Manufactured at:{" "}
                        <strong className="text-[var(--text-secondary)]">
                          {order.plantName}
                        </strong>
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="text-xs font-semibold text-[var(--text-primary)]">
                        Direct Invoicing:
                      </div>
                      <div className="tabular-nums text-sm font-bold text-blue-700">
                        {order.totalAmount}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        Invoice #{order.invoiceNumber}
                      </div>
                    </div>
                  </div>

                  {/* LOGISTICS & TRACKING STRIP */}
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div className="p-3 bg-[var(--bg-workspace)] rounded-lg">
                      <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider block">
                        Carrier & Tracking AWB
                      </span>
                      <div className="tabular-nums font-bold text-[var(--text-primary)] mt-0.5 flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5 text-blue-600" />
                        {order.trackingAwb}
                      </div>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {order.carrier}
                      </span>
                    </div>

                    <div className="p-3 bg-[var(--bg-workspace)] rounded-lg">
                      <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider block">
                        Card Volume
                      </span>
                      <div className="font-bold text-[var(--text-primary)] mt-0.5">
                        {order.quantity} PVC CR80 Cards
                      </div>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        Bundled with school lanyards
                      </span>
                    </div>

                    <div className="p-3 bg-[var(--bg-workspace)] rounded-lg">
                      <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider block">
                        Delivery Status
                      </span>
                      <div className="font-bold text-emerald-700 mt-0.5">
                        {isDelivered
                          ? `Delivered on ${order.estimatedDelivery}`
                          : `Estimated Delivery: ${order.estimatedDelivery}`}
                      </div>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        Sector XII Campus Gate 1
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: REPRINTS QUEUE */}
        {activeTab === "reprints" && (
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs overflow-hidden">
            <div className="p-4 bg-[var(--bg-workspace)] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Lost / Damaged ID Card Replacement Requests
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Authorized replacements incur standard ₹150 card replacement
                  fee billed directly to parent or school ledger.
                </p>
              </div>

              <button
                onClick={handleApproveReprintBatch}
                className="px-3.5 py-1.5 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white rounded-lg text-xs font-semibold hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] transition-colors shadow-2xs"
              >
                Authorize & Queue Batch ({reprints.length})
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[var(--bg-secondary)] border-b border-[var(--border-subtle)] text-[var(--text-secondary)] uppercase font-semibold">
                    <th className="py-2.5 px-3">Req ID</th>
                    <th className="py-2.5 px-3">Student Name</th>
                    <th className="py-2.5 px-3">Adm No</th>
                    <th className="py-2.5 px-3">Class/Sec</th>
                    <th className="py-2.5 px-3">Reported Reason</th>
                    <th className="py-2.5 px-3">Requested At</th>
                    <th className="py-2.5 px-3">Fee Status</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {reprints.map((item) => (
                    <tr key={item.id} className="hover:bg-[var(--bg-workspace)]">
                      <td className="py-2.5 px-3 tabular-nums font-medium text-[var(--text-primary)]">
                        {item.id}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-[var(--text-primary)]">
                        {item.studentName}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums text-[var(--text-muted)]">
                        {item.admissionNo}
                      </td>
                      <td className="py-2.5 px-3">
                        {item.classGrade} - {item.section}
                      </td>
                      <td className="py-2.5 px-3 text-[var(--text-secondary)]">
                        {item.reason}
                      </td>
                      <td className="py-2.5 px-3 text-[var(--text-muted)]">
                        {item.requestedAt}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {item.feeStatus}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <StatusChip
                          status={
                            item.status === "queued_for_print"
                              ? "in_progress"
                              : "pending"
                          }
                          label={
                            item.status === "queued_for_print"
                              ? "Queued for Print"
                              : "Pending Principal Auth"
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PLACE MANUFACTURING ORDER MODAL */}
        {showPlaceOrderModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 animate-in fade-in duration-150">
            <div className="bg-[var(--bg-card)] rounded-xl shadow-xl border border-[var(--border-subtle)] max-w-lg w-full p-6 animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between pb-3 mb-4">
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  Place ID Card Manufacturing Order
                </h3>
                <button
                  onClick={() => setShowPlaceOrderModal(false)}
                  className="text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handlePlaceOrder} className="space-y-4 text-xs">
                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">
                    Select Approved Cohort Batch *
                  </label>
                  <select
                    value={selectedCohort}
                    onChange={(e) => setSelectedCohort(e.target.value)}
                    className="w-full p-2.5 border border-[var(--border-subtle)] rounded-lg bg-[var(--bg-card)]"
                  >
                    <option value="Class 6 (All Sections)">
                      Class 6 (All Sections) - 125 Cards (Proof Approved)
                    </option>
                    <option value="Class 10 (CBSE Cohort)">
                      Class 10 (CBSE Cohort) - 135 Cards (Proof Approved)
                    </option>
                    <option value="Class 11 (Science & Commerce)">
                      Class 11 (Science & Commerce) - 110 Cards (Proof Approved)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">
                    Delivery Campus Address *
                  </label>
                  <textarea
                    rows={2}
                    value={deliveryCampus}
                    onChange={(e) => setDeliveryCampus(e.target.value)}
                    className="w-full p-2.5 border border-[var(--border-subtle)] rounded-lg text-xs"
                  />
                </div>

                <div className="p-3.5 bg-[var(--bg-workspace)] rounded-xl border border-[var(--border-subtle)] space-y-2">
                  <div className="font-semibold text-blue-900">
                    Direct Institutional Invoicing Summary:
                  </div>
                  <div className="flex justify-between text-blue-800">
                    <span>125 Premium Solid-Core CR80 Cards:</span>
                    <strong className="tabular-nums">₹5,625</strong>
                  </div>
                  <div className="flex justify-between text-blue-800">
                    <span>GST (18% Educational Identity ID):</span>
                    <strong className="tabular-nums">₹1,012</strong>
                  </div>
                  <div className="flex justify-between text-blue-900 font-bold border-t border-blue-200 pt-1">
                    <span>Total Direct Bill:</span>
                    <strong className="tabular-nums text-sm">₹6,637</strong>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowPlaceOrderModal(false)}
                    className="px-4 py-2 border border-[var(--border-subtle)] text-[var(--text-secondary)] rounded-lg hover:bg-[var(--bg-workspace)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white rounded-lg font-bold hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)]"
                  >
                    Dispatch Order to Plant
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </PageContainer>
    </AppShell>
  );
}

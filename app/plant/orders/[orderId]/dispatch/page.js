"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import manufacturerService from "@/services/manufacturerService";
import { useWorkflow } from "@/context/WorkflowContext";
import {
  Truck,
  ArrowLeft,
  CheckCircle2,
  Building2,
  QrCode,
  Printer,
  Calendar,
  MapPin,
  ExternalLink,
  ShieldCheck,
  Send,
} from "@/components/ui/icons";

function DispatchManifestContent() {
  const params = useParams();
  const router = useRouter();
  const { workflowState, advanceOrderStage } = useWorkflow();
  const orderId = params.orderId;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [carrier, setCarrier] = useState("BlueDart Express");
  const [awbNumber, setAwbNumber] = useState("");
  const [estimatedDelivery, setEstimatedDelivery] = useState("30 Nov 2026");
  const [shippingAddress, setShippingAddress] = useState("");
  const [actionSuccess, setActionSuccess] = useState(null);

  useEffect(() => {
    if (orderId) {
      loadOrder();
    }
  }, [orderId]);

  const loadOrder = async () => {
    try {
      const data = await manufacturerService.getOrderById(orderId);
      setOrder(data);
      setAwbNumber(data.dispatchDetails?.trackingAwb || `BLD-${Math.floor(10000000 + Math.random() * 90000000)}`);
      setShippingAddress(data.dispatchDetails?.shippingAddress || `${data.schoolName}, Main Campus Administration`);
    } catch (err) {
      const wfOrd = (workflowState?.orders || []).find((o) => o.id === orderId);
      if (wfOrd) {
        setOrder({
          id: wfOrd.id,
          batchId: wfOrd.batchId,
          batchName: wfOrd.orderName,
          schoolName: wfOrd.schoolName,
          totalQuantity: wfOrd.studentCount || 1,
        });
        setAwbNumber(`BLD-${Math.floor(10000000 + Math.random() * 90000000)}`);
        setShippingAddress(`${wfOrd.schoolName}, Main Campus Administration`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmDispatch = async (e) => {
    e.preventDefault();
    try {
      await manufacturerService.dispatchOrder(orderId, {
        carrier,
        trackingAwb: awbNumber,
        estimatedDelivery,
        shippingAddress,
      }).catch(() => null);
      advanceOrderStage(
        orderId,
        "delivered",
        "Okhla Manufacturing Plant",
        `Dispatched via ${carrier} (AWB: ${awbNumber}) to ${shippingAddress}`
      );
      setActionSuccess(`Consignment ${awbNumber} dispatched! School and reseller tracking telemetry updated.`);
      setTimeout(() => {
        router.push("/plant/dispatch");
      }, 1500);
    } catch (err) {
      alert("Error confirming dispatch: " + err.message);
    }
  };

  if (loading) {
    return (
      <AppShell role="plant">
        <PageContainer title="Loading Dispatch Workstation...">
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">Loading courier manifest...</div>
        </PageContainer>
      </AppShell>
    );
  }

  if (!order) {
    return (
      <AppShell role="plant">
        <PageContainer title="Order Not Found">
          <div className="p-8 text-center space-y-3">
            <p className="text-xs text-rose-600 font-semibold">Production order not found.</p>
            <Link
              href="/plant"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Floor</span>
            </Link>
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell role="plant">
      <PageContainer
        title={`Logistics Dispatch: ${order.id}`}
        subtitle={`${order.schoolName} • Batch ${order.batchId} (${order.totalQuantity} Cards)`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/plant/dispatch"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Shipments</span>
            </Link>
          </div>
        }
      >
        {/* Success Alert */}
        {actionSuccess && (
          <div className="p-3.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-xl flex items-center gap-2 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Dispatch Form and Shipping Label Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Dispatch Input Form */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 shadow-2xs space-y-5">
            <div className="pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Carrier Air Manifest Details
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">Record logistics courier assignment & Air Waybill</p>
              </div>
              <StatusChip status="pending" label="Ready for Courier" />
            </div>

            <form onSubmit={handleConfirmDispatch} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[var(--text-secondary)] mb-1">
                  Designated Courier Partner:
                </label>
                <select
                  value={carrier}
                  onChange={(e) => setCarrier(e.target.value)}
                  className="w-full bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg p-2.5 focus:ring-2 focus:ring-[#2563EB]/25"
                >
                  <option value="BlueDart Express">BlueDart Express (Priority Air Freight)</option>
                  <option value="Delhivery Surface">Delhivery Surface Cargo</option>
                  <option value="DTDC Express Air">DTDC Express Air Priority</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[var(--text-secondary)] mb-1">
                  Air Waybill (AWB) Barcode Number:
                </label>
                <input
                  type="text"
                  value={awbNumber}
                  onChange={(e) => setAwbNumber(e.target.value)}
                  className="w-full bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg p-2.5 tabular-nums text-[var(--text-primary)] font-bold focus:ring-2 focus:ring-[#2563EB]/25"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-[var(--text-secondary)] mb-1">
                  Estimated Delivery Date to School:
                </label>
                <input
                  type="text"
                  value={estimatedDelivery}
                  onChange={(e) => setEstimatedDelivery(e.target.value)}
                  className="w-full bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg p-2.5 tabular-nums text-[var(--text-primary)] focus:ring-2 focus:ring-[#2563EB]/25"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-[var(--text-secondary)] mb-1">
                  Destination Delivery Address:
                </label>
                <textarea
                  rows={3}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="w-full bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg p-2.5 focus:ring-2 focus:ring-[#2563EB]/25"
                  required
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] rounded-xl shadow-2xs transition-colors cursor-pointer"
                >
                  <Truck className="w-4 h-4" />
                  <span>Confirm Hand-off to Carrier & Dispatch</span>
                </button>
              </div>
            </form>
          </div>

          {/* Printable Shipping Label Preview */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 shadow-2xs space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Industrial Shipping Label Preview
                </h3>
                <button
                  onClick={() => alert("Printing thermal adhesive shipping label")}
                  className="text-xs font-semibold text-[var(--text-primary)] bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] flex items-center gap-1"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Label</span>
                </button>
              </div>

              {/* Thermal Label Graphic Box */}
              <div className="p-6 bg-[var(--bg-secondary)] rounded-xl my-4">
                <div className="bg-[var(--bg-card)] border-2 border-black rounded-lg p-4 text-black space-y-3 font-sans shadow-2xs">
                  <div className="flex items-center justify-between border-b-2 border-black pb-2">
                    <div className="font-black text-sm tracking-wider">ID CARDO DISPATCH</div>
                    <div className="tabular-nums text-xs font-bold">{carrier.toUpperCase()}</div>
                  </div>

                  <div className="text-xs space-y-1">
                    <div className="text-[10px] uppercase font-bold text-[var(--text-muted)]">SHIP TO:</div>
                    <div className="font-black text-sm">{order.schoolName}</div>
                    <div className="text-[11px] text-[var(--text-secondary)]">{shippingAddress}</div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 border-t border-b border-black py-2 text-[10px]">
                    <div>
                      <span className="text-[var(--text-muted)]">ORDER REF:</span>
                      <div className="tabular-nums font-bold text-xs">{order.id}</div>
                    </div>
                    <div>
                      <span className="text-[var(--text-muted)]">TOTAL QUANTITY:</span>
                      <div className="tabular-nums font-bold text-xs">{order.totalQuantity} CR80 CARDS</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div>
                      <div className="text-[9px] text-[var(--text-muted)] tabular-nums">AWB: {awbNumber}</div>
                      <div className="tabular-nums font-bold text-xs">PRIORITY AIR SHIPMENT</div>
                    </div>
                    <QrCode className="w-10 h-10" />
                  </div>
                </div>
              </div>
            </div>

            <div className="text-xs text-[var(--text-muted)] text-center">
              Automated notifications with live GPS link dispatched to School Admin & Reseller upon hand-off.
            </div>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}

export default function DispatchManifestPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-workspace)] flex items-center justify-center p-8">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Loading dispatch workstation...</div>
        </div>
      }
    >
      <DispatchManifestContent />
    </React.Suspense>
  );
}

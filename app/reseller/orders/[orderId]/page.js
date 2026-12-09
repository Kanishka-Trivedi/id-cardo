"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import resellerService from "@/services/resellerService";
import {
  Package,
  ArrowLeft,
  Truck,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Printer,
  ShieldCheck,
  Hash,
  ExternalLink,
} from "@/components/ui/icons";

function OrderDetailContent() {
  const params = useParams();
  const orderId = params.orderId;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) {
      loadOrder();
    }
  }, [orderId]);

  const loadOrder = async () => {
    try {
      const data = await resellerService.getOrderById(orderId);
      setOrder(data);
    } catch (err) {
      console.error("Order not found:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AppShell role="reseller">
        <PageContainer title="Loading Order...">
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">Loading order information...</div>
        </PageContainer>
      </AppShell>
    );
  }

  if (!order) {
    return (
      <AppShell role="reseller">
        <PageContainer title="Order Not Found">
          <div className="p-8 text-center space-y-3">
            <p className="text-xs text-rose-600 font-semibold">The requested manufacturing order could not be located.</p>
            <Link
              href="/reseller/orders"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Orders</span>
            </Link>
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell role="reseller">
      <PageContainer
        title={`Manufacturing Order: ${order.id}`}
        subtitle={`${order.schoolName} • Quantity: ${order.quantity} Cards`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/reseller/orders"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Orders</span>
            </Link>

            <Link
              href={`/reseller/tracking?awb=${order.trackingAwb}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] rounded-lg hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] shadow-2xs transition-colors"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Track with BlueDart</span>
            </Link>
          </div>
        }
      >
        {/* Order Details Header Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs space-y-1">
            <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">Batch Reference</div>
            <Link
              href={`/reseller/batches/${order.batchId}`}
              className="text-xs font-bold text-amber-600 hover:underline block"
            >
              {order.batchId}
            </Link>
            <div className="text-[11px] text-[var(--text-secondary)] truncate">{order.batchName}</div>
          </div>

          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs space-y-1">
            <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">Manufacturing Plant</div>
            <div className="text-xs font-bold text-[var(--text-primary)]">{order.plantName}</div>
            <div className="text-[10px] text-emerald-700 font-medium">Pre-press QC: Passed</div>
          </div>

          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs space-y-1">
            <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">Logistics Courier</div>
            <div className="text-xs font-bold text-[var(--text-primary)]">{order.carrier}</div>
            <div className="tabular-nums text-[11px] text-[var(--text-secondary)]">AWB: {order.trackingAwb}</div>
          </div>

          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs space-y-1">
            <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">Dispatch Status</div>
            <div className="mt-0.5">
              <StatusChip
                status={order.status === "delivered" ? "approved" : "active"}
                label={order.status === "delivered" ? "Delivered" : "In Transit"}
              />
            </div>
            <div className="text-[10px] text-[var(--text-muted)]">Est. Delivery: {order.estimatedDelivery}</div>
          </div>
        </div>

        {/* Cryptographic Pre-Press Integrity */}
        <div className="p-4 bg-slate-900 text-white rounded-xl shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="font-semibold text-slate-200">Print Payload Cryptographic Hash (SHA-256)</span>
            </div>
            <span className="text-[10px] text-emerald-400 font-medium bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
              Validated by Plant RIP Engine
            </span>
          </div>
          <div className="tabular-nums text-xs text-amber-300 bg-slate-800/80 p-2.5 rounded-lg border border-slate-700 break-all select-all">
            {order.fileIntegrityHash}
          </div>
        </div>

        {/* Industrial Manufacturing Lifecycle */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 shadow-2xs space-y-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Industrial Print & Dispatch Pipeline
          </h3>

          <div className="space-y-4 text-xs">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="font-semibold text-[var(--text-primary)]">Batch Digital Approval by School Principal</div>
                <div className="text-[11px] text-[var(--text-muted)]">28 Nov 2026, 04:15 PM • Dr. Sunita Rao</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="font-semibold text-[var(--text-primary)]">Unwatermarked 300 DPI Dye-Sub File Stream Released (D2)</div>
                <div className="text-[11px] text-[var(--text-muted)]">28 Nov 2026, 04:16 PM • Secure encrypted API push to Plant Hub</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="font-semibold text-[var(--text-primary)]">CMYK Dye-Sublimation Card Printing & Over-Lamination</div>
                <div className="text-[11px] text-[var(--text-muted)]">28 Nov 2026, 08:30 PM • Line #4 (Apex Secure Print Hub)</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="font-semibold text-[var(--text-primary)]">Quality Assurance Sampling & BlueDart Express Handoff</div>
                <div className="text-[11px] text-[var(--text-muted)]">28 Nov 2026, 11:30 PM • AWB {order.trackingAwb}</div>
              </div>
            </div>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}

export default function ResellerOrderDetailPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-workspace)] flex items-center justify-center p-8">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Loading order details...</div>
        </div>
      }
    >
      <OrderDetailContent />
    </React.Suspense>
  );
}

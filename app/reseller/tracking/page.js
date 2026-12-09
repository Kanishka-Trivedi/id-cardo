"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import {
  Truck,
  Search,
  Package,
  CheckCircle2,
  Clock,
  MapPin,
  Building2,
  Phone,
  ShieldCheck,
  ArrowRight,
  ExternalLink,
} from "@/components/ui/icons";

function ShipmentTrackingContent() {
  const searchParams = useSearchParams();
  const initialAwb = searchParams.get("awb") || "BLD-90281921";

  const [awbInput, setAwbInput] = useState(initialAwb);
  const [activeAwb, setActiveAwb] = useState(initialAwb);

  // Mock shipments for tracking
  const shipments = {
    "BLD-90281921": {
      awb: "BLD-90281921",
      carrier: "BlueDart Express (Air Priority)",
      orderId: "ORD-2026-881",
      schoolName: "Delhi Public School, R.K. Puram",
      destination: "Sector XII, R.K. Puram, New Delhi - 110022",
      origin: "Apex Secure Print Hub, Okhla Phase III",
      packageWeight: "3.4 kg (125 CR80 Cards + Woven Lanyards)",
      status: "out_for_delivery",
      statusLabel: "Out for Delivery",
      estimatedDelivery: "Today by 04:00 PM",
      riderName: "Rakesh Kumar",
      riderPhone: "+91 98100 23456",
      checkpoints: [
        {
          time: "29 Nov 2026, 08:30 AM",
          location: "South Delhi Delivery Centre, Okhla",
          status: "Out for delivery with courier associate Rakesh Kumar.",
          completed: true,
        },
        {
          time: "29 Nov 2026, 02:15 AM",
          location: "Delhi Air Transit Hub (DEL-HUB-01)",
          status: "Processed and sorted to Sector 12 RKP dispatch route.",
          completed: true,
        },
        {
          time: "28 Nov 2026, 11:30 PM",
          location: "Apex Secure Print Hub, Okhla Phase-III",
          status: "Package sealed, weighed and handed over to BlueDart courier vehicle.",
          completed: true,
        },
        {
          time: "28 Nov 2026, 08:30 PM",
          location: "Plant Quality Station",
          status: "100% QA Inspection & Tamper-Evident Bag Sealed.",
          completed: true,
        },
      ],
    },
    "BLD-89110294": {
      awb: "BLD-89110294",
      carrier: "BlueDart Express",
      orderId: "ORD-2026-880",
      schoolName: "Springdales School, Dhaula Kuan",
      destination: "Benito Juarez Marg, Dhaula Kuan, New Delhi - 110021",
      origin: "ID Cardo NCR Central Print Facility",
      packageWeight: "12.8 kg (520 CR80 Cards)",
      status: "delivered",
      statusLabel: "Delivered & Signed",
      estimatedDelivery: "Delivered on 24 Nov 2026",
      signedBy: "Sh. Ramesh Chandra (Office Superintendent)",
      checkpoints: [
        {
          time: "24 Nov 2026, 03:15 PM",
          location: "Springdales School Front Office",
          status: "Successfully delivered. Signed by Sh. Ramesh Chandra.",
          completed: true,
        },
        {
          time: "24 Nov 2026, 09:00 AM",
          location: "Dhaula Kuan Dispatch Facility",
          status: "Out for delivery.",
          completed: true,
        },
        {
          time: "22 Nov 2026, 04:00 PM",
          location: "ID Cardo NCR Central Print Facility",
          status: "Shipment generated and dispatched.",
          completed: true,
        },
      ],
    },
  };

  const shipment = shipments[activeAwb] || shipments["BLD-90281921"];

  const handleSearch = (e) => {
    e.preventDefault();
    if (awbInput.trim()) {
      setActiveAwb(awbInput.trim());
    }
  };

  return (
    <AppShell role="reseller">
      <PageContainer
        title="Consignment Tracking"
        subtitle="Real-time courier telematics via BlueDart Express logistics integration for manufactured ID card consignments"
      >
        {/* Search AWB Bar */}
        <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
          <form onSubmit={handleSearch} className="flex items-center gap-2 w-full sm:w-96">
            <div className="relative flex-1">
              <Truck className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Enter BlueDart Air Waybill (e.g. BLD-90281921)..."
                value={awbInput}
                onChange={(e) => setAwbInput(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 tabular-nums"
              />
            </div>
            <button
              type="submit"
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] rounded-lg hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] shadow-2xs"
            >
              Track
            </button>
          </form>

          {/* Quick AWB Switcher */}
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <span>Quick Select:</span>
            <button
              onClick={() => {
                setAwbInput("BLD-90281921");
                setActiveAwb("BLD-90281921");
              }}
              className="tabular-nums text-amber-700 hover:underline font-semibold"
            >
              BLD-90281921 (DPS)
            </button>
            <span>•</span>
            <button
              onClick={() => {
                setAwbInput("BLD-89110294");
                setActiveAwb("BLD-89110294");
              }}
              className="tabular-nums text-[var(--text-secondary)] hover:underline"
            >
              BLD-89110294 (Springdales)
            </button>
          </div>
        </div>

        {/* Consignment Status Banner Card */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-6 shadow-2xs space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
            <div>
              <div className="flex items-center gap-2">
                <span className="tabular-nums text-sm font-bold text-[var(--text-primary)]">{shipment.awb}</span>
                <span className="text-xs text-[var(--text-muted)]">({shipment.carrier})</span>
              </div>
              <div className="text-xs text-[var(--text-secondary)] mt-1 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span>Destination: <strong className="text-[var(--text-primary)]">{shipment.schoolName}</strong></span>
              </div>
            </div>

            <div className="text-right">
              <StatusChip
                status={shipment.status === "delivered" ? "approved" : "active"}
                label={shipment.statusLabel}
              />
              <div className="text-xs text-[var(--text-secondary)] font-semibold mt-1">
                {shipment.estimatedDelivery}
              </div>
            </div>
          </div>

          {/* Consignment Meta Information */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs bg-[var(--bg-workspace)] p-4 rounded-xl border border-[var(--border-subtle)]">
            <div>
              <div className="text-[var(--text-muted)] font-medium">Origin Facility:</div>
              <div className="font-semibold text-[var(--text-primary)] mt-0.5">{shipment.origin}</div>
            </div>
            <div>
              <div className="text-[var(--text-muted)] font-medium">Delivery Destination:</div>
              <div className="font-semibold text-[var(--text-primary)] mt-0.5">{shipment.destination}</div>
            </div>
            <div>
              <div className="text-[var(--text-muted)] font-medium">Package Weight & Volume:</div>
              <div className="font-semibold text-[var(--text-primary)] mt-0.5">{shipment.packageWeight}</div>
            </div>
          </div>

          {/* Courier Rider Callout if out for delivery */}
          {shipment.riderName && (
            <div className="p-3.5 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-xl flex items-center justify-between text-xs text-[var(--text-primary)]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#18181B] dark:bg-[#2C303A] text-white flex items-center justify-center font-semibold">
                  RK
                </div>
                <div>
                  <div className="font-semibold">Assigned Delivery Associate: {shipment.riderName}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Vehicle: BlueDart Smart Courier Van #DL-1VA-9901</div>
                </div>
              </div>
              <a
                href={`tel:${shipment.riderPhone}`}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-subtle)] font-medium rounded-lg hover:bg-[var(--bg-hover)] shadow-2xs transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call {shipment.riderPhone}</span>
              </a>
            </div>
          )}

          {/* Checkpoint Timeline */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">
              Transit Progress & Electronic Checkpoints
            </h4>

            <div className="space-y-4 border-l-2 border-[var(--border-subtle)] ml-3 pl-4">
              {shipment.checkpoints.map((cp, idx) => (
                <div key={idx} className="relative">
                  <div className="absolute -left-[23px] top-0 w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-[var(--bg-card)]" />
                  <div className="text-xs">
                    <div className="font-bold text-[var(--text-primary)]">{cp.status}</div>
                    <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {cp.time} • <span className="font-medium text-[var(--text-secondary)]">{cp.location}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Signed POD if Delivered */}
          {shipment.signedBy && (
            <div className="p-4 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-xl flex items-center justify-between text-xs text-[var(--text-primary)]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <div>
                  <div className="font-bold">Electronic Proof of Delivery (POD) Confirmed</div>
                  <div className="text-[11px] text-emerald-800">Received & Signed by: {shipment.signedBy}</div>
                </div>
              </div>
              <button
                onClick={() => alert("Downloading signed BlueDart digital manifest POD")}
                className="px-3 py-1.5 bg-[var(--bg-card)] text-emerald-800 border border-emerald-300 font-semibold rounded-lg hover:bg-emerald-100"
              >
                Download Signed POD
              </button>
            </div>
          )}
        </div>
      </PageContainer>
    </AppShell>
  );
}

export default function ResellerShipmentTrackingPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-workspace)] flex items-center justify-center p-8">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Loading tracking data...</div>
        </div>
      }
    >
      <ShipmentTrackingContent />
    </React.Suspense>
  );
}

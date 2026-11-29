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
} from "lucide-react";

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
    <AppShell currentRole="reseller">
      <PageContainer
        title="Consignment Tracking"
        subtitle="Real-time courier telematics via BlueDart Express logistics integration for manufactured ID card consignments"
      >
        {/* Search AWB Bar */}
        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
          <form onSubmit={handleSearch} className="flex items-center gap-2 w-full sm:w-96">
            <div className="relative flex-1">
              <Truck className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Enter BlueDart Air Waybill (e.g. BLD-90281921)..."
                value={awbInput}
                onChange={(e) => setAwbInput(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-amber-600 rounded-lg hover:bg-amber-700 shadow-sm"
            >
              Track
            </button>
          </form>

          {/* Quick AWB Switcher */}
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Quick Select:</span>
            <button
              onClick={() => {
                setAwbInput("BLD-90281921");
                setActiveAwb("BLD-90281921");
              }}
              className="font-mono text-amber-700 hover:underline font-semibold"
            >
              BLD-90281921 (DPS)
            </button>
            <span>•</span>
            <button
              onClick={() => {
                setAwbInput("BLD-89110294");
                setActiveAwb("BLD-89110294");
              }}
              className="font-mono text-slate-600 hover:underline"
            >
              BLD-89110294 (Springdales)
            </button>
          </div>
        </div>

        {/* Consignment Status Banner Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-slate-900">{shipment.awb}</span>
                <span className="text-xs text-slate-500">({shipment.carrier})</span>
              </div>
              <div className="text-xs text-slate-600 mt-1 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <span>Destination: <strong className="text-slate-800">{shipment.schoolName}</strong></span>
              </div>
            </div>

            <div className="text-right">
              <StatusChip
                status={shipment.status === "delivered" ? "approved" : "active"}
                label={shipment.statusLabel}
              />
              <div className="text-xs text-amber-800 font-semibold mt-1">
                {shipment.estimatedDelivery}
              </div>
            </div>
          </div>

          {/* Consignment Meta Information */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <div className="text-slate-500 font-medium">Origin Facility:</div>
              <div className="font-semibold text-slate-800 mt-0.5">{shipment.origin}</div>
            </div>
            <div>
              <div className="text-slate-500 font-medium">Delivery Destination:</div>
              <div className="font-semibold text-slate-800 mt-0.5">{shipment.destination}</div>
            </div>
            <div>
              <div className="text-slate-500 font-medium">Package Weight & Volume:</div>
              <div className="font-semibold text-slate-800 mt-0.5">{shipment.packageWeight}</div>
            </div>
          </div>

          {/* Courier Rider Callout if out for delivery */}
          {shipment.riderName && (
            <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-between text-xs text-amber-900">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-amber-600 text-white flex items-center justify-center font-bold">
                  RK
                </div>
                <div>
                  <div className="font-bold">Assigned Delivery Associate: {shipment.riderName}</div>
                  <div className="text-[11px] text-amber-800">Vehicle: BlueDart Smart Courier Van #DL-1VA-9901</div>
                </div>
              </div>
              <a
                href={`tel:${shipment.riderPhone}`}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-white text-amber-700 border border-amber-300 font-semibold rounded-lg hover:bg-amber-50 shadow-sm"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call {shipment.riderPhone}</span>
              </a>
            </div>
          )}

          {/* Checkpoint Timeline */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Transit Progress & Electronic Checkpoints
            </h4>

            <div className="space-y-4 border-l-2 border-slate-200 ml-3 pl-4">
              {shipment.checkpoints.map((cp, idx) => (
                <div key={idx} className="relative">
                  <div className="absolute -left-[23px] top-0 w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-white" />
                  <div className="text-xs">
                    <div className="font-bold text-slate-800">{cp.status}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {cp.time} • <span className="font-medium text-slate-600">{cp.location}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Signed POD if Delivered */}
          {shipment.signedBy && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-900">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <div>
                  <div className="font-bold">Electronic Proof of Delivery (POD) Confirmed</div>
                  <div className="text-[11px] text-emerald-800">Received & Signed by: {shipment.signedBy}</div>
                </div>
              </div>
              <button
                onClick={() => alert("Downloading signed BlueDart digital manifest POD")}
                className="px-3 py-1.5 bg-white text-emerald-800 border border-emerald-300 font-semibold rounded-lg hover:bg-emerald-100"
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
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
          <div className="text-xs font-semibold text-slate-400">Loading tracking data...</div>
        </div>
      }
    >
      <ShipmentTrackingContent />
    </React.Suspense>
  );
}

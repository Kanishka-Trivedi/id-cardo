"use client";

import React from "react";
import Card from "@/components/ui/Card";
import StatusChip from "@/components/ui/StatusChip";
import Button from "@/components/ui/Button";
import { Store, MapPin, Building2, Package, ArrowRight, ShieldCheck, AlertTriangle } from "lucide-react";
import { RESELLER_NETWORK_SUMMARY } from "@/data/mockAdminData";
import Link from "next/link";

export default function ResellerNetworkSummary({
  resellers = RESELLER_NETWORK_SUMMARY,
  zoneName = "All India",
  totalCount = 18,
}) {
  return (
    <Card>
      <Card.Header>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Card.Title>Reseller Network Overview (§4.1)</Card.Title>
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                {totalCount} Resellers {zoneName !== "All India (National)" ? `(${zoneName.split(" ")[0]})` : "Total"}
              </span>
            </div>
            <Card.Description>
              Centrally managed partner network. Every reseller holds an immutable, never-reused Reseller ID and assigned territory boundaries.
            </Card.Description>
          </div>

          <Link href="/admin/resellers">
            <Button variant="secondary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
              Full Directory
            </Button>
          </Link>
        </div>
      </Card.Header>

      <Card.Body className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm" aria-label="Reseller Partner Network">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                <th className="py-3 px-4">Reseller & Permanent ID</th>
                <th className="py-3 px-4">Assigned Territory</th>
                <th className="py-3 px-4 text-center">Schools</th>
                <th className="py-3 px-4 text-center">Live Orders</th>
                <th className="py-3 px-4">Production Capacity</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {resellers.slice(0, 5).map((reseller) => {
                const capacityNum = parseInt(reseller.capacity, 10) || 0;
                const capacityColor =
                  capacityNum > 85 ? "bg-amber-500" : capacityNum > 50 ? "bg-emerald-500" : "bg-blue-500";

                return (
                  <tr key={reseller.id} className="hover:bg-slate-50/60 transition-colors">
                    {/* Name & ID */}
                    <td className="py-3.5 px-4">
                      <div>
                        <div className="font-semibold text-slate-900 text-sm hover:text-blue-600 cursor-pointer">
                          {reseller.name}
                        </div>
                        <div className="text-[11px] font-mono font-bold text-amber-700">
                          {reseller.id}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Contact: {reseller.owner}
                        </div>
                      </div>
                    </td>

                    {/* Territory */}
                    <td className="py-3.5 px-4 text-xs text-slate-600 max-w-xs">
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                        <span className="truncate">{reseller.primaryTerritory}</span>
                      </div>
                    </td>

                    {/* Assigned Schools */}
                    <td className="py-3.5 px-4 text-center">
                      <span className="font-semibold text-slate-800 text-xs sm:text-sm">
                        {reseller.assignedSchools}
                      </span>
                    </td>

                    {/* Active Orders */}
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold text-xs font-mono">
                        {reseller.activeOrders}
                      </span>
                    </td>

                    {/* Capacity Bar */}
                    <td className="py-3.5 px-4">
                      <div className="space-y-1 w-28">
                        <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                          <span>Load:</span>
                          <span className="font-semibold text-slate-700">{reseller.capacity}</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${capacityColor}`} style={{ width: reseller.capacity }} />
                        </div>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 text-right">
                      <StatusChip status={reseller.status} size="sm" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card.Body>

      <Card.Footer className="flex flex-col sm:flex-row items-center justify-between gap-2">
        <span className="text-xs text-slate-500">
          Rule §2.1: Reseller IDs are permanently bound, unique nationwide, and never reused even if deactivated.
        </span>
        <span className="text-xs font-semibold text-amber-700 font-mono">
          14 Active · 2 KYC Under Review · 2 Suspended
        </span>
      </Card.Footer>
    </Card>
  );
}

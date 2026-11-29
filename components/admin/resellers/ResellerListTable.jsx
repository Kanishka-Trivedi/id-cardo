"use client";

import React, { useState } from "react";
import StatusChip from "@/components/ui/StatusChip";
import Button from "@/components/ui/Button";
import {
  Store,
  MapPin,
  Building2,
  Package,
  ShieldCheck,
  ShieldAlert,
  ArrowUpDown,
  ExternalLink,
  ChevronRight,
  MoreVertical,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
} from "lucide-react";

export default function ResellerListTable({
  resellers = [],
  onSelectReseller,
  onChangeStatus,
  onManageTerritory,
}) {
  const [sortField, setSortField] = useState("name");
  const [sortDirection, setSortDirection] = useState("asc");

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sortedResellers = [...resellers].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];

    if (sortField === "capacity") {
      aVal = a.capacity || 0;
      bVal = b.capacity || 0;
    } else if (sortField === "assignedSchools") {
      aVal = a.assignedSchoolsCount || 0;
      bVal = b.assignedSchoolsCount || 0;
    } else {
      aVal = String(aVal || "").toLowerCase();
      bVal = String(bVal || "").toLowerCase();
    }

    if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
    if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
    return 0;
  });

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs sm:text-sm" aria-label="Reseller Partner Directory">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wide">
              {/* Reseller & ID */}
              <th className="py-3 px-4 cursor-pointer hover:bg-slate-100/70" onClick={() => handleSort("name")}>
                <div className="flex items-center gap-1.5">
                  <span>Reseller & Permanent ID</span>
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </th>

              {/* Territory */}
              <th className="py-3 px-4">
                <span>Primary Territory & PINs</span>
              </th>

              {/* Workload */}
              <th
                className="py-3 px-4 text-center cursor-pointer hover:bg-slate-100/70"
                onClick={() => handleSort("assignedSchools")}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <span>Schools</span>
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </th>

              <th className="py-3 px-4 text-center">
                <span>Active Batches</span>
              </th>

              {/* Capacity */}
              <th
                className="py-3 px-4 cursor-pointer hover:bg-slate-100/70"
                onClick={() => handleSort("capacity")}
              >
                <div className="flex items-center gap-1.5">
                  <span>Capacity Load</span>
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </th>

              {/* Compliance & KYC */}
              <th className="py-3 px-4">
                <span>KYC & DPA</span>
              </th>

              {/* Status */}
              <th
                className="py-3 px-4 text-center cursor-pointer hover:bg-slate-100/70"
                onClick={() => handleSort("status")}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <span>Status</span>
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </th>

              {/* Actions */}
              <th className="py-3 px-4 text-right">
                <span>Actions</span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {sortedResellers.map((reseller) => {
              const capacityNum = reseller.capacity || 0;
              const capacityBarColor =
                capacityNum > 85
                  ? "bg-rose-500"
                  : capacityNum > 70
                  ? "bg-amber-500"
                  : capacityNum > 0
                  ? "bg-emerald-500"
                  : "bg-slate-300";

              return (
                <tr
                  key={reseller.id}
                  className="hover:bg-slate-50/70 transition-colors group cursor-pointer"
                  onClick={() => onSelectReseller?.(reseller)}
                >
                  {/* Name, Trade Name & Permanent ID */}
                  <td className="py-3.5 px-4 max-w-xs">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-900 text-sm group-hover:text-violet-600 transition-colors">
                          {reseller.name}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="font-mono text-[11px] font-bold text-violet-700 bg-violet-50 px-1.5 py-0.2 rounded border border-violet-200">
                          {reseller.id}
                        </span>
                        <span className="text-[11px] text-slate-500 font-medium truncate">
                          {reseller.tradeName}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                        Owner: {reseller.owner} · {reseller.city}, {reseller.state}
                      </div>
                    </div>
                  </td>

                  {/* Primary Territory & PINs */}
                  <td className="py-3.5 px-4 text-xs text-slate-600 max-w-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 font-medium text-slate-800">
                        <MapPin className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                        <span className="truncate">{reseller.territory.description}</span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-semibold bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded">
                          {reseller.primaryZone}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">
                          {reseller.territory.pins.length} PINs mapped
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Assigned Schools */}
                  <td className="py-3.5 px-4 text-center">
                    <span className="font-bold text-slate-800 text-sm">
                      {reseller.assignedSchoolsCount}
                    </span>
                    <div className="text-[10px] text-slate-400">Schools</div>
                  </td>

                  {/* Active Orders */}
                  <td className="py-3.5 px-4 text-center">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold font-mono ${
                        reseller.activeOrdersCount > 0
                          ? "bg-violet-50 text-violet-700 border border-violet-200"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {reseller.activeOrdersCount}
                    </span>
                  </td>

                  {/* Capacity Load Gauge */}
                  <td className="py-3.5 px-4">
                    <div className="space-y-1 min-w-[100px]">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700 font-mono">
                          {reseller.capacity}%
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {reseller.capacity > 85 ? "Overload" : reseller.capacity > 0 ? "Normal" : "Idle"}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${capacityBarColor}`}
                          style={{ width: `${Math.min(reseller.capacity, 100)}%` }}
                        />
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {reseller.cardsDelivered} cards
                      </div>
                    </div>
                  </td>

                  {/* KYC & Compliance */}
                  <td className="py-3.5 px-4 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        {reseller.kyc.dpaSigned ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            DPA Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-50 px-1.5 py-0.2 rounded border border-rose-200">
                            <ShieldAlert className="w-3 h-3 text-rose-600" />
                            DPA Flagged
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500">
                        GST: {reseller.kyc.gstin}
                      </div>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-4 text-center">
                    <StatusChip status={reseller.status} size="sm" />
                  </td>

                  {/* Actions */}
                  <td
                    className="py-3.5 px-4 text-right"
                    onClick={(e) => e.stopPropagation()} // Prevent row click
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onSelectReseller?.(reseller)}
                        className="text-xs text-slate-600 hover:text-violet-600"
                      >
                        Dossier
                      </Button>

                      {reseller.status === "pending" && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => onChangeStatus?.(reseller, "active")}
                          className="text-xs text-amber-700 bg-amber-50 hover:bg-amber-100 border-amber-200"
                        >
                          Approve
                        </Button>
                      )}

                      {reseller.status === "active" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onChangeStatus?.(reseller, "suspended")}
                          className="text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        >
                          Suspend
                        </Button>
                      )}

                      {reseller.status === "suspended" && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => onChangeStatus?.(reseller, "active")}
                          className="text-xs text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border-emerald-200"
                        >
                          Reinstate
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

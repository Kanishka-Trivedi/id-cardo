"use client";

import React from "react";
import Card from "@/components/ui/Card";
import { Store, CheckCircle2, Clock, AlertTriangle, Cpu, TrendingUp } from "lucide-react";

export default function ResellerKpiStrip({ stats, onFilterStatus }) {
  const cards = [
    {
      id: "total",
      label: "Total Registered Partners",
      value: stats.total,
      subtext: "Immutable Reseller IDs issued",
      icon: Store,
      accent: "text-slate-700 bg-slate-50 border-slate-200",
      statusKey: "all",
    },
    {
      id: "active",
      label: "Active & Operational",
      value: stats.active,
      subtext: `${stats.totalAssignedSchools} verified schools allocated`,
      icon: CheckCircle2,
      accent: "text-emerald-700 bg-emerald-50 border-emerald-200",
      statusKey: "active",
    },
    {
      id: "pending",
      label: "Pending KYC Review",
      value: stats.pending,
      subtext: "Requires 2nd Admin approval (Flow 1)",
      icon: Clock,
      accent: "text-amber-700 bg-amber-50 border-amber-200",
      statusKey: "pending",
    },
    {
      id: "suspended",
      label: "Suspended / Flagged",
      value: stats.suspended,
      subtext: "Data grants revoked immediately (Flow 13)",
      icon: AlertTriangle,
      accent: "text-rose-700 bg-rose-50 border-rose-200",
      statusKey: "suspended",
    },
    {
      id: "capacity",
      label: "Fleet Capacity Utilization",
      value: `${stats.avgCapacity}%`,
      subtext: `${stats.totalActiveOrders} live production batches`,
      icon: Cpu,
      accent: "text-violet-700 bg-violet-50 border-violet-200",
      statusKey: null,
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <Card
            key={c.id}
            className={`p-4 transition-all border-slate-200/90 ${
              c.statusKey ? "hover:shadow-sm cursor-pointer group" : ""
            }`}
            onClick={() => c.statusKey && onFilterStatus?.(c.statusKey)}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide truncate">
                {c.label}
              </span>
              <div className={`p-1.5 rounded-lg border ${c.accent}`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {c.value}
            </div>

            <div className="mt-1 text-[11px] text-slate-500 truncate font-medium">
              {c.subtext}
            </div>
          </Card>
        );
      })}
    </div>
  );
}

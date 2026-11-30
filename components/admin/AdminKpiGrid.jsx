"use client";

import React from "react";
import Card from "@/components/ui/Card";
import { TrendingUp, TrendingDown, Minus, ArrowRight } from "lucide-react";
import { ADMIN_KPIS } from "@/data/mockAdminData";

export default function AdminKpiGrid({ kpis = ADMIN_KPIS, onCardClick }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
      {kpis.map((kpi) => (
        <Card
          key={kpi.id}
          className="p-5 hover:shadow-md transition-all cursor-pointer group border-slate-200/90"
          onClick={() => onCardClick?.(kpi)}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              {kpi.label}
            </span>
            <div className={`p-1.5 rounded-lg border text-xs font-bold ${kpi.accent}`}>
              {kpi.change}
            </div>
          </div>

          <div className="flex items-baseline justify-between">
            <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {kpi.value}
            </div>
            {kpi.trend === "up" && (
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            )}
            {kpi.trend === "down" && (
              <TrendingDown className="w-4 h-4 text-rose-600" />
            )}
            {kpi.trend === "neutral" && (
              <Minus className="w-4 h-4 text-slate-400" />
            )}
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs flex-wrap">
            <span className="text-slate-500 font-medium">{kpi.period}</span>
            <span className="font-semibold text-slate-800 bg-slate-100/90 border border-slate-200/60 px-2 py-0.5 rounded text-[11px] whitespace-normal">
              {kpi.metricMeta}
            </span>
          </div>
        </Card>
      ))}
    </div>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import EmptyState from "@/components/ui/EmptyState";
import {
  MagnifyingGlassIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CaretDownIcon,
  DotsThreeIcon,
  PlusIcon,
  CheckCircleIcon,
  ClockIcon,
  WarningIcon,
  InfoIcon,
  ArrowCounterClockwiseIcon,
} from "@phosphor-icons/react";

const TONE_BADGES = {
  emerald: "bg-[#E9DFCF] text-[#4E6E58] border-[#D9CDB8]",
  blue: "bg-[#E9DFCF] text-[#8A5A2B] border-[#D9CDB8]",
  amber: "bg-[#E9DFCF] text-[#B5651D] border-[#D9CDB8]",
  violet: "bg-[#E9DFCF] text-[#8A5A2B] border-[#D9CDB8]",
  cyan: "bg-[#E9DFCF] text-[#8A5A2B] border-[#D9CDB8]",
  rose: "bg-[#F5E4E1] text-[#A84A3A] border-[#E0C2BC]",
  slate: "bg-[#E9DFCF] text-[#7A6A58] border-[#D9CDB8]",
};

const ICON_TONES = {
  emerald: "text-[#4E6E58]",
  blue: "text-[#8A5A2B]",
  amber: "text-[#B5651D]",
  violet: "text-[#8A5A2B]",
  cyan: "text-[#8A5A2B]",
  rose: "text-[#A84A3A]",
  slate: "text-[#2B2118]",
};

const SEGMENT_COLORS = {
  emerald: "#4E6E58",
  blue: "#8A5A2B",
  amber: "#B5651D",
  violet: "#6D4322",
  cyan: "#C89F72",
  rose: "#A84A3A",
};

const DOT_CLASSES = {
  emerald: "bg-[#4E6E58]",
  blue: "bg-[#8A5A2B]",
  amber: "bg-[#B5651D]",
  violet: "bg-[#6D4322]",
  cyan: "bg-[#C89F72]",
  rose: "bg-[#A84A3A]",
};

/**
 * Renders an inline multi-segment SVG ring chart without external chart dependencies.
 */
function DonutBreakdownChart({ segments = [], centerLabel = "Total", centerValue = "0" }) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, seg) => sum + (Number(seg.rawValue) || 0), 0) || 1;

  let cumulativeOffset = 0;

  return (
    <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="#EBE2D5"
          strokeWidth="10"
        />
        {segments.map((seg, idx) => {
          const fraction = (Number(seg.rawValue) || 0) / total;
          const dashLength = Math.max(0, fraction * circumference - 3);
          const strokeDasharray = `${dashLength} ${circumference}`;
          const strokeDashoffset = -cumulativeOffset;
          cumulativeOffset += fraction * circumference;
          return (
            <circle
              key={idx}
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={SEGMENT_COLORS[seg.tone] || SEGMENT_COLORS.blue}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
        <span className="text-[10px] font-medium text-[#7A6A58] leading-none">{centerLabel}</span>
        <span className="text-sm font-bold text-[#2B2118] mt-1 tabular-nums">{centerValue}</span>
      </div>
    </div>
  );
}

/**
 * Renders 36 vertical segmented capacity bars filled proportionally to percent.
 */
function SegmentedCapacityBars({ percent = 75, tone = "emerald" }) {
  const totalBars = 36;
  const filledBars = Math.round((Math.min(100, Math.max(0, percent)) / 100) * totalBars);
  const activeColor = DOT_CLASSES[tone] || DOT_CLASSES.emerald;

  return (
    <div className="grid grid-cols-[repeat(36,minmax(0,1fr))] gap-1 items-center py-1" aria-label={`${percent}% capacity utilization`}>
      {Array.from({ length: totalBars }).map((_, idx) => (
        <span
          key={idx}
          className={`h-6 rounded-full transition-colors ${
            idx < filledBars ? activeColor : "bg-[#E9DFCF]"
          }`}
        />
      ))}
    </div>
  );
}

function ActionButton({ config, variant = "secondary" }) {
  if (!config) return null;
  const baseClasses =
    variant === "primary"
      ? "flex-1 py-2 px-3 rounded-xl text-xs font-semibold text-[#FBF8F3] bg-[#8A5A2B] hover:bg-[#B5651D] transition-colors text-center cursor-pointer shadow-2xs"
      : "flex-1 py-2 px-3 rounded-xl text-xs font-semibold text-[#2B2118] bg-[#E9DFCF]/70 hover:bg-[#E9DFCF] border border-[#D9CDB8] transition-colors text-center cursor-pointer";

  if (config.href) {
    return (
      <Link href={config.href} className={baseClasses}>
        {config.label}
      </Link>
    );
  }
  return (
    <button type="button" onClick={config.onClick} className={baseClasses}>
      {config.label}
    </button>
  );
}

/**
 * Shared warm-light Bento Dashboard layout matching the 4-row operational workspace template:
 * 1) Optional contextual banner
 * 2) 4-column top KPI strip
 * 3) Asymmetric 2-column grid (left tall performance + right stacked capacity meter & ring chart)
 * 4) Full-width searchable/filterable operational queue table with pagination
 */
export default function BentoDashboardTemplate({
  banner = null,
  kpis = [],
  performance,
  allocation,
  breakdown,
  queue,
}) {
  const [perfPeriod, setPerfPeriod] = useState(performance?.defaultPeriod || "Today");
  const [allocPeriod, setAllocPeriod] = useState("week");
  const [breakPeriod, setBreakPeriod] = useState("week");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState([]);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  const activePerf = useMemo(() => {
    if (!performance) return null;
    if (performance.periods && performance.periods[perfPeriod]) {
      return { ...performance, ...performance.periods[perfPeriod] };
    }
    return performance;
  }, [performance, perfPeriod]);

  const activeAlloc = useMemo(() => {
    if (!allocation) return null;
    if (allocation.periods && allocation.periods[allocPeriod]) {
      return { ...allocation, ...allocation.periods[allocPeriod] };
    }
    return allocation;
  }, [allocation, allocPeriod]);

  const activeBreak = useMemo(() => {
    if (!breakdown) return null;
    if (breakdown.periods && breakdown.periods[breakPeriod]) {
      return { ...breakdown, ...breakdown.periods[breakPeriod] };
    }
    return breakdown;
  }, [breakdown, breakPeriod]);

  const allRows = queue?.rows || [];
  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return allRows.filter((row) => {
      const matchesStatus = statusFilter === "all" || row.statusKey === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return [row.code, row.subCode, row.entity, row.entitySub, row.scope, row.stage, row.statusLabel]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q));
    });
  }, [allRows, searchTerm, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * rowsPerPage;
  const pageRows = filteredRows.slice(startIndex, startIndex + rowsPerPage);

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAllPage = () => {
    const pageIds = pageRows.map((r) => r.id);
    const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  return (
    <div className="space-y-4">
      {banner}

      {/* Row 1: 4-Card KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.slice(0, 4).map((kpi, idx) => {
          const Icon = kpi.icon || InfoIcon;
          const iconClass = ICON_TONES[kpi.tone] || ICON_TONES.blue;
          const deltaTone =
            kpi.deltaTone === "rose"
              ? "text-[#A84A3A]"
              : kpi.deltaTone === "amber"
              ? "text-[#B5651D]"
              : "text-[#4E6E58]";

          const content = (
            <div className="bg-[#FBF8F3] border border-[#D9CDB8] rounded-2xl p-4 shadow-2xs hover:border-[#8A5A2B]/60 transition-colors h-full flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-[#7A6A58] truncate">
                    {kpi.category}
                  </div>
                  <div className="text-sm font-bold text-[#2B2118] truncate mt-0.5">
                    {kpi.title}
                  </div>
                </div>
                <Icon
                  size={28}
                  weight="duotone"
                  className={`shrink-0 ${iconClass}`}
                />
              </div>

              <div>
                <div className="text-[11px] text-[#7A6A58] mb-0.5">{kpi.metricLabel}</div>
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-2xl font-bold text-[#2B2118] tabular-nums tracking-tight">
                    {kpi.value}
                  </span>
                  {kpi.delta && (
                    <span className={`text-xs font-semibold ${deltaTone}`}>
                      {kpi.delta}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );

          return kpi.href ? (
            <Link key={idx} href={kpi.href} className="block">
              {content}
            </Link>
          ) : (
            <div key={idx}>{content}</div>
          );
        })}
      </div>

      {/* Row 2: 2-Column Asymmetric Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Tall Card: Operations / Shift Performance */}
        {activePerf && (
          <div className="lg:col-span-6 bg-[#FBF8F3] border border-[#D9CDB8] rounded-2xl p-5 shadow-2xs flex flex-col justify-between gap-5">
            <div className="space-y-5">
              {/* Header */}
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm sm:text-base font-bold text-[#2B2118]">
                  {activePerf.title}
                </h2>
                <div className="relative">
                  <select
                    value={perfPeriod}
                    onChange={(e) => setPerfPeriod(e.target.value)}
                    aria-label="Performance timeframe"
                    className="appearance-none bg-[#E9DFCF] hover:bg-[#DFD2BD] border border-[#D9CDB8] text-[#2B2118] text-xs font-semibold rounded-lg pl-3 pr-7 py-1 cursor-pointer focus:outline-none"
                  >
                    {(activePerf.periodOptions || ["Today", "This Week", "This Month"]).map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <CaretDownIcon size={14} className="text-[#7A6A58] pointer-events-none absolute right-2 top-1.5" />
                </div>
              </div>

              {/* 3 Mini Metrics */}
              <div className="grid grid-cols-3 gap-3">
                {(activePerf.metrics || []).map((m, idx) => (
                  <div key={idx} className="min-w-0">
                    <div className="text-lg sm:text-xl font-bold text-[#2B2118] tabular-nums truncate">
                      {m.value}
                    </div>
                    <div className="text-[11px] font-medium text-[#7A6A58] truncate mt-0.5">
                      {m.label}
                    </div>
                    {m.trend && (
                      <div
                        className={`text-[11px] font-semibold mt-1 ${
                          m.trendTone === "rose"
                            ? "text-[#A84A3A]"
                            : m.trendTone === "amber"
                            ? "text-[#B5651D]"
                            : "text-[#4E6E58]"
                        }`}
                      >
                        {m.trend}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Pipeline Progress */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#7A6A58]">
                    {activePerf.progressLabel || "Pipeline Progress"}
                  </span>
                  <span className="font-bold text-[#2B2118] tabular-nums">
                    {activePerf.progressPercent}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#E9DFCF] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#8A5A2B] transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(0, activePerf.progressPercent || 0))}%` }}
                  />
                </div>
              </div>

              {/* Recent Activity */}
              <div className="space-y-2.5 pt-1 border-t border-[#D9CDB8]">
                <div className="text-xs font-bold text-[#2B2118] pt-1">
                  {activePerf.activityTitle || "Recent Activity"}
                </div>
                <div className="space-y-2">
                  {(activePerf.activities || []).slice(0, 3).map((act, idx) => {
                    const pillClass = TONE_BADGES[act.tone] || TONE_BADGES.slate;
                    return (
                      <div key={idx} className="flex items-center justify-between gap-2.5 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          {act.tone === "amber" || act.tone === "rose" ? (
                            <WarningIcon size={15} weight="duotone" className="text-[#B5651D] shrink-0" />
                          ) : act.tone === "blue" ? (
                            <ClockIcon size={15} weight="duotone" className="text-[#8A5A2B] shrink-0" />
                          ) : (
                            <CheckCircleIcon size={15} weight="duotone" className="text-[#4E6E58] shrink-0" />
                          )}
                          <span className="text-[#2B2118] truncate">{act.text}</span>
                        </div>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${pillClass}`}>
                          {act.badge}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom 2 Action Buttons */}
            <div className="flex items-center gap-2.5 pt-2">
              <ActionButton config={activePerf.secondaryAction} variant="secondary" />
              <ActionButton config={activePerf.primaryAction} variant="primary" />
            </div>
          </div>
        )}

        {/* Right Stacked Column: Capacity Allocation + Breakdown Donut */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          {/* Top Card: Segmented Bar Meter */}
          {activeAlloc && (
            <div className="bg-[#FBF8F3] border border-[#D9CDB8] rounded-2xl p-5 shadow-2xs flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-sm sm:text-base font-bold text-[#2B2118]">
                    {activeAlloc.title}
                  </h2>
                  <InfoIcon size={14} className="text-[#7A6A58]" />
                </div>
                <div className="inline-flex rounded-lg bg-[#E9DFCF] border border-[#D9CDB8] p-0.5 text-[11px] font-semibold">
                  {["week", "month", "year"].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setAllocPeriod(p)}
                      className={`px-2 py-0.5 rounded-md capitalize cursor-pointer transition-colors ${
                        allocPeriod === p
                          ? "bg-[#FBF8F3] text-[#2B2118] shadow-2xs"
                          : "text-[#7A6A58] hover:text-[#2B2118]"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-[#2B2118] tabular-nums">
                  {activeAlloc.percent}%
                </span>
                <span className="text-xs font-semibold text-[#4E6E58]">
                  {activeAlloc.delta}
                </span>
              </div>

              <SegmentedCapacityBars percent={activeAlloc.percent} tone={activeAlloc.tone} />

              <div className="flex items-center justify-between gap-2 text-xs pt-1 border-t border-[#D9CDB8]">
                <span className="text-[#7A6A58]">
                  {activeAlloc.footerLabel}:{" "}
                  <strong className="text-[#2B2118]">{activeAlloc.footerValue}</strong>
                </span>
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-1.5">
                    {(activeAlloc.avatars || ["A", "S", "R"]).map((initials, i) => (
                      <span
                        key={i}
                        className="w-6 h-6 rounded-full bg-[#2B2118] text-[#FBF8F3] text-[10px] font-bold flex items-center justify-center border-2 border-[#FBF8F3]"
                      >
                        {initials}
                      </span>
                    ))}
                  </div>
                  <span className="text-[11px] font-medium text-[#7A6A58]">
                    {activeAlloc.membersLabel}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Card: Donut Flow Breakdown */}
          {activeBreak && (
            <div className="bg-[#FBF8F3] border border-[#D9CDB8] rounded-2xl p-5 shadow-2xs flex-1 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-sm sm:text-base font-bold text-[#2B2118]">
                    {activeBreak.title}
                  </h2>
                  <InfoIcon size={14} className="text-[#7A6A58]" />
                </div>
                <div className="inline-flex rounded-lg bg-[#E9DFCF] border border-[#D9CDB8] p-0.5 text-[11px] font-semibold">
                  {["week", "month", "year"].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setBreakPeriod(p)}
                      className={`px-2 py-0.5 rounded-md capitalize cursor-pointer transition-colors ${
                        breakPeriod === p
                          ? "bg-[#FBF8F3] text-[#2B2118] shadow-2xs"
                          : "text-[#7A6A58] hover:text-[#2B2118]"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-5">
                <DonutBreakdownChart
                  segments={activeBreak.segments}
                  centerLabel={activeBreak.centerLabel}
                  centerValue={activeBreak.centerValue}
                />

                <div className="flex-1 w-full space-y-2.5 text-xs">
                  {(activeBreak.segments || []).map((seg, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            DOT_CLASSES[seg.tone] || DOT_CLASSES.blue
                          }`}
                        />
                        <span className="font-medium text-[#2B2118] truncate">{seg.label}</span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 tabular-nums">
                        <span className="font-bold text-[#2B2118]">{seg.displayValue}</span>
                        <span className="text-[#7A6A58] w-10 text-right">{seg.share}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Row 3: Full-Width Exception / Operations Queue Table */}
      {queue && (
        <div className="bg-[#FBF8F3] border border-[#D9CDB8] rounded-2xl shadow-2xs overflow-hidden">
          {/* Table Top Header */}
          <div className="p-4 sm:px-5 border-b border-[#D9CDB8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#2B2118]">{queue.title}</h2>
              <p className="text-xs text-[#7A6A58] mt-0.5">
                {filteredRows.length} of {allRows.length} {queue.recordLabel || "records"}
              </p>
            </div>

            {queue.primaryAction &&
              (queue.primaryAction.href ? (
                <Link
                  href={queue.primaryAction.href}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#FBF8F3] bg-[#8A5A2B] hover:bg-[#B5651D] transition-colors self-start sm:self-auto"
                >
                  <PlusIcon size={14} weight="bold" />
                  <span>{queue.primaryAction.label}</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={queue.primaryAction.onClick}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#FBF8F3] bg-[#8A5A2B] hover:bg-[#B5651D] transition-colors self-start sm:self-auto cursor-pointer"
                >
                  <PlusIcon size={14} weight="bold" />
                  <span>{queue.primaryAction.label}</span>
                </button>
              ))}
          </div>

          {/* Search & Status Toolbar */}
          <div className="px-4 sm:px-5 py-3 border-b border-[#D9CDB8] bg-[#E9DFCF]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative w-full sm:w-64">
                <MagnifyingGlassIcon size={14} className="text-[#7A6A58] absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder={queue.searchPlaceholder || "Search records..."}
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#FBF8F3] border border-[#D9CDB8] rounded-lg text-[#2B2118] placeholder:text-[#7A6A58]/70 focus:outline-none focus:ring-2 focus:ring-[#8A5A2B]/30"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter queue status"
                className="px-2.5 py-1.5 text-xs font-medium bg-[#FBF8F3] border border-[#D9CDB8] rounded-lg text-[#2B2118] focus:outline-none cursor-pointer"
              >
                <option value="all">Status: All</option>
                {(queue.statusOptions || []).map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {queue.secondaryHref && (
              <Link
                href={queue.secondaryHref}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#2B2118] bg-[#FBF8F3] border border-[#D9CDB8] rounded-lg hover:bg-[#E9DFCF] transition-colors self-start sm:self-auto"
              >
                <DotsThreeIcon size={16} weight="bold" />
                <span>{queue.secondaryLabel || "View All"}</span>
              </Link>
            )}
          </div>

          {/* Data Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#D9CDB8] bg-[#E9DFCF]/70 text-[11px] font-semibold text-[#7A6A58]">
                  <th className="py-2.5 pl-4 pr-2 w-8">
                    <input
                      type="checkbox"
                      checked={
                        pageRows.length > 0 &&
                        pageRows.every((r) => selectedIds.includes(r.id))
                      }
                      onChange={toggleSelectAllPage}
                      aria-label="Select all visible rows"
                      className="rounded border-[#D9CDB8] cursor-pointer"
                    />
                  </th>
                  {(queue.columns || ["Record", "Owner", "Scope", "Stage", "Category", "Volume", "Status"]).map(
                    (col, idx) => (
                      <th key={idx} className="py-2.5 px-3 whitespace-nowrap">
                        {col}
                      </th>
                    )
                  )}
                  <th className="py-2.5 pr-4 pl-2 text-right w-10" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9CDB8]/70">
                {pageRows.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="p-0 bg-[#F6F1E9]/70">
                      <EmptyState
                        title="Your record space is empty"
                        description="No matching records found for the current filters. Clear your search or add a new record to continue."
                        primaryAction={{
                          label: "Reset Filters",
                          icon: <ArrowCounterClockwiseIcon size={14} />,
                          onClick: () => {
                            setSearchTerm("");
                            setStatusFilter("all");
                            setCurrentPage(1);
                          },
                        }}
                        secondaryAction={queue.primaryAction}
                      />
                    </td>
                  </tr>
                ) : (
                  pageRows.map((row) => {
                    const isChecked = selectedIds.includes(row.id);
                    const tagClass = TONE_BADGES[row.tagTone] || TONE_BADGES.slate;
                    const statusClass = TONE_BADGES[row.statusTone] || TONE_BADGES.slate;
                    const stageBarClass = DOT_CLASSES[row.stageTone] || DOT_CLASSES.emerald;

                    return (
                      <tr key={row.id} className="hover:bg-[#F3ECE1]/65 transition-colors">
                        <td className="py-3 pl-4 pr-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelectRow(row.id)}
                            aria-label={`Select ${row.code}`}
                            className="rounded border-slate-300 cursor-pointer"
                          />
                        </td>

                        {/* Col 1: Code & subcode */}
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="font-bold text-slate-950">{row.code}</div>
                          {row.subCode && (
                            <div className="text-[11px] text-slate-500 mt-0.5">{row.subCode}</div>
                          )}
                        </td>

                        {/* Col 2: Avatar + Entity + Sub */}
                        <td className="py-3 px-3 min-w-[180px]">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-[#E9DFCF] text-[#2B2118] font-bold text-[11px] flex items-center justify-center shrink-0">
                              {row.avatar || (row.entity || "?").slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 truncate max-w-[180px]">
                                {row.entity}
                              </div>
                              {row.entitySub && (
                                <div className="text-[11px] text-slate-500 truncate max-w-[180px]">
                                  {row.entitySub}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Col 3: Scope / Route */}
                        <td className="py-3 px-3 min-w-[140px]">
                          <div className="font-medium text-slate-800 truncate max-w-[170px]">
                            {row.scope}
                          </div>
                          {row.scopeSub && (
                            <div className="text-[11px] text-slate-500 truncate max-w-[170px]">
                              {row.scopeSub}
                            </div>
                          )}
                        </td>

                        {/* Col 4: Stage + Mini Progress Bar */}
                        <td className="py-3 px-3 min-w-[130px]">
                          <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className="font-medium text-slate-800 truncate">{row.stage}</span>
                            <span className="text-slate-500 tabular-nums ml-2">{row.progress}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[#F6D7C8] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${stageBarClass}`}
                              style={{ width: `${Math.min(100, Math.max(0, row.progress || 0))}%` }}
                            />
                          </div>
                        </td>

                        {/* Col 5: Category Pill */}
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-0.5 rounded-md text-[11px] font-semibold border ${tagClass}`}>
                            {row.tag}
                          </span>
                        </td>

                        {/* Col 6: Volume / Value */}
                        <td className="py-3 px-3 whitespace-nowrap font-bold text-slate-950 tabular-nums">
                          {row.metric}
                        </td>

                        {/* Col 7: Status Pill + Sub */}
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${statusClass}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${DOT_CLASSES[row.statusTone] || "bg-slate-500"}`} />
                            {row.statusLabel}
                          </span>
                          {row.statusSub && (
                            <div className="text-[10px] text-slate-500 mt-0.5">{row.statusSub}</div>
                          )}
                        </td>

                        {/* Col 8: Row Action */}
                        <td className="py-3 pr-4 pl-2 text-right">
                          {row.href ? (
                            <Link
                              href={row.href}
                              className="inline-flex p-1.5 rounded-lg text-[#7A6A58] hover:text-[#2B2118] hover:bg-[#E9DFCF] transition-colors"
                              aria-label={`Open ${row.code}`}
                            >
                              <DotsThreeIcon size={18} weight="bold" />
                            </Link>
                          ) : (
                            <button
                              type="button"
                              onClick={row.onAction}
                              className="inline-flex p-1.5 rounded-lg text-[#7A6A58] hover:text-[#2B2118] hover:bg-[#E9DFCF] transition-colors cursor-pointer"
                              aria-label={`Inspect ${row.code}`}
                            >
                              <DotsThreeIcon size={18} weight="bold" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="px-4 sm:px-5 py-3 border-t border-[#D9CDB8] bg-[#E9DFCF]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#7A6A58]">
            <div className="flex items-center gap-2">
              <span>Rows per page</span>
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                aria-label="Rows per page"
                className="bg-[#FBF8F3] border border-[#D9CDB8] rounded-md px-2 py-0.5 text-xs font-semibold text-[#2B2118] cursor-pointer"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
              </select>
            </div>

            <div className="flex items-center gap-3">
              <span className="tabular-nums">
                {filteredRows.length === 0 ? 0 : startIndex + 1} -{" "}
                {Math.min(startIndex + rowsPerPage, filteredRows.length)} of {filteredRows.length}
              </span>
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="p-1 rounded-md border border-[#D9CDB8] bg-[#FBF8F3] hover:bg-[#E9DFCF] disabled:opacity-40 cursor-pointer"
                  aria-label="Previous page"
                >
                  <CaretLeftIcon size={14} />
                </button>
                <span className="px-2 py-0.5 rounded-md bg-[#2B2118] text-[#FBF8F3] font-semibold tabular-nums">
                  {safePage}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1 rounded-md border border-[#D9CDB8] bg-[#FBF8F3] hover:bg-[#E9DFCF] disabled:opacity-40 cursor-pointer"
                  aria-label="Next page"
                >
                  <CaretRightIcon size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

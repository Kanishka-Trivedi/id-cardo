"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import { Search, SlidersHorizontal, X, Check } from "@/components/ui/icons";

const STATUS_LABELS = {
  all: "All",
  active: "Active",
  pending: "Pending KYC",
  suspension_pending: "Pending Suspension",
  suspended: "Suspended",
};

const ZONE_LABELS = {
  all: "All Zones",
  "North Zone": "North",
  "West Zone": "West",
  "South Zone": "South",
  "East Zone": "East",
};

const CAPACITY_LABELS = {
  all: "All Loads",
  high: "High (>80%)",
  moderate: "Normal (50-80%)",
  low: "Low (<50%)",
};

function FilterGroup({ title, options, value, onChange }) {
  return (
    <div className="space-y-1.5">
      <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
        {title}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const isSelected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${isSelected
                ? "bg-[#18181B] dark:bg-[#2C303A] text-white border-[#18181B] dark:border-[#383C46]"
                : "bg-[var(--bg-workspace)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]"
                }`}
            >
              {isSelected && <Check className="w-3 h-3 shrink-0" />}
              <span>{opt.label}</span>
              <span
                className={`text-[10px] tabular-nums ${isSelected ? "text-[var(--text-muted)]" : "text-[var(--text-muted)]"
                  }`}
              >
                {opt.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function ResellerFilterBar({
  resellers = [],
  search,
  onSearchChange,
  status,
  onStatusChange,
  zone,
  onZoneChange,
  capacity,
  onCapacityChange,
  totalResults,
  totalPartners,
  onResetFilters,
}) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const popoverRef = useRef(null);

  useEffect(() => {
    if (!isFilterOpen) return;
    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setIsFilterOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setIsFilterOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isFilterOpen]);

  const counts = useMemo(() => {
    return {
      all: resellers.length,
      active: resellers.filter((r) => r.status === "active").length,
      pending: resellers.filter((r) => r.status === "pending").length,
      suspensionPending: resellers.filter((r) => r.status === "suspension_pending").length,
      suspended: resellers.filter((r) => r.status === "suspended").length,
      north: resellers.filter((r) => r.primaryZone === "North Zone").length,
      west: resellers.filter((r) => r.primaryZone === "West Zone").length,
      south: resellers.filter((r) => r.primaryZone === "South Zone").length,
      east: resellers.filter((r) => r.primaryZone === "East Zone").length,
      high: resellers.filter((r) => r.capacity > 80).length,
      moderate: resellers.filter((r) => r.capacity >= 50 && r.capacity <= 80).length,
      low: resellers.filter((r) => r.capacity < 50 && r.status === "active").length,
    };
  }, [resellers]);

  const statusOptions = [
    { value: "all", label: "All", count: counts.all },
    { value: "active", label: "Active", count: counts.active },
    { value: "pending", label: "Pending KYC", count: counts.pending },
    ...(counts.suspensionPending > 0
      ? [{ value: "suspension_pending", label: "Pending Suspension", count: counts.suspensionPending }]
      : []),
    { value: "suspended", label: "Suspended", count: counts.suspended },
  ];

  const zoneOptions = [
    { value: "all", label: "All Zones", count: counts.all },
    { value: "North Zone", label: "North", count: counts.north },
    { value: "West Zone", label: "West", count: counts.west },
    { value: "South Zone", label: "South", count: counts.south },
    { value: "East Zone", label: "East", count: counts.east },
  ];

  const capacityOptions = [
    { value: "all", label: "All Loads", count: counts.all },
    { value: "high", label: "High (>80%)", count: counts.high },
    { value: "moderate", label: "Normal", count: counts.moderate },
    { value: "low", label: "Low (<50%)", count: counts.low },
  ];

  const activeChips = [];
  if (status !== "all") {
    activeChips.push({
      key: "status",
      label: `Status: ${STATUS_LABELS[status] || status}`,
      onClear: () => onStatusChange("all"),
    });
  }
  if (zone !== "all") {
    activeChips.push({
      key: "zone",
      label: `Zone: ${ZONE_LABELS[zone] || zone}`,
      onClear: () => onZoneChange("all"),
    });
  }
  if (capacity !== "all") {
    activeChips.push({
      key: "capacity",
      label: `Capacity: ${CAPACITY_LABELS[capacity] || capacity}`,
      onClear: () => onCapacityChange("all"),
    });
  }

  const activeFilterCount = activeChips.length;
  const isFiltered = Boolean(search.trim()) || activeFilterCount > 0;

  return (
    <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)] px-4 py-2.5 space-y-2">
      {/* Main Compact Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        {/* LEFT: Compact Search Input */}
        <div className="relative flex-1 max-w-md min-w-0">
          <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search name, ID, owner, or PIN..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full h-8 text-xs pl-8 pr-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#9CA3AF]"
            aria-label="Search resellers"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* RIGHT: Filters Popover Trigger, Result Count & Clear Action */}
        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 text-xs">
          <span className="text-[var(--text-muted)] tabular-nums">
            {totalResults} of {totalPartners} partners
          </span>

          {isFiltered && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-xs font-medium text-[var(--text-primary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Clear filters
            </button>
          )}

          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setIsFilterOpen((prev) => !prev)}
              aria-expanded={isFilterOpen}
              aria-haspopup="true"
              className={`h-8 px-3 inline-flex items-center gap-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${isFilterOpen || activeFilterCount > 0
                ? "bg-[var(--bg-secondary)] border-[#18181B] dark:border-[#F4F4F5] text-[var(--text-primary)]"
                : "bg-[var(--bg-workspace)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white text-[10px] font-semibold tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {isFilterOpen && (
              <div
                role="dialog"
                aria-label="Reseller filters"
                className="absolute right-0 mt-2 w-80 sm:w-[360px] max-w-[calc(100vw-2rem)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl shadow-lg p-4 z-30 space-y-3.5"
              >
                <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">Filter Partners</span>
                  <div className="flex items-center gap-3">
                    {activeFilterCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          onStatusChange("all");
                          onZoneChange("all");
                          onCapacityChange("all");
                        }}
                        className="text-[11px] font-medium text-[var(--text-primary)] hover:underline cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsFilterOpen(false)}
                      className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                      aria-label="Close filters"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <FilterGroup
                  title="Status"
                  options={statusOptions}
                  value={status}
                  onChange={onStatusChange}
                />

                <FilterGroup
                  title="Zone"
                  options={zoneOptions}
                  value={zone}
                  onChange={onZoneChange}
                />

                <FilterGroup
                  title="Capacity"
                  options={capacityOptions}
                  value={capacity}
                  onChange={onCapacityChange}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Removable Active Filter Chips (only rendered when filters are active) */}
      {activeChips.length > 0 && (
        <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-1.5">
          {activeChips.map((chip) => (
            <span
              key={chip.key}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--bg-workspace)] border border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-primary)]"
            >
              <span>{chip.label}</span>
              <button
                type="button"
                onClick={chip.onClear}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                aria-label={`Remove ${chip.label}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          {activeChips.length > 1 && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-[11px] font-medium text-[var(--text-primary)] hover:underline ml-1 cursor-pointer"
            >
              Clear All
            </button>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import React from "react";
import { Search, Filter, X, SlidersHorizontal, MapPin } from "lucide-react";
import Button from "@/components/ui/Button";

export default function ResellerFilterBar({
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
  const isFiltered = search || status !== "all" || zone !== "all" || capacity !== "all";

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 sm:p-4 space-y-3">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search Bar */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, ID (e.g. ICR-RS-000001), owner, or PIN..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full text-xs sm:text-sm pl-9 pr-3 py-2 rounded-lg border border-[#D9CDB8] placeholder:text-[#7A6A58]/70 focus:outline-none focus:ring-2 focus:ring-[#8A5A2B] focus:border-[#8A5A2B] transition-all bg-[#F6F1E9] focus:bg-[#FBF8F3]"
            aria-label="Search resellers"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Status Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
            <span className="text-slate-400 font-medium">Status:</span>
            <select
              value={status}
              onChange={(e) => onStatusChange(e.target.value)}
              className="bg-transparent font-semibold text-slate-700 focus:outline-none cursor-pointer"
              aria-label="Filter by status"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="pending">Pending KYC</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>

          {/* Territory Zone Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={zone}
              onChange={(e) => onZoneChange(e.target.value)}
              className="bg-transparent font-semibold text-slate-700 focus:outline-none cursor-pointer"
              aria-label="Filter by territory zone"
            >
              <option value="all">All Zones</option>
              <option value="North Zone">North Zone</option>
              <option value="West Zone">West Zone</option>
              <option value="South Zone">South Zone</option>
              <option value="East Zone">East Zone</option>
            </select>
          </div>

          {/* Capacity Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
            <span className="text-slate-400 font-medium">Capacity:</span>
            <select
              value={capacity}
              onChange={(e) => onCapacityChange(e.target.value)}
              className="bg-transparent font-semibold text-slate-700 focus:outline-none cursor-pointer"
              aria-label="Filter by production capacity"
            >
              <option value="all">All Loads</option>
              <option value="high">High Load (&gt;80%)</option>
              <option value="moderate">Normal (50-80%)</option>
              <option value="low">Low Load (&lt;50%)</option>
            </select>
          </div>

          {/* Clear Filters */}
          {isFiltered && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onResetFilters}
              leftIcon={<X className="w-3.5 h-3.5" />}
              className="text-slate-500 hover:text-slate-900"
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Filter Status Badge */}
      <div className="flex items-center justify-between text-xs text-slate-500 border-t border-slate-100 pt-2.5">
        <div>
          Showing <strong className="text-slate-900 font-semibold">{totalResults}</strong> of{" "}
          <strong className="text-slate-900 font-semibold">{totalPartners}</strong> authorized reseller organizations
        </div>
        {isFiltered && (
          <span className="text-[#8A5A2B] font-medium text-[11px]">
            Filtered View Active
          </span>
        )}
      </div>
    </div>
  );
}

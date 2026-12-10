"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import Button from "@/components/ui/Button";
import { platformService } from "@/services/platformService";
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  RefreshCw,
} from "@/components/ui/icons";

const STATUS_DOT_CLASS = {
  active: "bg-emerald-600",
  inactive: "bg-[#6B7280]",
  unassigned: "bg-amber-500",
  conflicted: "bg-red-600",
};

const STATUS_TEXT_CLASS = {
  active: "text-emerald-700 dark:text-emerald-400",
  inactive: "text-[var(--text-muted)]",
  unassigned: "text-amber-700 dark:text-amber-400",
  conflicted: "text-red-700 dark:text-red-400",
};

function detectPinConflicts(territories) {
  const pinMap = new Map();
  for (const t of territories) {
    for (const pin of t.pins || []) {
      if (!pinMap.has(pin)) pinMap.set(pin, []);
      pinMap.get(pin).push(t);
    }
  }
  const conflicts = [];
  for (const [pin, owners] of pinMap.entries()) {
    if (owners.length > 1) {
      conflicts.push({
        pin,
        territories: owners.map((o) => o.name),
        resellers: owners.map((o) => `${o.resellerName} (${o.resellerId})`),
        territoryIds: owners.map((o) => o.id),
        reason: "Overlapping exclusive PIN assignment across multiple partners",
        resolutionStatus: "Requires Admin Override",
      });
    }
  }
  return conflicts;
}

export default function TerritoryAllocationSimulatorPage() {
  const [territories, setTerritories] = useState([]);
  const [inputPin, setInputPin] = useState("273001");
  const [inputDistrict, setInputDistrict] = useState("Gorakhpur");
  const [inputError, setInputError] = useState(null);
  const [simulationResult, setSimulationResult] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [selectedZone, setSelectedZone] = useState("all");
  const [expandedPinsRows, setExpandedPinsRows] = useState({});
  const [toast, setToast] = useState(null);

  useEffect(() => {
    platformService.getTerritories().then((data) => {
      setTerritories(data);
      handleSimulate("273001", "Gorakhpur");
    });
  }, []);

  const conflicts = useMemo(() => detectPinConflicts(territories), [territories]);

  const conflictedTerritoryIds = useMemo(() => {
    const set = new Set();
    for (const c of conflicts) {
      for (const id of c.territoryIds) set.add(id);
    }
    return set;
  }, [conflicts]);

  const handleSimulate = (pinToTest, distToTest) => {
    const rawPin = pinToTest !== undefined ? pinToTest : inputPin;
    const rawDist = distToTest !== undefined ? distToTest : inputDistrict;
    const trimmedPin = String(rawPin || "").trim();
    const trimmedDist = String(rawDist || "").trim();

    if (!/^\d{6}$/.test(trimmedPin)) {
      setInputError("Enter a valid 6-digit Indian postal PIN code (e.g. 273001).");
      return;
    }

    setInputError(null);
    setIsSimulating(true);

    // Check if the tested PIN has an overlap conflict in the live ledger
    const pinOwners = territories.filter((t) => t.pins?.includes(trimmedPin));
    if (pinOwners.length > 1) {
      setTimeout(() => {
        setSimulationResult({
          matched: false,
          conflict: true,
          level: "Allocation Conflict Detected",
          resellerId: pinOwners.map((o) => o.resellerId).join(", "),
          resellerName: pinOwners.map((o) => o.resellerName).join(" / "),
          zone: pinOwners.map((o) => o.zone).join(" · "),
          ruleConfidence: "Conflict",
          explanation: `Postal code ${trimmedPin} is mapped to multiple territories (${pinOwners
            .map((o) => o.name)
            .join(", ")}). Resolve the boundary overlap in the ledger before publishing.`,
        });
        setIsSimulating(false);
      }, 200);
      return;
    }

    platformService.simulateAllocation(trimmedPin, trimmedDist).then((res) => {
      setTimeout(() => {
        setSimulationResult(res);
        setIsSimulating(false);
      }, 200);
    });
  };

  const presets = [
    { label: "Gorakhpur UP (PIN 273001)", pin: "273001", district: "Gorakhpur" },
    { label: "New Delhi (PIN 110022)", pin: "110022", district: "South Delhi" },
    { label: "Pune MH (PIN 411004)", pin: "411004", district: "Pune" },
    { label: "Bengaluru KA (PIN 560034)", pin: "560034", district: "Bengaluru Urban" },
    { label: "Guwahati AS (PIN 781001)", pin: "781001", district: "Kamrup Metropolitan" },
    { label: "Bomdila AR (PIN 790001 - Unassigned)", pin: "790001", district: "West Kameng" },
  ];

  const filteredTerritories =
    selectedZone === "all"
      ? territories
      : territories.filter((t) => t.zone === selectedZone);

  const toggleExpandPins = (territoryId) => {
    setExpandedPinsRows((prev) => ({ ...prev, [territoryId]: !prev[territoryId] }));
  };

  return (
    <AppShell initialRole="admin">
      <PageContainer
        title="Territory Allocation Simulator"
        subtitle="Test deterministic reseller routing and manage exclusive postal boundaries."
        actions={
          <button
            type="button"
            onClick={() => handleSimulate()}
            title="Re-run simulator"
            aria-label="Re-run simulator"
            className="w-8 h-8 inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg transition-colors cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isSimulating ? "animate-spin text-[var(--text-primary)]" : ""}`}
              strokeWidth={1.75}
            />
          </button>
        }
      >
        {toast && (
          <div className="px-4 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span>{toast}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 1. Live Allocation Test */}
        <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">Live Allocation Test</h2>
            <span className="text-xs text-[var(--text-muted)]">Rule version 2026.4-FINAL</span>
          </div>

          <div className="p-5 space-y-4">
            {/* Input Row */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSimulate();
              }}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
            >
              <div className="md:col-span-4 space-y-1">
                <label htmlFor="sim-pin" className="block text-xs font-medium text-[var(--text-primary)]">
                  Postal PIN Code (6 Digits)
                </label>
                <input
                  id="sim-pin"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={inputPin}
                  onChange={(e) => {
                    setInputPin(e.target.value);
                    if (inputError) setInputError(null);
                  }}
                  placeholder="e.g. 273001"
                  className={`w-full h-9 px-3 rounded-lg border bg-[var(--bg-workspace)] text-xs sm:text-sm tabular-nums text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none ${
                    inputError ? "border-red-300 dark:border-red-500/40" : "border-[var(--border-subtle)] focus:border-[#9CA3AF]"
                  }`}
                />
              </div>

              <div className="md:col-span-5 space-y-1">
                <label htmlFor="sim-district" className="block text-xs font-medium text-[var(--text-primary)]">
                  District / Sub-Division
                </label>
                <input
                  id="sim-district"
                  type="text"
                  value={inputDistrict}
                  onChange={(e) => setInputDistrict(e.target.value)}
                  placeholder="e.g. Gorakhpur"
                  className="w-full h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#9CA3AF]"
                />
              </div>

              <div className="md:col-span-3 flex md:justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  className="w-full md:w-auto h-9 rounded-lg"
                  isLoading={isSimulating}
                  leftIcon={<Sparkles className="w-3.5 h-3.5" />}
                >
                  Test Allocation
                </Button>
              </div>
            </form>

            {inputError && (
              <p role="alert" className="text-xs text-red-700 dark:text-red-400">
                {inputError}
              </p>
            )}

            {/* Quick Presets */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[var(--text-muted)] mr-1">Presets:</span>
              {presets.map((p) => {
                const isSelected = inputPin.trim() === p.pin;
                return (
                  <button
                    key={p.pin}
                    type="button"
                    onClick={() => {
                      setInputPin(p.pin);
                      setInputDistrict(p.district);
                      handleSimulate(p.pin, p.district);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[var(--bg-secondary)] text-[var(--text-primary)] font-medium"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            {/* Allocation Result */}
            {simulationResult && (
              <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {simulationResult.conflict ? (
                      <AlertCircle className="w-4 h-4 text-red-700 dark:text-red-400 shrink-0" />
                    ) : simulationResult.matched ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                    )}
                    <h3 className="text-[13px] font-semibold text-[var(--text-primary)]">
                      {simulationResult.level}
                    </h3>
                  </div>

                  <span className="text-xs text-[var(--text-muted)] tabular-nums">
                    Confidence: {simulationResult.ruleConfidence}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 sm:divide-x sm:divide-[var(--border-subtle)] gap-y-3 pt-1">
                  <div className="sm:pr-4">
                    <div className="text-[11px] text-[var(--text-muted)]">Allocated Reseller Partner</div>
                    <div className="text-sm font-semibold text-[var(--text-primary)] mt-0.5">
                      {simulationResult.resellerName}
                    </div>
                  </div>
                  <div className="sm:px-4">
                    <div className="text-[11px] text-[var(--text-muted)]">Permanent ID</div>
                    <div className="text-xs font-medium text-[var(--text-primary)] tabular-nums mt-0.5">
                      {simulationResult.resellerId || "None (Held in Queue)"}
                    </div>
                  </div>
                  <div className="sm:pl-4">
                    <div className="text-[11px] text-[var(--text-muted)]">Regional Territory Zone</div>
                    <div className="text-xs font-medium text-[var(--text-primary)] mt-0.5">
                      {simulationResult.zone}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)] leading-relaxed">
                  <span>{simulationResult.explanation}</span>
                  {!simulationResult.matched && !simulationResult.conflict && (
                    <Link
                      href="/admin/schools"
                      className="text-xs font-medium text-[var(--text-primary)] hover:underline shrink-0"
                    >
                      Open Unassigned Queue
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 2. Active Territory Boundaries & Conflict Ledger */}
        <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">
                Active Territory Boundaries
              </h2>
              <span className="text-xs text-[var(--text-muted)]">
                {conflicts.length === 0
                  ? `${filteredTerritories.length} territories · No overlapping PIN conflicts`
                  : `${conflicts.length} PIN overlap conflict(s) detected`}
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="zone-filter" className="text-[var(--text-muted)]">
                Zone
              </label>
              <select
                id="zone-filter"
                value={selectedZone}
                onChange={(e) => setSelectedZone(e.target.value)}
                className="h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] font-medium text-[var(--text-primary)] focus:outline-none focus:border-[#9CA3AF] cursor-pointer"
              >
                <option value="all">All Zones</option>
                <option value="North Zone">North Zone</option>
                <option value="West Zone">West Zone</option>
                <option value="South Zone">South Zone</option>
                <option value="East Zone">East Zone</option>
              </select>
            </div>
          </div>

          {conflicts.length > 0 && (
            <div className="px-5 py-3 bg-red-50 dark:bg-red-500/15 border-b border-[var(--border-subtle)] space-y-1.5 text-xs">
              {conflicts.map((c) => (
                <div
                  key={c.pin}
                  className="flex flex-wrap items-center justify-between gap-2 text-red-700 dark:text-red-400"
                >
                  <span>
                    Conflict on PIN <strong className="tabular-nums">{c.pin}</strong>:{" "}
                    {c.territories.join(" vs. ")} ({c.resellers.join(" / ")}) — {c.reason}
                  </span>
                  <Link href="/admin/support" className="font-medium underline shrink-0">
                    {c.resolutionStatus}
                  </Link>
                </div>
              ))}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[11px] font-medium text-[var(--text-muted)]">
                  <th className="py-2.5 px-4">Territory Name & Zone</th>
                  <th className="py-2.5 px-4">Assigned Reseller & ID</th>
                  <th className="py-2.5 px-4">Mapped Postal PINs</th>
                  <th className="py-2.5 px-4 text-right">Schools</th>
                  <th className="py-2.5 px-4 text-right">Active Orders</th>
                  <th className="py-2.5 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredTerritories.map((t) => {
                  const hasConflict = conflictedTerritoryIds.has(t.id);
                  const normalizedStatus = hasConflict
                    ? "conflicted"
                    : String(t.status || "active").toLowerCase();
                  const dotClass = STATUS_DOT_CLASS[normalizedStatus] || "bg-[#6B7280]";
                  const textClass = STATUS_TEXT_CLASS[normalizedStatus] || "text-[var(--text-muted)]";
                  const statusLabel = hasConflict
                    ? "Conflicted"
                    : normalizedStatus.charAt(0).toUpperCase() + normalizedStatus.slice(1);

                  const pins = t.pins || [];
                  const isExpanded = Boolean(expandedPinsRows[t.id]);
                  const visiblePins = pins.length > 8 && !isExpanded ? pins.slice(0, 8) : pins;

                  return (
                    <tr key={t.id} className="hover:bg-[var(--bg-hover)] transition-colors">
                      <td className="py-3 px-4 align-top">
                        <div className="font-medium text-[var(--text-primary)]">{t.name}</div>
                        <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                          {t.districts.join(" · ")}, {t.state} · {t.zone}
                        </div>
                      </td>

                      <td className="py-3 px-4 align-top">
                        <Link
                          href="/admin/resellers"
                          className="font-medium text-[var(--text-primary)] hover:text-[var(--text-primary)] transition-colors"
                        >
                          {t.resellerName}
                        </Link>
                        <div className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                          {t.resellerId}
                        </div>
                      </td>

                      <td className="py-3 px-4 max-w-xs align-top">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs tabular-nums text-[var(--text-primary)]">
                          {visiblePins.map((pin) => (
                            <span key={pin} className="select-all">
                              {pin}
                            </span>
                          ))}
                          {pins.length > 8 && (
                            <button
                              type="button"
                              onClick={() => toggleExpandPins(t.id)}
                              className="text-[11px] font-medium text-[var(--text-primary)] hover:underline cursor-pointer"
                            >
                              {isExpanded ? "Show less" : `+${pins.length - 8} more`}
                            </button>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right tabular-nums font-medium text-[var(--text-primary)] align-top">
                        {t.schoolsAllocated}
                      </td>

                      <td className="py-3 px-4 text-right tabular-nums font-medium text-[var(--text-primary)] align-top">
                        {t.activeOrderBatches}
                      </td>

                      <td className="py-3 px-4 text-right align-top whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${textClass}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
                          {statusLabel}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </PageContainer>
    </AppShell>
  );
}

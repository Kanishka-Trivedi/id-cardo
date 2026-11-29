"use client";

import React, { useState, useEffect } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import StatusChip from "@/components/ui/StatusChip";
import EmptyState from "@/components/ui/EmptyState";
import { platformService } from "@/services/platformService";
import {
  MapPin,
  Search,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Sliders,
  Layers,
  ArrowRight,
  Info,
  Calendar,
  RefreshCw,
  Plus,
  X,
} from "lucide-react";

export default function TerritoryAllocationSimulatorPage() {
  const [territories, setTerritories] = useState([]);
  const [inputPin, setInputPin] = useState("273001");
  const [inputDistrict, setInputDistrict] = useState("Gorakhpur");
  const [simulationResult, setSimulationResult] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [selectedZone, setSelectedZone] = useState("all");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    platformService.getTerritories().then((data) => {
      setTerritories(data);
      // Run initial simulation
      handleSimulate("273001", "Gorakhpur");
    });
  }, []);

  const handleSimulate = (pinToTest, distToTest) => {
    setIsSimulating(true);
    const pin = pinToTest !== undefined ? pinToTest : inputPin;
    const dist = distToTest !== undefined ? distToTest : inputDistrict;

    platformService.simulateAllocation(pin, dist).then((res) => {
      setTimeout(() => {
        setSimulationResult(res);
        setIsSimulating(false);
      }, 300);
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

  const filteredTerritories = selectedZone === "all"
    ? territories
    : territories.filter((t) => t.zone === selectedZone);

  return (
    <AppShell initialRole="admin">
      <PageContainer
        title="Territory Allocation & Simulation Engine"
        subtitle="Configure exclusive reseller postal boundaries and simulate the 4-level deterministic allocation hierarchy before publishing rule updates."
        badge={
          <div className="flex items-center gap-2">
            <RoleBadge role="admin" />
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-violet-100 text-violet-800 border border-violet-200">
              Screens A-05 / A-06
            </span>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
              Deterministic (Zero Random Allocation)
            </span>
          </div>
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              onClick={() => handleSimulate()}
            >
              Re-run Simulator
            </Button>
          </div>
        }
      >
        {/* Synthetic Demonstration Notice */}
        <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-amber-950">
          <div className="flex items-center gap-2 font-medium">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Fictional Enterprise Demonstration Dataset:</strong> All mapped postal codes and regional partner boundaries are synthetic enterprise test models for UI/UX verification.
            </span>
          </div>
          <span className="font-mono text-[10px] bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded font-bold uppercase shrink-0">
            Mock Data
          </span>
        </div>

        {/* Global Toast */}
        {toast && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{toast}</span>
            </div>
            <button type="button" onClick={() => setToast(null)} className="text-xs font-bold text-emerald-700 hover:underline">
              Dismiss
            </button>
          </div>
        )}

        {/* 1. Allocation Simulator Widget (A-06) */}
        <Card className="border-violet-200/90 bg-gradient-to-br from-violet-50/30 via-white to-white">
          <Card.Header>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <Card.Title>Live Territory Allocation Simulator (§2.3)</Card.Title>
                  <span className="text-[10px] font-mono uppercase bg-violet-100 text-violet-800 px-2 py-0.5 rounded font-bold">
                    Interactive Engine
                  </span>
                </div>
                <Card.Description>
                  Enter an Indian postal PIN code and district to preview deterministic allocation outcome under current rule config.
                </Card.Description>
              </div>
              <span className="text-xs font-mono text-slate-400">Rule Version: 2026.4-FINAL</span>
            </div>
          </Card.Header>

          <Card.Body className="space-y-4">
            {/* Input Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Postal PIN Code (6 Digits)
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    maxLength={6}
                    value={inputPin}
                    onChange={(e) => setInputPin(e.target.value)}
                    placeholder="e.g. 273001"
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm font-mono focus:ring-2 focus:ring-violet-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  District / Sub-Division
                </label>
                <input
                  type="text"
                  value={inputDistrict}
                  onChange={(e) => setInputDistrict(e.target.value)}
                  placeholder="e.g. Gorakhpur"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-violet-500 focus:outline-none"
                />
              </div>

              <div className="flex items-end">
                <Button
                  variant="primary"
                  className="w-full bg-violet-600 hover:bg-violet-700"
                  isLoading={isSimulating}
                  onClick={() => handleSimulate()}
                  leftIcon={<Sparkles className="w-4 h-4" />}
                >
                  Test Allocation
                </Button>
              </div>
            </div>

            {/* Quick Test Presets */}
            <div className="pt-2 flex items-center gap-1.5 flex-wrap text-xs">
              <span className="text-slate-400 font-semibold mr-1">Quick Presets:</span>
              {presets.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setInputPin(p.pin);
                    setInputDistrict(p.district);
                    handleSimulate(p.pin, p.district);
                  }}
                  className={`px-2.5 py-1 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                    inputPin === p.pin
                      ? "bg-violet-600 text-white border-violet-600 font-bold"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Simulation Result Card */}
            {simulationResult && (
              <div
                className={`p-4 rounded-xl border mt-3 transition-all ${
                  simulationResult.matched
                    ? "bg-emerald-50/70 border-emerald-200 text-emerald-950"
                    : "bg-amber-50/70 border-amber-200 text-amber-950"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/50 pb-2 mb-2">
                  <div className="flex items-center gap-2">
                    {simulationResult.matched ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    )}
                    <span className="font-bold text-xs uppercase tracking-wide">
                      {simulationResult.level}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-white/80 border border-slate-200">
                    Confidence: {simulationResult.ruleConfidence}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-slate-500">Allocated Reseller Partner:</span>
                    <div className="font-bold text-slate-900 mt-0.5">
                      {simulationResult.resellerName}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500">Permanent ID:</span>
                    <div className="font-mono font-bold text-violet-700 mt-0.5">
                      {simulationResult.resellerId || "None (Held in Queue)"}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500">Regional Territory Zone:</span>
                    <div className="font-semibold text-slate-900 mt-0.5">
                      {simulationResult.zone}
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-600 mt-2.5 pt-2 border-t border-slate-200/40 leading-relaxed">
                  {simulationResult.explanation}
                </p>
              </div>
            )}
          </Card.Body>
        </Card>

        {/* 2. Registered Territory Configurations Table (A-05) */}
        <Card>
          <Card.Header>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <Card.Title>Active Territory Boundaries & Conflict Ledger (§2.3 / A-05)</Card.Title>
                <Card.Description>
                  List of exclusive geographic boundaries mapped to authorized resellers. System prevents overlapping PINs.
                </Card.Description>
              </div>

              {/* Zone Filter */}
              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs">
                <span className="text-slate-400">Zone:</span>
                <select
                  value={selectedZone}
                  onChange={(e) => setSelectedZone(e.target.value)}
                  className="bg-transparent font-medium text-slate-700 focus:outline-none cursor-pointer"
                >
                  <option value="all">All Zones</option>
                  <option value="North Zone">North Zone</option>
                  <option value="West Zone">West Zone</option>
                  <option value="South Zone">South Zone</option>
                  <option value="East Zone">East Zone</option>
                </select>
              </div>
            </div>
          </Card.Header>

          <Card.Body className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    <th className="py-3 px-4">Territory Name & Zone</th>
                    <th className="py-3 px-4">Assigned Reseller & ID</th>
                    <th className="py-3 px-4">Mapped Postal PINs</th>
                    <th className="py-3 px-4 text-center">Schools</th>
                    <th className="py-3 px-4 text-center">Active Orders</th>
                    <th className="py-3 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTerritories.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 text-xs sm:text-sm">{t.name}</div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-violet-500" />
                          {t.districts.join(", ")}, {t.state}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800 text-xs sm:text-sm">{t.resellerName}</div>
                        <div className="font-mono text-[11px] font-bold text-violet-700 bg-violet-50 px-1.5 py-0.2 rounded w-fit mt-0.5">
                          {t.resellerId}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="flex flex-wrap gap-1 font-mono text-[10px]">
                          {t.pins.map((pin) => (
                            <span key={pin} className="px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded border border-slate-200">
                              {pin}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span className="font-bold text-slate-800 text-xs sm:text-sm">{t.schoolsAllocated}</span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span className="font-mono font-semibold px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 text-xs">
                          {t.activeOrderBatches}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <StatusChip status={t.status} size="sm" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card.Body>
        </Card>
      </PageContainer>
    </AppShell>
  );
}

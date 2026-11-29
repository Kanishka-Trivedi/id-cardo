"use client";

import React, { useState, useEffect } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { MapPin, Search, ArrowRight, ShieldCheck, CheckCircle2, AlertCircle, Info, Sparkles } from "lucide-react";
import { PIN_SIMULATOR_PRESETS } from "@/data/mockAdminData";

export default function TerritoryAllocationWidget({
  defaultPin = "273001",
  selectedZone = "All India",
}) {
  const [inputPin, setInputPin] = useState(defaultPin);
  const [simulationResult, setSimulationResult] = useState(
    PIN_SIMULATOR_PRESETS.find((p) => p.pin === defaultPin) || PIN_SIMULATOR_PRESETS[0]
  );
  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    setInputPin(defaultPin);
    const match = PIN_SIMULATOR_PRESETS.find((p) => p.pin === defaultPin);
    if (match) {
      setSimulationResult(match);
    }
  }, [defaultPin]);

  const handleSimulate = (pinToTest) => {
    setIsSimulating(true);
    const pin = pinToTest || inputPin;

    setTimeout(() => {
      const match = PIN_SIMULATOR_PRESETS.find((p) => p.pin === pin);
      if (match) {
        setSimulationResult(match);
      } else {
        // Fallback calculation demo
        setSimulationResult({
          pin: pin,
          location: `PIN Zone ${pin} (Unmapped District)`,
          expectedReseller: "ID Cardo Central Fallback Queue (Manual Review)",
          matchLevel: "Level 4: ID Cardo Fallback Queue (§2.3)",
        });
      }
      setIsSimulating(false);
    }, 300);
  };

  const handleSelectPreset = (preset) => {
    setInputPin(preset.pin);
    handleSimulate(preset.pin);
  };

  return (
    <Card className="border-violet-200/90 bg-gradient-to-br from-violet-50/20 via-white to-white">
      <Card.Header>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Card.Title>Territory Allocation Engine Simulator (§2.3)</Card.Title>
              <span className="text-[10px] font-mono uppercase bg-violet-100 text-violet-800 px-2 py-0.5 rounded font-bold">
                Deterministic
              </span>
            </div>
            <Card.Description>
              Test the 4-level deterministic priority hierarchy: Exact PIN → District → State Fallback → Manual Queue. Zero random allocations.
            </Card.Description>
          </div>

          <span className="text-xs text-slate-400 font-mono hidden sm:inline">
            Rule Version: 2026.2-FINAL
          </span>
        </div>
      </Card.Header>

      <Card.Body className="space-y-5">
        {/* Input Bar & Controls */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <MapPin className="w-4 h-4 text-violet-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={inputPin}
              onChange={(e) => setInputPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="Enter any 6-digit Indian Postal PIN code (e.g. 273001, 110022)..."
              className="w-full text-xs sm:text-sm pl-9 pr-3 py-2 rounded-xl border border-slate-300 font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
            />
          </div>

          <Button
            variant="primary"
            size="md"
            className="w-full sm:w-auto bg-violet-600 hover:bg-violet-700 shrink-0"
            isLoading={isSimulating}
            onClick={() => handleSimulate(inputPin)}
            leftIcon={<Search className="w-3.5 h-3.5" />}
          >
            Simulate Allocation
          </Button>
        </div>

        {/* Quick Presets */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Quick Test Presets (Simulate Major Scenarios):
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {PIN_SIMULATOR_PRESETS.map((preset) => (
              <button
                key={preset.pin}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`text-xs px-2.5 py-1 rounded-lg border font-mono transition-all cursor-pointer ${
                  inputPin === preset.pin
                    ? "bg-violet-600 text-white border-violet-600 shadow-2xs font-bold"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300"
                }`}
              >
                PIN {preset.pin} ({preset.location.split(",")[0]})
              </button>
            ))}
          </div>
        </div>

        {/* Simulation Output Card */}
        {simulationResult && (
          <div className="p-4 rounded-xl border border-violet-200 bg-white shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-violet-600 shrink-0" />
                <span className="font-bold text-slate-900 text-sm">
                  Simulated Outcome for PIN {simulationResult.pin}
                </span>
                <span className="text-xs text-slate-400">({simulationResult.location})</span>
              </div>
              <span className="text-[11px] font-mono font-semibold bg-violet-50 text-violet-800 border border-violet-200 px-2 py-0.5 rounded-full">
                {simulationResult.matchLevel}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700">
              <div>
                <span className="text-slate-400 block text-[11px]">Primary Assigned Reseller:</span>
                <span className="font-bold text-slate-900 text-sm">{simulationResult.expectedReseller}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Assignment Permanence:</span>
                <span className="font-medium text-emerald-700">Locked upon verification (§2.5 Stability Rule)</span>
              </div>
            </div>

            <div className="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-200/60 leading-relaxed">
              <Info className="w-3.5 h-3.5 text-slate-400 inline mr-1" />
              <strong>Audit Guarantee:</strong> When a school registers with this postal code anywhere in India, the deterministic allocation runner logs input params, candidate rankings, and the resolved outcome. Database rejects duplicate primaries.
            </div>
          </div>
        )}
      </Card.Body>
    </Card>
  );
}

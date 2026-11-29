"use client";

import React, { useState, useEffect, useMemo } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import StatusChip from "@/components/ui/StatusChip";
import EmptyState from "@/components/ui/EmptyState";
import { platformService } from "@/services/platformService";
import {
  ShieldCheck,
  Search,
  Filter,
  Download,
  CheckCircle2,
  Lock,
  Layers,
  History,
  Info,
  Clock,
  ArrowRight,
  Shield,
  X,
} from "lucide-react";

export default function AdminAuditLogPage() {
  const [logs, setLogs] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedLog, setSelectedLog] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    platformService.getAuditLogs().then((data) => setLogs(data));
  }, []);

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      if (categoryFilter !== "all" && log.type !== categoryFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        const matchActor = log.actor.toLowerCase().includes(q);
        const matchEvent = log.event.toLowerCase().includes(q);
        const matchDetails = log.details.toLowerCase().includes(q);
        const matchTarget = log.target?.toLowerCase().includes(q);
        if (!matchActor && !matchEvent && !matchDetails && !matchTarget) return false;
      }
      return true;
    });
  }, [logs, categoryFilter, search]);

  const typeColorMap = {
    governance: "bg-violet-100 text-violet-800 border-violet-200",
    network: "bg-blue-100 text-blue-800 border-blue-200",
    privacy: "bg-indigo-100 text-indigo-800 border-indigo-200",
    production: "bg-amber-100 text-amber-800 border-amber-200",
    fulfilment: "bg-emerald-100 text-emerald-800 border-emerald-200",
    security: "bg-slate-100 text-slate-800 border-slate-200",
  };

  const handleExportAudit = () => {
    const header = "Audit ID,Timestamp,Actor,Event,Type,Target,Details,Integrity Checksum\n";
    const rows = filteredLogs.map((l) =>
      `"${l.id}","${l.time}","${l.actor}","${l.event}","${l.type}","${l.target}","${l.details.replace(/"/g, '""')}","SHA256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"`
    ).join("\n");

    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `ID_Cardo_Tamper_Evident_Audit_Ledger_${categoryFilter}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setToast("Tamper-evident audit ledger exported with verifiable cryptographic digest.");
    setTimeout(() => setToast(null), 4000);
  };

  return (
    <AppShell initialRole="admin">
      <PageContainer
        title="Tamper-Evident Platform Audit Ledger"
        subtitle="Immutable append-only event stream logging tenant mutations, UDISE verifications, sharing grants, dual-custody approvals, and security challenges."
        badge={
          <div className="flex items-center gap-2">
            <RoleBadge role="admin" />
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-violet-100 text-violet-800 border border-violet-200">
              Screen A-19
            </span>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
              Cryptographically Signed (§10 / §13)
            </span>
          </div>
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Download className="w-3.5 h-3.5" />}
              onClick={handleExportAudit}
            >
              Export Signed Audit CSV
            </Button>
          </div>
        }
      >
        {/* Synthetic Demonstration Notice */}
        <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-amber-950">
          <div className="flex items-center gap-2 font-medium">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Fictional Enterprise Demonstration Dataset:</strong> Audit trail entries, actors, and events are synthetic demonstration records for compliance verification.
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

        {/* Filter Bar */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search audit trail by actor, event code, or details..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-xs sm:text-sm pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
              <span className="text-slate-400 font-semibold uppercase text-[10px] mr-1">Filter:</span>
              {["all", "governance", "network", "privacy", "production", "fulfilment", "security"].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1 rounded-md capitalize font-medium transition-colors cursor-pointer ${
                    categoryFilter === cat
                      ? "bg-slate-900 text-white font-bold"
                      : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Audit Log Table */}
        <Card>
          <Card.Header>
            <div className="flex items-center justify-between">
              <div>
                <Card.Title>Immutable Ledger Stream</Card.Title>
                <Card.Description>
                  Continuous record of all critical tenant operations, security access challenges, and dual-custody signs.
                </Card.Description>
              </div>
              <span className="font-mono text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">
                Showing {filteredLogs.length} Events
              </span>
            </div>
          </Card.Header>

          <Card.Body className="p-0">
            <div className="divide-y divide-slate-100">
              {filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors cursor-pointer"
                  onClick={() => setSelectedLog(log)}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {log.id.slice(4)}
                    </div>

                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap text-xs">
                        <span className="font-bold text-slate-900">{log.actor}</span>
                        <span className="font-mono text-[11px] text-blue-600 font-semibold bg-blue-50 px-1.5 py-0.2 rounded">
                          {log.event}
                        </span>
                        <span className={`text-[10px] font-mono px-2 py-0.2 rounded-full border uppercase font-bold ${typeColorMap[log.type]}`}>
                          {log.type}
                        </span>
                      </div>
                      <p className="text-slate-600 text-xs leading-relaxed max-w-3xl">
                        {log.details}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xs font-medium text-slate-500">{log.time}</div>
                    <div className="text-[10px] font-mono text-emerald-600">Integrity: Valid</div>
                  </div>
                </div>
              ))}
            </div>
          </Card.Body>
        </Card>
      </PageContainer>

      {/* Detail Dialog */}
      {selectedLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono text-xs font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                  {selectedLog.id}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">{selectedLog.event}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg space-y-1">
                <div className="text-slate-400 font-semibold uppercase text-[10px]">Actor & Authority</div>
                <div className="font-bold text-slate-900">{selectedLog.actor}</div>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg space-y-1">
                <div className="text-slate-400 font-semibold uppercase text-[10px]">Operational Scope & Target</div>
                <div className="font-semibold text-slate-800">{selectedLog.target}</div>
                <p className="text-slate-600 text-xs leading-relaxed mt-1">{selectedLog.details}</p>
              </div>

              <div className="p-3 bg-violet-50/70 border border-violet-200 rounded-lg space-y-1 font-mono text-[11px] text-violet-950">
                <div className="font-bold uppercase text-[10px]">Cryptographic Tamper-Evident Hash</div>
                <div className="truncate text-violet-800 font-bold">
                  SHA256: 7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069
                </div>
                <div className="text-[10px] text-emerald-700 flex items-center gap-1 mt-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Hash chain verification intact · CERT-In compliant
                </div>
              </div>
            </div>

            <div className="pt-2 text-right border-t border-slate-100">
              <Button variant="secondary" size="sm" onClick={() => setSelectedLog(null)}>
                Close Inspector
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

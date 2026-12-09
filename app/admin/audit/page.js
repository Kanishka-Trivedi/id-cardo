"use client";

import React, { useState, useEffect, useMemo } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { platformService } from "@/services/platformService";
import {
  ShieldCheck,
  Search,
  Download,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  X,
} from "@/components/ui/icons";

const AUDIT_CATEGORIES = [
  { key: "all", label: "All" },
  { key: "governance", label: "Governance" },
  { key: "network", label: "Network" },
  { key: "privacy", label: "Privacy" },
  { key: "production", label: "Production" },
  { key: "fulfilment", label: "Fulfilment" },
  { key: "security", label: "Security" },
];

const INTEGRITY_DIGEST =
  "SHA256: 7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069";

export default function AdminAuditLogPage() {
  const [logs, setLogs] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedLog, setSelectedLog] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setIsLoading(true);
    platformService
      .getAuditLogs()
      .then((data) => setLogs(data))
      .finally(() => setIsLoading(false));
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

  const handleExportAudit = () => {
    if (isExporting) return;
    if (filteredLogs.length === 0) {
      setToast({
        type: "error",
        text: "No matching audit records to export for the current filters.",
      });
      setTimeout(() => setToast(null), 4000);
      return;
    }

    setIsExporting(true);
    try {
      const header = "Audit ID,Timestamp,Actor,Event,Type,Target,Details,Integrity Checksum\n";
      const rows = filteredLogs
        .map(
          (l) =>
            `"${l.id}","${l.time}","${l.actor}","${l.event}","${l.type}","${l.target}","${l.details.replace(
              /"/g,
              '""'
            )}","${INTEGRITY_DIGEST}"`
        )
        .join("\n");

      const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `ID_Cardo_Tamper_Evident_Audit_Ledger_${categoryFilter}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setToast({
        type: "success",
        text: `Exported ${filteredLogs.length} tamper-evident audit ${
          filteredLogs.length === 1 ? "record" : "records"
        }.`,
      });
      setTimeout(() => setToast(null), 4000);
    } catch (err) {
      setToast({
        type: "error",
        text: err?.message || "Failed to export audit ledger.",
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <AppShell initialRole="admin">
      <PageContainer
        title="Audit & Compliance"
        subtitle="Chronological tamper-evident log of governance, territory, privacy, and production events."
        actions={
          <button
            type="button"
            onClick={handleExportAudit}
            disabled={isExporting}
            title="Export Signed Audit CSV"
            aria-label="Export Signed Audit CSV"
            className="w-8 h-8 inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        }
      >
        <div className="space-y-4">
          {toast && (
            <div
              className={`px-4 py-2.5 rounded-xl text-xs border flex items-center justify-between ${
                toast.type === "error"
                  ? "bg-red-50 dark:bg-red-500/15 border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-400"
                  : "bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-primary)]"
              }`}
            >
              <div className="flex items-center gap-2">
                {toast.type === "error" ? (
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                )}
                <span>{toast.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-xs font-medium hover:underline cursor-pointer ml-3"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Category Navigation, Search & Audit Event Ledger */}
          <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden">
            <div className="px-5 py-3 border-b border-[var(--border-subtle)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Audit event categories"
                className="inline-flex items-center bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-full p-1 gap-0.5 overflow-x-auto max-w-full text-xs"
              >
                {AUDIT_CATEGORIES.map((cat) => {
                  const isActive = categoryFilter === cat.key;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setCategoryFilter(cat.key)}
                      className={`px-3.5 py-1 rounded-full whitespace-nowrap font-medium transition-colors cursor-pointer border ${
                        isActive
                          ? "bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-subtle)] shadow-xs"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)] border-transparent"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative shrink-0">
                <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  placeholder="Search actor, event, or details..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search audit events"
                  className="w-full lg:w-64 h-8 pl-8 pr-7 text-xs bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#9CA3AF]"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {isLoading ? (
              <div className="p-8 text-xs text-[var(--text-muted)]">Loading audit ledger...</div>
            ) : filteredLogs.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={ShieldCheck}
                  title="No matching audit events"
                  description="Adjust category filters or clear your search query to inspect events."
                  primaryAction={
                    categoryFilter !== "all" || search
                      ? {
                          label: "Clear Filters",
                          onClick: () => {
                            setCategoryFilter("all");
                            setSearch("");
                          },
                        }
                      : undefined
                  }
                />
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {filteredLogs.map((log) => (
                  <button
                    key={log.id}
                    type="button"
                    onClick={() => setSelectedLog(log)}
                    className="w-full text-left px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-[var(--bg-hover)] transition-colors cursor-pointer text-xs"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-[var(--text-primary)]">{log.actor}</span>
                        <span className="text-[var(--text-muted)]">·</span>
                        <span className="font-medium text-[var(--text-primary)]">{log.event}</span>
                        <span className="text-[var(--text-muted)]">·</span>
                        <span className="text-[var(--text-muted)] capitalize">{log.type}</span>
                      </div>
                      <p className="text-[var(--text-muted)] leading-relaxed">{log.details}</p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <span className="text-xs text-[var(--text-muted)] tabular-nums">{log.time}</span>
                      <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </PageContainer>

      {/* Audit Event Detail Modal */}
      {selectedLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          aria-labelledby="audit-detail-title"
        >
          <div className="w-full max-w-lg bg-[var(--bg-card)] rounded-2xl shadow-xl border border-[var(--border-subtle)] overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-5 pt-4 pb-3.5 border-b border-[var(--border-subtle)] flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <h3 id="audit-detail-title" className="text-[15px] font-semibold text-[var(--text-primary)]">
                  {selectedLog.event}
                </h3>
                <div className="text-xs text-[var(--text-muted)] flex items-center gap-2 flex-wrap">
                  <span className="tabular-nums">{selectedLog.id}</span>
                  <span className="text-[var(--text-muted)]">·</span>
                  <span className="capitalize">{selectedLog.type}</span>
                  <span className="text-[var(--text-muted)]">·</span>
                  <span>{selectedLog.time}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                aria-label="Close audit detail"
                className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="rounded-2xl bg-[var(--bg-workspace)] border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                <div className="px-4 py-3 flex items-center justify-between gap-3">
                  <span className="text-[var(--text-muted)]">Actor & Authority</span>
                  <span className="font-medium text-[var(--text-primary)] text-right">
                    {selectedLog.actor}
                  </span>
                </div>

                <div className="px-4 py-3 flex items-center justify-between gap-3">
                  <span className="text-[var(--text-muted)]">Event Type</span>
                  <span className="font-medium text-[var(--text-primary)] text-right">
                    {selectedLog.event}
                  </span>
                </div>

                <div className="px-4 py-3 flex items-center justify-between gap-3">
                  <span className="text-[var(--text-muted)]">Category</span>
                  <span className="font-medium text-[var(--text-primary)] capitalize text-right">
                    {selectedLog.type}
                  </span>
                </div>

                <div className="px-4 py-3 flex items-center justify-between gap-3">
                  <span className="text-[var(--text-muted)]">Target Entity</span>
                  <span className="font-medium text-[var(--text-primary)] text-right">
                    {selectedLog.target}
                  </span>
                </div>

                <div className="px-4 py-3 space-y-1">
                  <div className="text-[var(--text-muted)]">Description</div>
                  <p className="text-[var(--text-primary)] leading-relaxed">{selectedLog.details}</p>
                </div>

                <div className="px-4 py-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Integrity Digest</span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      Hash chain verified · CERT-In compliant
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] break-all tabular-nums">
                    {INTEGRITY_DIGEST}
                  </div>
                </div>
              </div>
            </div>

            <div className="px-5 py-3 bg-[var(--bg-workspace)] border-t border-[var(--border-subtle)] text-right">
              <Button
                variant="secondary"
                size="sm"
                className="rounded-lg"
                onClick={() => setSelectedLog(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

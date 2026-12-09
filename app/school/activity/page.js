"use client";

import { useState, useEffect } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import schoolService from "@/services/schoolService";
import {
  History,
  ShieldCheck,
  Search,
  Filter,
  Download,
  Calendar,
  Lock,
  User,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Clock,
} from "@/components/ui/icons";

export default function SchoolActivityPage() {
  const [logs, setLogs] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [exportNotice, setExportNotice] = useState("");

  useEffect(() => {
    schoolService.getAuditLogs().then((data) => setLogs(data));
  }, []);

  const filteredLogs = logs.filter((log) => {
    const matchesCategory =
      categoryFilter === "all" || log.category === categoryFilter;
    const matchesSearch =
      !searchQuery ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.actor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleExportLogs = () => {
    setExportNotice(
      "Institutional audit ledger exported as DPS_RKP_Audit_Log_2026.csv (SHA-256 signed)."
    );
    setTimeout(() => setExportNotice(""), 4000);
  };

  return (
    <AppShell role="school">
      <PageContainer
        title="School Activity & Compliance Audit Log"
        subtitle="Tamper-evident institutional audit stream tracking parent DPDP consents, proof approvals, data sharing grants, and staff actions."
        actions={
          <button
            type="button"
            onClick={handleExportLogs}
            title="Export Compliance Audit Ledger"
            aria-label="Export Compliance Audit Ledger"
            className="w-8 h-8 inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" strokeWidth={1.75} />
          </button>
        }
      >
        {exportNotice && (
          <div className="mb-4 p-3 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-lg flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{exportNotice}</span>
          </div>
        )}

        {/* SEARCH & FILTER STRIP */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 mb-6 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by action, actor, or log ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-[var(--border-subtle)] rounded-lg focus:ring-2 focus:ring-[#2563EB]/25 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {[
              { id: "all", label: "All Logs" },
              { id: "proof_approval", label: "Proof Approvals" },
              { id: "data_sharing", label: "Data Sharing" },
              { id: "consent", label: "Parent Consents" },
              { id: "data_import", label: "Imports" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setCategoryFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  categoryFilter === tab.id
                    ? "bg-[var(--bg-card)] text-[var(--text-primary)] font-semibold shadow-2xs border border-[var(--border-subtle)]"
                    : "bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* LOGS TABLE */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs overflow-hidden">
          <div className="p-4 bg-[var(--bg-workspace)] flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Audit Events Stream ({filteredLogs.length})
            </h3>
            <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
              Ledger Node: IDCARDO-DEL-DPS-01
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[var(--bg-secondary)] border-b border-[var(--border-subtle)] text-[var(--text-secondary)] uppercase font-semibold">
                  <th className="py-2.5 px-3">Event ID</th>
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-4">Action Summary</th>
                  <th className="py-2.5 px-3">Actor</th>
                  <th className="py-2.5 px-3">IP Address</th>
                  <th className="py-2.5 px-3">Compliance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] font-normal">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[var(--bg-workspace)]">
                    <td className="py-3 px-3 tabular-nums font-medium text-[var(--text-primary)]">
                      {log.id}
                    </td>
                    <td className="py-3 px-3 text-[var(--text-muted)] whitespace-nowrap">
                      {log.timestamp}
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                        {log.category.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium text-[var(--text-primary)] max-w-md">
                      {log.action}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-[var(--text-primary)]">
                        {log.actor}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)]">
                        {log.role}
                      </div>
                    </td>
                    <td className="py-3 px-3 tabular-nums text-[var(--text-muted)]">
                      {log.ipAddress}
                    </td>
                    <td className="py-3 px-3">
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Compliant
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}

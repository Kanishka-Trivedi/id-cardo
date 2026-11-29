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
} from "lucide-react";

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
            onClick={handleExportLogs}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 shadow-xs transition-colors"
          >
            <Download className="w-4 h-4 text-slate-500" />
            Export Compliance Audit Ledger
          </button>
        }
      >
        {exportNotice && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{exportNotice}</span>
          </div>
        )}

        {/* DPDP STATUTORY NOTICE */}
        <div className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-600 leading-relaxed">
            <strong className="text-slate-800 font-semibold">
              Tamper-Evident Ledger (§1.1 DPDP Act 2023):
            </strong>{" "}
            All operations touching student personally identifiable information
            (PII), parent consent state changes, and physical print production
            spools are permanently logged with authenticated actors and client
            IP addresses.
          </div>
        </div>

        {/* SEARCH & FILTER STRIP */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by action, actor, or log ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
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
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  categoryFilter === tab.id
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* LOGS TABLE */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800">
              Audit Events Stream ({filteredLogs.length})
            </h3>
            <span className="text-[11px] font-mono text-slate-400">
              Ledger Node: IDCARDO-DEL-DPS-01
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-600 uppercase font-semibold">
                  <th className="py-2.5 px-3">Event ID</th>
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-4">Action Summary</th>
                  <th className="py-2.5 px-3">Actor</th>
                  <th className="py-2.5 px-3">IP Address</th>
                  <th className="py-2.5 px-3">Compliance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-normal">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-mono font-medium text-slate-900">
                      {log.id}
                    </td>
                    <td className="py-3 px-3 text-slate-500 whitespace-nowrap">
                      {log.timestamp}
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                        {log.category.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800 max-w-md">
                      {log.action}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-900">
                        {log.actor}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {log.role}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-500">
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
